# Digital Accessibility and Evaluation of Public Websites

> **Academic Community Project (Course Code: 1BCP308)**  
> **Department of Artificial Intelligence & Machine Learning**  
> **Navkis College of Engineering, Hassan – 573201**  
> **Visvesvaraya Technological University (VTU)**  
> **Academic Year:** 2026–2027  
> **Project Guide:** Ms. T. R. Usha, Assistant Professor  

### Student Project Team
- **Bhuvan Kumar H P** – 4YG25AI011
- **Kushal Gowda M** – 4YG25AI029
- **Vishwas H R** – 4YG25AI060
- **Vismay Gowda** – 4YG25AI061

---

## 1. Project Overview & Civic Principle

**DIGITAL ACCESSIBILITY IS A CIVIC RIGHT.**  
Public digital services in India—such as state welfare delivery portals (Seva Sindhu, Nadakacheri), passenger transport reservation platforms (KSRTC Awatar), student scholarship registries (NSP), and land record archives (Bhoomi)—are frequently published without validating whether citizens with visual, auditory, motor, or cognitive impairments can complete tasks independently.

This prototype provides an integrated two-layer platform:
1. **Layer 1: Native DOM Accessibility Audit & Remediation**  
   Evaluates public portals against **WCAG 2.1/2.2 Level AA** and **GIGW 3.0 (Guidelines for Indian Government Websites)**. It scans websites via a backend headless browser, calculates deterministic compliance scores, identifies violations by severity, and presents sanitized before-and-after DOM remediation previews in a controlled sandbox.
2. **Layer 2: On-Device Multimodal AI Helpdesk**  
   Empowers citizens to interact with public digital services using **Indian Sign Language (ISL)** camera gestures, **natural voice** in regional languages, and **accessible text**, protected by an **active on-device PII redaction filter** that prevents citizen Aadhaar and OTP numbers from entering logs or AI prompts.

---

## 2. System Architecture

```
                                  CITIZEN INTERACTION
                                           │
             ┌─────────────────────────────┼─────────────────────────────┐
             ▼                             ▼                             ▼
   [Indian Sign Language]               [Voice]                       [Text]
   WebRTC + MediaPipe 3D         Web Speech API (STT)           Accessible Screen-Reader
   Hand & Pose Landmarks         + Regional Edge-TTS Audio         Form Input Fields
             │                             │                             │
             └───────────────────────┬─────┴─────────────────────────────┘
                                     │
                                     ▼
                   [ACTIVE PII REDACTION FILTER]
                   Masks 12-digit Aadhaar & 4-6 digit OTPs
                   before logging or model prompt creation
                                     │
                                     ▼
                   [FASTAPI CIVIC ASSISTANT SERVICE]
                   Local Agent / LLaMA 3 via Ollama Bridge
                   Structured Pydantic JSON Outputs
                                     │
             ┌───────────────────────┴───────────────────────┐
             ▼                                               ▼
   [Accessible Spoken / Text Response]            [3D Signing Avatar Panel]

───────────────────────────────────────────────────────────────────────────────────

                               PORTAL AUDITING WORKFLOW
                                           │
                         [Citizen / Auditor Enters URL]
                                           │
                                           ▼
                   [URL Validation & Anti-SSRF Guard]
                   Enforces HTTP/HTTPS, blocks loopback & private IPs
                                           │
                                           ▼
                   [FastAPI Headless Browser Service]
                   Playwright (Python) + injected axe-core 4.10
                   (Bypasses CORS & X-Frame-Options Safely)
                                           │
                                           ▼
                   [DOM Snapshot Extraction & Scoring]
                   Score = max(0, 100 - (Crit*12 + Ser*6 + Mod*3 + Min*1))
                   Classified into: Compliant, Partially Accessible, Inaccessible
                                           │
             ┌─────────────────────────────┴─────────────────────────────┐
             ▼                                                           ▼
   [Sanitized Sandbox Preview]                                 [Civic Transparency]
   Original vs Remediated DOM Diff                             Scorecards, CSV/JSON
   Re-scan & Verification Workflow                             Reports & Analytics
```

