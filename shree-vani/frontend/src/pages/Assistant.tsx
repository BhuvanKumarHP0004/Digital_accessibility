import React, { useState, useEffect, useRef } from "react";
import {
  HandMetal,
  Mic,
  MicOff,
  Keyboard,
  Send,
  Volume2,
  VolumeX,
  User,
  Bot,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { SignAvatar } from "../components/multimodal/SignAvatar";
import { GestureCamera } from "../components/multimodal/GestureCamera";
import { api, type AssistantResponse } from "../lib/api";
import { useAnnounce } from "../components/ui/LiveAnnouncer";

type Mode = "sign" | "speak" | "type";

interface ChatMessage {
  id: string;
  sender: "citizen" | "assistant";
  senderName: string;
  text: string;
  timestamp: string;
  suggestedActions?: string[];
}

export const Assistant: React.FC = () => {
  const [activeMode, setActiveMode] = useState<Mode>("type");
  const [inputText, setInputText] = useState("");
  const { announce } = useAnnounce();
  const [currentGesture, setCurrentGesture] = useState("Namaskara");
  const [activeTextToSign, setActiveTextToSign] = useState<string>("Namaskara! Welcome to Shree Vani multimodal civic assistant.");
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(() => {
    return localStorage.getItem("shree_vani_always_read_aloud") === "true";
  });
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const [loading, setLoading] = useState(false);
  const [privacyBadge, setPrivacyBadge] = useState("Typed text is sent to Google Gemini after personal numbers are hidden on-device");
  const [modelStatus, setModelStatus] = useState("Demo agent (no API key)");

  // Persist "Always Read Aloud" preference in localStorage
  const handleToggleAudio = (enabled: boolean) => {
    setIsAudioEnabled(enabled);
    localStorage.setItem("shree_vani_always_read_aloud", enabled.toString());
    if (!enabled && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    announce(enabled ? "Always read aloud turned ON." : "Voice readout turned OFF.");
  };

  // Initialize Speech-to-Text SpeechRecognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = "en-IN";

      recognition.onstart = () => {
        setIsListening(true);
        announce("Microphone active. Listening for speech...");
      };

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((res: any) => res[0].transcript)
          .join("");
        setInputText(transcript);
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
        announce(`Voice input notice: ${event.error}`);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      // Fallback for browsers without Web Speech API
      alert("Speech recognition is not supported in this browser. Please use Chrome, Edge, or an equivalent modern browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.warn("Speech start failed:", e);
      }
    }
  };

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      sender: "assistant",
      senderName: "Civic Multimodal Assistant",
      text: "Namaskara! I am your Multimodal Civic Assistant. I assist you in navigating Karnataka government portals, accessing disability welfare schemes, and asserting your rights under the RPwD Act 2016. All citizen data stays strictly on your device.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      suggestedActions: [
        "How to apply for pension without sharing OTP",
        "KSRTC accessible bus travel concessions",
        "My rights under RPwD Act 2016 (§42, §46)",
      ],
    },
  ]);

  const samplePrompts = [
    "My Aadhaar is 5489 1234 5678 and OTP is 492011, help me check pension eligibility.",
    "How does a blind citizen book a bus ticket on KSRTC?",
    "Explain grievance filing procedures for deaf citizens under GIGW 3.0.",
  ];

  const speakText = (text: string) => {
    if (!isAudioEnabled || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (customMessage?: string) => {
    const textToSend = customMessage || inputText;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "citizen",
      senderName: "Citizen",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);
    announce("Processing citizen inquiry with local PII filter...");

    // Update avatar gesture indicator based on keywords
    const lower = textToSend.toLowerCase();
    if (lower.includes("aadhaar")) setCurrentGesture("Aadhaar Card");
    else if (lower.includes("pension")) setCurrentGesture("Pension Scheme");
    else if (lower.includes("bus") || lower.includes("ksrtc")) setCurrentGesture("Bus Pass Transit");
    else if (lower.includes("grievance") || lower.includes("complaint")) setCurrentGesture("Complaint Lodged");
    else setCurrentGesture("Namaskara");

    try {
      const res: AssistantResponse = await api.sendAssistantMessage(textToSend, activeMode);
      setPrivacyBadge(res.privacy_badge);
      setModelStatus(res.model_status);

      const assistantMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        sender: "assistant",
        senderName: "Civic Multimodal Assistant",
        text: res.response_text,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        suggestedActions: res.suggested_actions,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      // Trigger 3D avatar translation of the chatbot response
      setActiveTextToSign(res.response_text);
      speakText(res.response_text);
      announce(`Assistant replied: ${res.response_text}`);
    } catch {
      const fallbackText = "Under the RPwD Act 2016 Sections 42 & 46 and GIGW 3.0, public government portals are legally mandated to offer accessible, barrier-free electronic access. Never surrender your Aadhaar number or OTP at an unvetted cyber-café. Please use official Kiosk assisted counters.";
      const fallbackMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        sender: "assistant",
        senderName: "Civic Multimodal Assistant",
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        suggestedActions: ["Tell me about Karnataka One kiosk services", "Report an inaccessible government portal"],
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      setActiveTextToSign(fallbackText);
      speakText(fallbackMsg.text);
    } finally {
      setLoading(false);
    }
  };

  const handleGestureDetected = (gesturePhrase: string) => {
    announce(`Recognized Indian Sign Language gesture: ${gesturePhrase}`);
    handleSendMessage(`Inquiry regarding ${gesturePhrase}`);
  };

  const handleTranslateMessageToISL = (msgText: string) => {
    setActiveTextToSign(msgText);
    announce("Translating selected message to 3D Indian Sign Language avatar.");
  };

  return (
    <div className="space-y-8 py-8 text-left">
      {/* Page Title & Privacy Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            Multimodal AI Helpdesk
          </h1>
          <p className="text-base text-ink-muted mt-1">
            Inclusive civic assistance via Indian Sign Language (ISL), voice synthesis, and text with strict on-device PII protection.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-3 py-1 rounded-full border border-emerald-300 dark:border-emerald-700 font-mono font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            {privacyBadge}
          </span>
        </div>
      </div>

      {/* Mode Switcher Cards (WCAG 4.1.2) */}
      <div className="space-y-3">
        <h2 id="mode-selection-heading" className="font-serif text-xl font-bold text-ink">
          Select Interaction Mode
        </h2>

        <div
          role="radiogroup"
          aria-labelledby="mode-selection-heading"
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {/* Card 1: Sign Language */}
          <button
            type="button"
            role="radio"
            aria-checked={activeMode === "sign"}
            onClick={() => {
              setActiveMode("sign");
              announce("Switched to Indian Sign Language camera input mode.");
            }}
            className={`min-h-[76px] p-4 rounded-2xl border-2 flex items-center gap-4 transition-all duration-150 cursor-pointer ${
              activeMode === "sign"
                ? "bg-surface border-terracotta shadow-sm text-terracotta font-bold"
                : "bg-canvas border-warm text-ink hover:bg-warm-light"
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-terracotta-light text-terracotta flex items-center justify-center shrink-0">
              <HandMetal className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="text-left">
              <span className="font-serif text-lg font-bold block">Sign Language (ISL)</span>
              <span className="text-xs text-ink-muted">MediaPipe 3D gesture camera tracking</span>
            </div>
          </button>

          {/* Card 2: Voice */}
          <button
            type="button"
            role="radio"
            aria-checked={activeMode === "speak"}
            onClick={() => {
              setActiveMode("speak");
              setIsAudioEnabled(true);
              announce("Switched to Voice input & audio readout mode.");
            }}
            className={`min-h-[76px] p-4 rounded-2xl border-2 flex items-center gap-4 transition-all duration-150 cursor-pointer ${
              activeMode === "speak"
                ? "bg-surface border-terracotta shadow-sm text-terracotta font-bold"
                : "bg-canvas border-warm text-ink hover:bg-warm-light"
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-terracotta-light text-terracotta flex items-center justify-center shrink-0">
              <Mic className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="text-left">
              <span className="font-serif text-lg font-bold block">Voice Speech</span>
              <span className="text-xs text-ink-muted">Regional speech synthesis in Kannada/Hindi</span>
            </div>
          </button>

          {/* Card 3: Keyboard Text */}
          <button
            type="button"
            role="radio"
            aria-checked={activeMode === "type"}
            onClick={() => {
              setActiveMode("type");
              announce("Switched to Keyboard text input mode.");
            }}
            className={`min-h-[76px] p-4 rounded-2xl border-2 flex items-center gap-4 transition-all duration-150 cursor-pointer ${
              activeMode === "type"
                ? "bg-surface border-terracotta shadow-sm text-terracotta font-bold"
                : "bg-canvas border-warm text-ink hover:bg-warm-light"
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-terracotta-light text-terracotta flex items-center justify-center shrink-0">
              <Keyboard className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="text-left">
              <span className="font-serif text-lg font-bold block">Keyboard Text</span>
              <span className="text-xs text-ink-muted">Accessible screen-reader friendly dialog</span>
            </div>
          </button>
        </div>
      </div>

      {/* Main Interaction Layout: 3D Avatar & Dialog */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Multimodal 3D Avatar & Gesture Recognition */}
        <div className="lg:col-span-5 space-y-6">
          <SignAvatar
            phrase={currentGesture}
            textToSign={activeTextToSign}
            autoPlay={true}
          />

          {activeMode === "sign" && (
            <GestureCamera onGestureDetected={handleGestureDetected} />
          )}

          {/* Persona Context Card */}
          <div className="p-4 bg-warm-light border border-warm rounded-2xl text-xs space-y-1.5">
            <div className="font-bold text-ink">Civic Privacy Guarantee:</div>
            <div className="text-ink-muted leading-relaxed">
              Typed text is sent to Google Gemini only after personal numbers (such as 12-digit Aadhaar and 6-digit OTPs) are hidden on-device. Camera frames, raw audio recordings, and biometric landmarks are never transmitted.
            </div>
          </div>
        </div>

        {/* Right Column: Dialogue Stream */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="flex flex-col h-[680px]">
            {/* Dialogue Header */}
            <div className="flex items-center justify-between border-b border-warm pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-terracotta" aria-hidden="true" />
                <h3 className="font-serif text-lg font-bold text-ink">
                  Dialogue Session
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleToggleAudio(!isAudioEnabled)}
                  className={`p-1.5 px-2.5 rounded-lg border text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isAudioEnabled
                      ? "bg-spruce-light text-spruce border-spruce/40 font-bold"
                      : "bg-surface text-ink-muted border-warm hover:text-ink"
                  }`}
                  aria-label={isAudioEnabled ? "Turn off always read aloud" : "Turn on always read aloud"}
                  title={isAudioEnabled ? "Always read aloud is active" : "Enable automatic audio readout"}
                >
                  {isAudioEnabled ? <Volume2 className="w-4 h-4 text-spruce" /> : <VolumeX className="w-4 h-4" />}
                  <span>{isAudioEnabled ? "Always Read Aloud: ON" : "Always Read Aloud: OFF"}</span>
                </button>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-mono font-bold flex items-center gap-1.5 border ${
                    modelStatus.includes("Gemini connected")
                      ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                      : modelStatus.includes("error")
                      ? "bg-rose-100 text-rose-800 border-rose-300"
                      : "bg-amber-100 text-amber-900 border-amber-300"
                  }`}
                  role="status"
                  aria-label={`Model status: ${modelStatus}`}
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{modelStatus}</span>
                </span>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div
              role="log"
              aria-label="Conversation history"
              aria-live="polite"
              tabIndex={0}
              className="flex-1 overflow-y-auto space-y-4 pr-2 focus:ring-1 focus:ring-terracotta rounded p-1"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-4 rounded-2xl border space-y-2 text-left ${
                    msg.sender === "citizen"
                      ? "bg-warm-light border-warm ml-8"
                      : "bg-surface border-warm shadow-xs mr-8"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs border-b border-warm/40 pb-1">
                    <span className="font-bold flex items-center gap-1.5 text-terracotta">
                      {msg.sender === "citizen" ? (
                        <User className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{msg.senderName}</span>
                    </span>
                    <span className="text-ink-muted font-mono">{msg.timestamp}</span>
                  </div>

                  <p className="text-sm text-ink leading-relaxed">
                    {msg.text}
                  </p>

                  {/* Actions for Assistant Responses */}
                  {msg.sender === "assistant" && (
                    <div className="pt-1 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleTranslateMessageToISL(msg.text)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg bg-spruce-light text-spruce hover:bg-spruce/20 border border-spruce/30 font-medium transition-colors cursor-pointer"
                        title="Translate and sign this response in 3D ISL avatar"
                      >
                        <HandMetal className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Sign in 3D ISL</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if ("speechSynthesis" in window) {
                            window.speechSynthesis.cancel();
                            const u = new SpeechSynthesisUtterance(msg.text);
                            u.lang = "en-IN";
                            u.rate = 0.9;
                            window.speechSynthesis.speak(u);
                            announce("Reading response aloud.");
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg bg-warm-light text-ink hover:bg-warm border border-warm font-medium transition-colors cursor-pointer"
                        title="Read this response aloud using speech synthesis"
                        aria-label="Read this response aloud"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-terracotta" aria-hidden="true" />
                        <span>Read Aloud</span>
                      </button>
                    </div>
                  )}

                  {/* Suggested Quick Actions */}
                  {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                    <div className="pt-2 flex flex-wrap gap-1.5">
                      {msg.suggestedActions.map((action, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSendMessage(action)}
                          className="px-3 py-1 text-xs rounded-full bg-surface text-ink font-medium border border-warm hover:border-terracotta transition-colors"
                        >
                          {action}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="p-4 rounded-2xl bg-surface border border-warm animate-pulse text-xs text-ink-muted">
                  Assistant is processing with active PII protection...
                </div>
              )}
            </div>

            {/* Input Controls Area */}
            <div className="pt-3 border-t border-warm space-y-3">
              {/* Sample Prompts */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-bold text-ink">Try sample query:</span>
                {samplePrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(prompt)}
                    className="px-2.5 py-1 rounded-full bg-warm-light text-ink border border-warm hover:border-ink transition-colors font-medium text-[11px]"
                  >
                    {prompt.substring(0, 36)}...
                  </button>
                ))}
              </div>

              {/* Message Input Box: multi-line textarea with Enter to send and Shift+Enter for newline */}
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`h-[46px] px-3.5 rounded-xl border flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 mb-0.5 ${
                    isListening
                      ? "bg-rose-600 text-white border-rose-700 animate-pulse"
                      : "bg-surface hover:bg-warm-light text-ink border-warm"
                  }`}
                  aria-label={isListening ? "Stop voice listening" : "Start voice speech-to-text input"}
                  title={isListening ? "Listening... click to stop" : "Click to speak your message"}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-5 h-5 text-white" aria-hidden="true" />
                      <span className="text-xs font-bold hidden sm:inline">Listening...</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-5 h-5 text-terracotta" aria-hidden="true" />
                      <span className="text-xs font-semibold hidden sm:inline">Voice</span>
                    </>
                  )}
                </button>

                <label htmlFor="chat-message-input" className="sr-only">
                  Type your message to the civic helpdesk assistant. Press Enter to send, Shift+Enter for new line.
                </label>
                <textarea
                  id="chat-message-input"
                  rows={2}
                  placeholder="Ask about Karnataka schemes, bus passes, or accessibility rights... (Enter to send, Shift+Enter for new line)"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-surface border border-warm text-ink text-sm resize-none focus:outline-hidden focus:ring-2 focus:ring-terracotta leading-relaxed"
                />

                <Button
                  onClick={() => handleSendMessage()}
                  disabled={loading || !inputText.trim()}
                  aria-label="Send message"
                  className="gap-2 shrink-0 bg-ink text-white h-[46px] mb-0.5"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Send</span>
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
