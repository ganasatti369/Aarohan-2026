# Jay Kisan

**From Seed to Harvest, Every Decision Smarter**

Jay Kisan is a mobile-first web application built to help farmers in Andhra Pradesh and Telangana check crop symptoms, track local weather and soil moisture, compare harvest prices, and look up safe pesticide dosages in **Telugu (`te-IN`)**, **Hindi (`hi-IN`)**, and **English (`en-IN`)**.

---

## Problem Statement

Many agricultural tools rely on dense English text, manual typing, and constant high-speed connectivity. Farmers on budget smartphones need:

- Large touch targets and clear visual cards instead of complex menus.
- Voice input and spoken audio readback in their regional language.
- Practical field guidance: symptom checks, exact mixing ratios per liter of water, harvest timing vs. storage trade-offs, and next-season crop rotation.

---

## What Was Built

### 1. Crop & Field Dashboard (`/` and `/dashboard`)

- **Camera & Image Pipeline:** Supports mobile rear-camera capture, live browser webcam preview (`getUserMedia`), and gallery uploads with client-side canvas resizing (`src/components/agri/voice-helpers.ts`) to keep payloads small on slow mobile connections.
- **Multilingual Voice Input & Readback:** Integrated the browser Web Speech API (`SpeechRecognition` and `speechSynthesis`) mapped to `te-IN`, `hi-IN`, and `en-IN`, including regional Telugu voice selection and text sanitization before playback.
- **Regional Weather & Soil Moisture:** Connected the **Open-Meteo Forecast API** (`src/lib/weather.ts`) to fetch live temperature, 7-day rainfall probability alerts, and `0–7 cm` topsoil moisture for the farmer's selected district.
- **Decision Breakdown & Price Chart:** Displays visible symptoms, organic/chemical options, numbered field actions, a matched pesticide card, crop rotation advice, and a 4-month mandi price chart built with **Recharts**.

### 2. Pesticides Catalog & Dosage Lookup (`/pesticides`)

- **Curated 12-Product Catalog (`src/lib/pesticides-catalog.ts`):** Structured data for Bio/Organic and chemical crop-protection products across Rice, Tomato, Cotton, Maize, and Groundnut, complete with custom inline SVG product packaging artwork.
- **Weighted Keyword Matcher:** Typing or speaking a crop issue filters the 3-column grid to the top 2–3 relevant treatments using multi-field token scoring.
- **Dosage & Order Modal:** Shows active ingredients, mixing instructions (per liter and per acre), safety precautions, harvest waiting periods, quantity controls, and order confirmation.

### 3. Farm Profile & Personalization (`/profile`)

- Built a dedicated profile store (`localStorage` + React Context in `src/components/agri/app-context.tsx`) covering 15 Andhra Pradesh and Telangana districts with preset latitude/longitude coordinates, soil types (`Alluvial`, `Black`, `Red`, `Sandy Loam`), irrigation types (`Irrigated`, `Rainfed`, `Drip`), and standing/previous crops.
- Updating the profile immediately updates the Dashboard's Open-Meteo coordinates, default language, and crop context.

### 4. Navigation & Scan History

- **Header & Slide-Out Drawer (`src/components/agri/header.tsx`):** Hamburger menu (`≡`) with New Chat and local scan history persistence, centered brand mark, and a `తెలుగు | हिंदी | English` segmented toggle.
- **Bottom Tab Bar (`src/components/agri/bottom-nav.tsx`):** Fixed 3-tab mobile navigation across Dashboard, Pesticides, and Profile.

---

## Engineering Design Choices

- **Deterministic Core:** Localization dictionaries (`src/lib/i18n.ts`), weather & soil moisture calculations, pesticide search scoring, district GPS mapping, and browser voice handling all run directly in application code without external model dependencies.
- **Resilient Offline Fallbacks:** `src/lib/gemini-decision.ts` includes structured agronomy lookup tables in Telugu, Hindi, and English across major regional crops so the app remains fully testable offline or without an API key; when `GEMINI_API_KEY` is provided in `.env`, `src/routes/api.chat.ts` optionally forwards multimodal queries to `gemini-2.5-flash`.
- **Strict Type Safety:** Enforced TypeScript strict flags (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`), Zod request/schema validation (`src/lib/agri-shared.ts`), and automated route/rule unit tests in Vitest.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, TanStack Start, TanStack Router, TanStack Query
- **UI & Visualization:** Tailwind CSS v4, Shadcn UI / Radix UI, Lucide Icons, Recharts, Sonner
- **Build & Server:** Vite 8, Nitro
- **Storage & Auth:** Browser `localStorage`, PostgreSQL (Drizzle ORM), Supabase
- **Browser & External APIs:** Web Speech API, MediaDevices Camera API, Open-Meteo API, optional Gemini REST API
- **Testing & Tooling:** Vitest, ESLint, Prettier

---

## Local Setup

### Prerequisites

- Node.js 20+ and npm

### Install & Run

```bash
npm install
npm run dev
```

### Optional Configuration

To enable live crop-image vision responses on the backend, add a server-side key to `.env`:

```env
GEMINI_API_KEY="your-api-key"
```

Without this key, the app runs out of the box using its built-in crop and dosage datasets.

### Available Scripts

```bash
npm run dev      # Start the local development server
npm run build    # Build production client and server bundles
npm test         # Run Vitest routing and validation tests
npm run lint     # Run ESLint and Prettier formatting checks
```

---

## Project Structure

```text
src/
├── components/agri/
│   ├── app-context.tsx         # Profile, language, and scan history state
│   ├── bottom-nav.tsx          # Mobile 3-tab bottom bar
│   ├── dashboard-view.tsx      # Scanner, voice search, weather strip, decision cards
│   ├── header.tsx              # Top navigation, language toggle, history drawer
│   └── voice-helpers.ts        # Speech recognition, TTS playback, image compression
├── lib/
│   ├── agri-shared.ts          # Zod schemas, district presets, farm profile types
│   ├── gemini-decision.ts      # Crop fallback data and server prompt builder
│   ├── i18n.ts                 # English, Telugu, and Hindi UI translations
│   ├── pesticides-catalog.ts   # Product catalog, token matcher, SVG artwork
│   └── weather.ts              # Open-Meteo weather and soil moisture fetcher
└── routes/
    ├── __root.tsx              # Root layout shell
    ├── index.tsx               # Home route
    ├── dashboard.tsx           # /dashboard
    ├── pesticides.tsx          # /pesticides catalog and modal
    ├── profile.tsx             # /profile farm configuration
    └── api.chat.ts             # Backend POST handler
```

---

## Disclaimer

Crop assessments, dosage cards, and price trends are provided for decision support. Always verify chemical dosages and waiting periods with a local agriculture extension officer and follow product label directions.