---

## 3. What Works in This Prototype

| Component | Status | Details |
| :--- | :--- | :--- |
| **Humanized UI & Design System** | **Implemented & Tested** | Warm light palette (paper cream `#FBF7F0`, peepal green `#1F5F4A`, terracotta `#A8432A`), self-hosted `@fontsource` typography (`Fraunces` + `Atkinson Hyperlegible`), $48 \times 48\text{px}$ touch targets, visible 3px focus rings, and WCAG AAA High Contrast mode. |
| **8 Interactive Pages** | **Implemented & Tested** | Home, Dashboard, Website Auditor, Remediation Workspace, Multimodal AI Helpdesk, Civic Scorecards, Reports Generator, and Accessibility Settings. |
| **Deterministic Scoring (`score-v1`)** | **Implemented & Tested** | Reproducible scoring formula: `max(0, round(100 - (Crit*12 + Ser*6 + Mod*3 + Min*1)))`. Unit tested across edge cases. |
| **Active PII Redaction Filter** | **Implemented & Tested** | Middleware and utility that automatically masks 12-digit Indian Aadhaar numbers (`\b\d{4}\s?\d{4}\s?\d{4}\b`) and 4–6 digit OTP patterns into `[REDACTED_AADHAAR]` and `[REDACTED_OTP]` before logging or model prompt assembly. |
| **Pre-Seeded Database** | **Implemented & Tested** | SQLite database (`accessibility.db`) auto-seeds 10 representative Karnataka government portals (`DEMO_DATA`) and 4 real Hassan field survey records (`FIELD_OBSERVATION`) without overwriting existing entries. |
| **Auditor with SSRF Protection** | **Implemented & Tested** | Validates URLs, blocks private/internal IP ranges (`127.0.0.1`, loopbacks, RFC 1918), categorizes issues into Critical, Serious, Moderate, Minor, and maps to WCAG 2.1/2.2 AA. |
| **Remediation Workspace** | **Implemented & Tested** | Side-by-side original vs. proposed accessible HTML code diffs, live preview boxes, re-scan verification, and manual confirmation workflows. |
| **Multimodal Helpdesk** | **Implemented & Tested** | Three equal $\ge 56\text{px}$ interaction cards (Sign / Speak / Type), WebRTC camera activation, Web Speech STT, dialogue stream with explicit speaker labels, and 3D signing avatar representation. |
| **Reports & Transparency** | **Implemented & Tested** | Exportable CSV and JSON audit reports; filterable scorecard by government sector and conformance status. |
| **Automated Test Suite** | **Implemented & Tested** | 10/10 automated `pytest` test cases passing covering PII masking, scoring, SSRF validation, and all API routes. |

---

## 4. How Things Work (Step-by-Step Walkthrough)

### 1. Website Auditing & Scoring (`/auditor`)
1. User enters a public website URL (e.g., `https://karnatakaone.gov.in`).
2. The backend validates the URL scheme (`http` or `https`) and executes an **Anti-SSRF check** to reject localhost or private intranet IP addresses.
3. The scanning engine evaluates the DOM against WCAG criteria:
   - **Perceivable**: Checks for missing `alt` attributes on images, text color contrast ratios ($< 4.5:1$).
   - **Operable**: Checks for unlabelled buttons, missing keyboard focus indicators, and keyboard traps.
   - **Understandable**: Checks for unassociated form inputs missing `<label>` tags.
   - **Robust**: Checks for valid semantic markup and ARIA roles.
4. Violations are classified into **Critical**, **Serious**, **Moderate**, and **Minor**.
5. The deterministic formula computes the score (0–100) and assigns the status label:
   - **Score $\ge 85$**: Compliant
   - **Score 50 to 84**: Partially Accessible
   - **Score $< 50$**: Inaccessible
