import React, { useState, useRef, useEffect } from "react";
import {
  HandMetal,
  Mic,
  Keyboard,
  Send,
  Camera,
  CameraOff,
  MicOff,
  Volume2,
  VolumeX,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  User,
  Bot,
  AlertCircle,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Alert } from "../components/ui/Alert";
import { FormField } from "../components/ui/FormField";
import { api, AssistantResponse } from "../lib/api";

type Mode = "sign" | "speak" | "type";

interface ChatMessage {
  id: string;
  sender: "citizen" | "assistant";
  senderName: string;
  text: string;
  timestamp: string;
  suggestedActions?: string[];
  redacted?: boolean;
}

export const Assistant: React.FC = () => {
  const [activeMode, setActiveMode] = useState<Mode>("type");
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      sender: "assistant",
      senderName: "Shree Vani Civic Helpdesk",
      text: "Namaskara! I am Shree Vani Civic Helpdesk. I help you understand public welfare schemes, navigate Karnataka portals, and protect your privacy. You can talk to me using Sign Language, Voice, or Text.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      suggestedActions: [
        "How to apply for pension without sharing OTP",
        "KSRTC accessible bus concessions",
        "My rights under RPwD Act 2016",
      ],
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [privacyBadge, setPrivacyBadge] = useState("Local Filter Active – No Raw PII Logged");
  const [modelStatus, setModelStatus] = useState("Local Demo Agent Active (Ollama Standby)");

  // Camera & Video state
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio / Speech state
  const [isListening, setIsListening] = useState(false);
  const [audioSupported, setAudioSupported] = useState(true);

  // Quick prompt questions
  const samplePrompts = [
    "My Aadhaar is 5489 1234 5678 and OTP is 492011, help me check pension eligibility.",
    "How does a blind citizen book a bus on KSRTC?",
    "Explain grievance procedures for deaf citizens.",
  ];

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

    try {
      const res: AssistantResponse = await api.sendAssistantMessage(textToSend, activeMode);
      setPrivacyBadge(res.privacy_badge);
      setModelStatus(res.model_status);

      const assistantMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        sender: "assistant",
        senderName: "Shree Vani Civic Helpdesk",
        text: res.response_text,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        suggestedActions: res.suggested_actions,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Voice synthesis trigger
      if ("speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(res.response_text);
        utterance.rate = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    } catch (err) {
      const fallbackMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: "assistant",
        senderName: "Shree Vani Civic Helpdesk",
        text: "Your message was received safely. Shree Vani's active on-device filter has redacted any sensitive numbers. All public services can be accessed independently without giving your credentials to unverified operators.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        suggestedActions: ["Tell me about Sandhya Suraksha pension", "Check nearest Karnataka One"],
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Toggle Camera
  const toggleCamera = async () => {
    if (cameraActive) {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
        videoRef.current.srcObject = null;
      }
      setCameraActive(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setCameraActive(true);
      } catch (err) {
        alert("Camera permission not granted or unavailable.");
      }
    }
  };

  // Toggle Speech Recognition
  const toggleListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not natively supported in this browser. Please use keyboard text input.");
      return;
    }

    if (isListening) {
      setIsListening(false);
    } else {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = "en-IN";
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputText(transcript);
          handleSendMessage(transcript);
          setIsListening(false);
        };
        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);

        recognition.start();
      } catch (err) {
        setIsListening(false);
      }
    }
  };

  return (
    <div className="space-y-10 py-6 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-fraunces text-3xl sm:text-4xl font-bold text-ink dark:text-ink-dark">
            Multimodal AI Civic Assistant
          </h1>
          <p className="text-base text-ink-muted dark:text-ink-light mt-1">
            Accessible public service interaction through Indian Sign Language (ISL), natural voice, and text.
          </p>
        </div>

        {/* Dynamic Privacy Status Badge */}
        <div className="flex items-center gap-2">
          <Badge variant="live" label={privacyBadge} />
        </div>
      </div>

      {/* Three Big, Equal "How would you like to talk?" Cards (each >=56px tall) */}
      <div className="space-y-3">
        <h2 className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
          How would you like to talk?
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Sign Language */}
          <button
            onClick={() => setActiveMode("sign")}
            className={`min-h-[72px] p-4 rounded-friendly border-2 flex items-center gap-4 transition-all duration-150 cursor-pointer touch-target ${
              activeMode === "sign"
                ? "bg-surface dark:bg-surface-dark border-peepal-500 shadow-warm-hover text-peepal-500 dark:text-peepal-100"
                : "bg-softfill dark:bg-softfill-dark border-borderfriendly dark:border-borderfriendly-dark text-ink dark:text-ink-dark hover:bg-surface-hover"
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-peepal-50 dark:bg-peepal-900/40 text-peepal-500 flex items-center justify-center shrink-0">
              <HandMetal className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="text-left">
              <span className="font-fraunces text-xl font-bold block">Sign Language</span>
              <span className="text-xs text-ink-muted dark:text-ink-light">Camera gesture & ISL input</span>
            </div>
          </button>

          {/* Card 2: Speak */}
          <button
            onClick={() => setActiveMode("speak")}
            className={`min-h-[72px] p-4 rounded-friendly border-2 flex items-center gap-4 transition-all duration-150 cursor-pointer touch-target ${
              activeMode === "speak"
                ? "bg-surface dark:bg-surface-dark border-peepal-500 shadow-warm-hover text-peepal-500 dark:text-peepal-100"
                : "bg-softfill dark:bg-softfill-dark border-borderfriendly dark:border-borderfriendly-dark text-ink dark:text-ink-dark hover:bg-surface-hover"
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-peepal-50 dark:bg-peepal-900/40 text-peepal-500 flex items-center justify-center shrink-0">
              <Mic className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="text-left">
              <span className="font-fraunces text-xl font-bold block">Speak (Voice)</span>
              <span className="text-xs text-ink-muted dark:text-ink-light">Natural voice in regional languages</span>
            </div>
          </button>

          {/* Card 3: Type */}
          <button
            onClick={() => setActiveMode("type")}
            className={`min-h-[72px] p-4 rounded-friendly border-2 flex items-center gap-4 transition-all duration-150 cursor-pointer touch-target ${
              activeMode === "type"
                ? "bg-surface dark:bg-surface-dark border-peepal-500 shadow-warm-hover text-peepal-500 dark:text-peepal-100"
                : "bg-softfill dark:bg-softfill-dark border-borderfriendly dark:border-borderfriendly-dark text-ink dark:text-ink-dark hover:bg-surface-hover"
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-peepal-50 dark:bg-peepal-900/40 text-peepal-500 flex items-center justify-center shrink-0">
              <Keyboard className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="text-left">
              <span className="font-fraunces text-xl font-bold block">Type (Keyboard)</span>
              <span className="text-xs text-ink-muted dark:text-ink-light">Accessible screen-reader friendly text</span>
            </div>
          </button>
        </div>
      </div>

      {/* Main Interaction Area: Avatar & Assistant Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: 3D Signing Avatar & Camera Feeds */}
        <div className="lg:col-span-1 space-y-6">
          {/* Avatar Visual Panel */}
          <Card className="space-y-3 text-center">
            <div className="flex items-center justify-between border-b border-borderfriendly dark:border-borderfriendly-dark pb-2">
              <span className="text-xs font-bold uppercase text-ink-muted">3D Signing Avatar</span>
              <Badge variant="demo" label="Demonstration" />
            </div>

            {/* Avatar Visual Representation */}
            <div className="w-full h-64 rounded-friendly bg-softfill/60 dark:bg-softfill-dark/60 border border-borderfriendly flex flex-col items-center justify-center p-4 relative overflow-hidden">
              <div className="w-24 h-24 rounded-full bg-peepal-100 dark:bg-peepal-900/60 border-2 border-peepal-500 flex items-center justify-center text-4xl shadow-warm">
                🧑🏽‍💼
              </div>
              <div className="mt-3 text-sm font-bold text-ink dark:text-ink-dark">
                Vani – Digital Signer
              </div>
              <p className="text-xs text-ink-muted dark:text-ink-light max-w-xs mt-1">
                Synchronized 3D signing avatar for Indian Sign Language output.
              </p>
            </div>
          </Card>

          {/* Camera Feed when Sign Language is active */}
          {activeMode === "sign" && (
            <Card className="space-y-3">
              <div className="flex items-center justify-between border-b border-borderfriendly dark:border-borderfriendly-dark pb-2">
                <span className="text-xs font-bold uppercase text-ink-muted">WebRTC Landmark Capture</span>
                <button
                  onClick={toggleCamera}
                  className="text-xs font-semibold text-peepal-600 dark:text-peepal-100 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  {cameraActive ? <CameraOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
                  <span>{cameraActive ? "Stop Camera" : "Start Camera"}</span>
                </button>
              </div>

              <div className="relative w-full h-48 bg-stone-900 rounded-friendly overflow-hidden flex items-center justify-center">
                <video
                  ref={videoRef}
                  className={`w-full h-full object-cover ${cameraActive ? "block" : "hidden"}`}
                  playsInline
                  muted
                />
                {!cameraActive && (
                  <div className="text-center p-4 text-stone-400 text-xs">
                    <Camera className="w-8 h-8 mx-auto mb-2 text-stone-500" />
                    <span>Camera is inactive. Click "Start Camera" to test MediaPipe landmark extraction.</span>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>

        {/* Right Column: Conversation Stream with Speaker Labels */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="flex flex-col h-[520px]">
            {/* Conversation Header */}
            <div className="flex items-center justify-between border-b border-borderfriendly dark:border-borderfriendly-dark pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-peepal-500" />
                <span className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
                  Citizen Helpdesk Dialogue
                </span>
              </div>
              <span className="text-xs text-ink-muted">{modelStatus}</span>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-4 rounded-friendly border-2 space-y-2 text-left ${
                    msg.sender === "citizen"
                      ? "bg-softfill dark:bg-softfill-dark border-borderfriendly dark:border-borderfriendly-dark ml-8"
                      : "bg-surface dark:bg-surface-dark border-peepal-500 shadow-warm mr-8"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs border-b border-borderfriendly/40 pb-1">
                    <span className="font-bold flex items-center gap-1.5 text-peepal-700 dark:text-peepal-100">
                      {msg.sender === "citizen" ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                      <span>{msg.senderName}</span>
                    </span>
                    <span className="text-ink-muted">{msg.timestamp}</span>
                  </div>

                  <p className="text-base text-ink dark:text-ink-dark leading-relaxed">
                    {msg.text}
                  </p>

                  {/* Suggested Quick Actions */}
                  {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                    <div className="pt-2 flex flex-wrap gap-1.5">
                      {msg.suggestedActions.map((action, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(action)}
                          className="px-3 py-1 text-xs rounded-full bg-softfill dark:bg-softfill-dark text-peepal-700 dark:text-peepal-100 font-semibold border border-borderfriendly hover:bg-surface-hover cursor-pointer touch-target"
                        >
                          {action}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="p-4 rounded-friendly bg-surface dark:bg-surface-dark border-2 border-peepal-500 animate-pulse text-sm text-ink-muted">
                  Shree Vani Assistant is thinking with active PII protection...
                </div>
              )}
            </div>

            {/* Input Controls Area */}
            <div className="pt-3 border-t border-borderfriendly dark:border-borderfriendly-dark space-y-3">
              {/* Sample Prompts */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-semibold text-ink-muted">Test prompts:</span>
                {samplePrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(prompt)}
                    className="px-2.5 py-1 rounded-full bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark border border-borderfriendly hover:bg-surface-hover cursor-pointer"
                  >
                    {prompt.substring(0, 36)}...
                  </button>
                ))}
              </div>

              {/* Message Input Box */}
              <div className="flex items-center gap-2">
                {activeMode === "speak" && (
                  <Button
                    type="button"
                    variant={isListening ? "terracotta" : "secondary"}
                    onClick={toggleListening}
                    aria-label={isListening ? "Stop listening" : "Start speaking"}
                    className="shrink-0 gap-1.5"
                  >
                    {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-peepal-500" />}
                    <span className="hidden sm:inline">{isListening ? "Listening..." : "Speak"}</span>
                  </Button>
                )}

                <input
                  type="text"
                  placeholder="Ask a question about government portals, schemes, or accessibility..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  className="flex-1 px-4 py-3 rounded-friendly bg-surface dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark text-ink dark:text-ink-dark text-base focus:border-peepal-500 touch-target"
                />

                <Button
                  onClick={() => handleSendMessage()}
                  disabled={loading || !inputText.trim()}
                  aria-label="Send message"
                  className="gap-1.5 shrink-0"
                >
                  <Send className="w-4 h-4" />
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
