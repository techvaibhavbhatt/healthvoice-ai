# HealthVoice AI

A mobile-first, voice-first health triage prototype designed for rural Indian users with limited literacy (inspired by Sunita in Uttar Pradesh).

## Key Features
- **Voice-First Core Screen**: Huge central microphone button (`"Boliye, main sun raha hu"`) powered by the browser Web Speech API (`SpeechRecognition` & `speechSynthesis`) with `hi-IN` default.
- **3-Language Support**: Hindi (default), English, and Bhojpuri.
- **Interactive 3D Swasthya Mitra Companion**: Custom Three.js 3D voice-reactive companion that responds in real time to listening, speaking, and triage urgency (RED / YELLOW / GREEN) and supports drag-to-rotate.
- **Rule-Based Safety Triage**: 3–4 short voice follow-up questions checking age, duration, and danger signs (very high fever, fits, breathing difficulty, heavy bleeding, unconsciousness, chest pain) producing one clear decision:
  - **RED**: `"Abhi hospital jaiye"` + Call `108` button
  - **YELLOW**: `"Kal subah PHC jaiye"`
  - **GREEN**: `"Ghar par ye dhyan rakhiye"` + 3 safe basic care tips (no disease names, no medicine doses)
- **Nearest UP PHC/CHC Finder**: Local JSON dataset (`src/data/facilities.json`) of 8 facilities in Uttar Pradesh with distance, open hours, and Google Maps **Directions** button.
- **ASHA Mode**: Fast household check flow with household counter for ASHA workers.
- **Low Internet Mode**: Expandable mock IVR missed-call info card (`1800-110-108`).
- **30-Second Judge Demo**: Click **Demo** in the header to watch Sunita's end-to-end flow automatically.

## Run Locally
```bash
npm install
npm run dev
```

## Run with Docker (One Command)
```bash
docker compose up --build
```
Then open `http://localhost:5173`.