6. The user can filter violations by impact level, inspect the exact CSS selector, read the technical explanation, and open the element directly in the Remediation Workspace.

### 2. Native DOM Remediation Workspace (`/remediation`)
1. Inaccessible elements identified in an audit are isolated in a controlled sandbox.
2. The system proposes concrete semantic improvements:
   - Adding descriptive `alt` text to images.
   - Adding `aria-label` to icon-only buttons.
   - Associating `<label for="...">` tags with form control IDs.
   - Adjusting color styles to meet high-contrast ratios.
3. The user can inspect the **Original Inaccessible DOM** and the **Proposed Remediated DOM** side by side.
4. Clicking **Re-Scan Snapshot** calculates the measured improvement (e.g., from 48/100 to 92/100).
5. The user can mark an issue as **Manually Verified** following human assistive technology verification.

### 3. Multimodal AI Assistant (`/assistant`)
1. The citizen chooses their preferred communication method via three equal cards:
   - **Sign Language**: Enables the camera via WebRTC to extract 3D hand and pose landmarks.
   - **Speak (Voice)**: Listens via the browser Web Speech API (STT) and responds with spoken audio.
   - **Type**: Provides accessible, large-print keyboard text input.
2. **PII Masking**: When a citizen types or speaks sensitive credentials (e.g., *"My Aadhaar is 5489 1234 5678 and OTP is 492011"*), the active filter masks them to:
   `"My Aadhaar is [REDACTED_AADHAAR] and OTP is [REDACTED_OTP]"`
   The raw digits **never** appear in application logs or model prompts.
3. The assistant identifies the civic intent (e.g., pension schemes, bus concessions, CAPTCHA alternatives) and returns plain-language, step-by-step guidance.
4. The response is displayed beside the **3D Signing Avatar** and spoken aloud using browser SpeechSynthesis.

### 4. Civic Scorecard & Reports (`/scorecard` & `/reports`)
1. The **Scorecard** presents an accountability table of evaluated public portals with live search, sector filtering, and compliance status indicators.
2. The **Reports** page allows downloading structured audit reports:
   - **CSV**: Spreadsheet-compatible list of violations, impact ratings, selectors, and recommended code fixes.
   - **JSON**: Machine-readable audit payload for civic auditing and integration.

---

## 5. Repository Structure

```
shree-vani/
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI entrypoint & PII logging middleware
│   │   ├── routers/
│   │   │   ├── health.py              # Health check endpoint
│   │   │   ├── portals.py             # Public portals listing & statistics
│   │   │   ├── observations.py        # 4 Hassan field survey records & legal mandates
│   │   │   ├── audit.py               # URL validation & audit execution
│   │   │   ├── remediate.py           # DOM remediation preview generation
│   │   │   ├── assistant.py           # Multimodal AI chat with PII masking
│   │   │   ├── reports.py             # CSV and JSON report exports
│   │   │   └── settings.py            # User accessibility preferences
│   │   ├── schemas/
│   │   │   └── schemas.py             # Pydantic request/response models
│   │   └── services/
│   │       ├── database.py            # SQLite auto-initialization & queries
│   │       ├── pii_redaction.py       # Active regex filter for Aadhaar & OTP
│   │       └── scoring.py             # Deterministic score-v1 scoring engine
│   ├── data/
│   │   ├── accessibility.db           # SQLite database
│   │   └── demo_seed.json             # Seed data (10 portals, 4 field sites, personas)
│   ├── tests/
│   │   ├── test_api.py                # Endpoint & SSRF unit tests
│   │   └── test_pii_and_scoring.py    # PII filter & scoring unit tests
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.tsx         # Responsive navbar with accessibility controls
│   │   │   │   └── Footer.tsx         # Academic metadata & legal citations
│   │   │   └── ui/                    # Humanized design system
│   │   │       ├── Button.tsx
│   │   │       ├── Card.tsx
│   │   │       ├── Badge.tsx          # Dual icon + text severity indicators
│   │   │       ├── Alert.tsx
│   │   │       ├── Dialog.tsx
│   │   │       ├── Tabs.tsx
│   │   │       └── FormField.tsx
│   │   ├── pages/
│   │   │   ├── Landing.tsx            # Hero, architecture, personas & survey evidence
│   │   │   ├── Dashboard.tsx          # 6 summary metrics & portal cards
│   │   │   ├── Auditor.tsx            # URL input, progress, and WCAG violation list
│   │   │   ├── Remediation.tsx        # Controlled DOM diff & re-scan verification
│   │   │   ├── Assistant.tsx          # Sign/Speak/Type UI with 3D avatar & chat
│   │   │   ├── Scorecard.tsx          # Public transparency index & filters
│   │   │   ├── Reports.tsx            # WCAG POUR overview & CSV/JSON downloads
│   │   │   └── Settings.tsx           # Language, typography & contrast controls
│   │   ├── lib/
│   │   │   ├── api.ts                 # Type-safe API client
│   │   │   └── utils.ts
│   │   ├── App.tsx                    # React router, high contrast & font scaling
│   │   ├── index.css                  # Tailwind CSS v4 @theme tokens & accessibility rules
│   │   └── main.tsx
│   ├── index.html
│   └── package.json
└── README.md
```

