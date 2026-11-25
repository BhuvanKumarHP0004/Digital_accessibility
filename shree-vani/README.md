# SHREE VANI – Digital Accessibility Evaluation & Improvement of Public Websites

> **Academic Community Project (1BCP308)**  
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

## 1. Project Background & Core Philosophy

**DIGITAL ACCESSIBILITY IS A CIVIC RIGHT.**  
Public government portals in India (welfare schemes, public transport booking, land records, civic certificates) are frequently built without validating whether citizens using screen readers, keyboard navigation, or magnifiers can complete tasks independently.

**Shree Vani** provides a unified two-layer platform:
1. **Layer 1: Native DOM Audit & Remediation** – Backend headless scanning (Playwright + axe-core) extracting sanitized DOM snapshots, classifying WCAG 2.1/2.2 AA & GIGW 3.0 violations, and previewing verified DOM remediations.
2. **Layer 2: On-Device Multimodal AI Helpdesk** – Alternative civic interaction via Indian Sign Language (WebRTC + MediaPipe 3D landmarks), natural voice (Web Speech STT + Edge-TTS), and text, backed by an active PII Redaction Filter.

---

## 2. Deterministic Scoring Engine (`score-v1`)

The accessibility score (0–100) is calculated deterministically:
$$\text{Score} = \max(0, \text{round}(100 - (\text{Critical} \times 12 + \text{Serious} \times 6 + \text{Moderate} \times 3 + \text{Minor} \times 1)))$$

### Status Classification:
- **Score $\ge$ 85**: Compliant
- **Score 50 to 84**: Partially Accessible
- **Score < 50**: Inaccessible

---

## 3. Humanized UI Design System (Section 12A)

- **Warm Light Theme**: Paper-cream background (`#FBF7F0`), surface (`#FFFFFF`), ink-brown text (`#2B2118`), Peepal green primary (`#1F5F4A`), Terracotta alert (`#A8432A`), and Marigold accent (`#B45309`).
- **Typography**: Fraunces for headings, Atkinson Hyperlegible for body/UI, Noto Sans Kannada & Devanagari for regional text. Self-hosted via `@fontsource` with zero external CDN dependencies.
- **Accessibility**: 3px visible high-contrast focus rings, touch targets $\ge 48\times 48\text{px}$, severity paired with text and icons (never color alone), full reduced-motion awareness.

---

## 4. Repository Structure

```
shree-vani/
  frontend/            (React 19 + TypeScript + Vite + Tailwind CSS)
    src/pages/         (Landing, Dashboard, Auditor, Remediation, Assistant, Scorecard, Reports, Settings)
    src/components/    (Design system: Button, Card, Badge, Alert, Dialog, Tabs, FormField; Navbar, Footer)
    src/lib/           (api client, utils)
    src/styles/        (tokens, globals)
  backend/             (FastAPI + SQLite)
    app/main.py
    app/routers/       (health, portals, observations, audit, remediate, assistant, reports, settings)
    app/services/      (database, pii_redaction, scoring)
    app/schemas/       (Pydantic models)
    data/shree_vani.db (SQLite database)
    data/demo_seed.json
    tests/             (pytest test suite)
  .env.example
  README.md
```

---

## 5. Quick Start Instructions

### Prerequisites
- Python 3.11+ (Tested on Python 3.14.8)
- Node.js 18+ (Tested on Node v22.23.1)

### Backend Setup
```bash
cd shree-vani/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt # (or pip install fastapi uvicorn pydantic python-multipart pytest httpx)
uvicorn app.main:app --reload --port 8000
```
API Documentation will be live at `http://localhost:8000/docs`.

### Frontend Setup
```bash
cd shree-vani/frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Running Backend Tests
```bash
cd shree-vani/backend
PYTHONPATH=. ./venv/bin/pytest tests/
```

---

## 6. Phase A Implementation Status & Quality Gate

- [x] Fixed repository skeleton and API contracts
- [x] FastAPI backend with SQLite auto-initialization
- [x] Pre-seeded demo database with 10 representative Karnataka portals (`DEMO_DATA`)
- [x] 4 Real Hassan field observations from 18 Nov 2026 (`FIELD_OBSERVATION`)
- [x] Active PII Redaction Filter masking 12-digit Aadhaar & 4-6 digit OTPs
- [x] Humanized warm light theme with self-hosted fonts
- [x] Shared design system components (`Button`, `Card`, `Badge`, `Alert`, `Dialog`, `Tabs`, `FormField`)
- [x] 8 Application pages fully routed and interactive
- [x] 10/10 automated tests passing
- [x] Zero build errors