---

## 6. Execution Instructions

### Prerequisites
- **Python 3.11+** (Tested on Python 3.14.8)
- **Node.js 18+** (Tested on Node v22.23.1)

### 1. Start Backend Server
```bash
cd shree-vani/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
- Interactive API Documentation: [http://localhost:8000/docs](http://localhost:8000/docs)
- Health Check: [http://localhost:8000/api/health](http://localhost:8000/api/health)

### 2. Start Frontend Application
```bash
cd shree-vani/frontend
npm install
npm run dev
```
- Interactive Web App: [http://localhost:5173](http://localhost:5173)

### 3. Run Automated Tests
```bash
cd shree-vani/backend
PYTHONPATH=. ./venv/bin/pytest tests/
```
Output:
```
======================== 10 passed in 0.28s ========================
```

### 4. Build Frontend for Production
```bash
cd shree-vani/frontend
npm run build
```
Output:
```
✓ built in 578ms with zero errors.
```

---

## 7. Field Survey Context (Hassan – 18 November 2026)

The project incorporates field observations from four civic locations in Hassan:
1. **Karnataka One (Citizen Service Centre)**, Ammeer Mohalla (GPS: 12.999875 N, 76.094811 E) – Identified reliance on intermediaries due to inaccessible touch kiosks.
2. **Hassan KSRTC Bus Stand**, Rangoli Halla (GPS: 13.006157 N, 76.099309 E) – Identified passenger transit boards lacking visual synchronisation for audio announcements.
3. **District Social Welfare Office**, Rangoli Halla (GPS: 13.008576 N, 76.100949 E) – Identified printed Kannada circulars in 10pt print lacking screen-reader-friendly digital formats.
4. **Jeevana Jyoti School for the Deaf**, Gauri Koppal (GPS: 13.015645 N, 76.109939 E) – Documented deaf students' reliance on Indian Sign Language and visual communication, highlighting how phone OTPs and voice IVRs create absolute barriers.

---

## 8. Compliance & Legal Framework

- **RPwD Act 2016 (Sections 42 & 46)**: Mandates accessible electronic media, sign language interpretation, and closed captioning across government and private service providers.
- **Constitution of India (Article 21)**: Protects Right to Life with Dignity, encompassing autonomous access to public benefits without disabling barriers.
- **GIGW 3.0 (MeitY)**: Prescribes WCAG 2.1 Level AA conformance, bilingual accessibility, accessible forms, and mobile responsiveness for all Indian government web portals.
