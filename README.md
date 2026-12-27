<div align="center">

# BioQuest — Beyond the Reflex

**Don't just play the game. Become the controller.**

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-Bridge-000000?logo=express&logoColor=white)](https://expressjs.com/)

An interactive 3D sci-fi adventure game where real-time physiological signals—or accessible keyboard/HUD controls—shape the world around you across four playable realms.

</div>

---

## Overview

**BioQuest: Beyond the Reflex** is a 3D WebGL adventure built with React, Three.js, TypeScript, and a local Express server bridge for the **Presage SmartSpectra SDK** (`@smartspectra/node-sdk`).

Players explore four distinct realms inside the **BioVerse**, using **Pulse Power**, **Breath Control**, **HRV Energy Shield**, and **Expression Portal** mechanics to resonate with crystal gates, raise wind islands, tune harmonic barriers, and awaken veiled monoliths. Every mechanic works seamlessly with or without a webcam.

---

## Key Features

- **Cinematic Introduction**: Animated orbital portal, atmospheric backdrop, procedural audio toggle, and built-in privacy documentation.
- **Explicit Camera Consent & Calibration**: Camera sensing never starts without explicit user action. Provides clear `Start Camera` and `Continue Without Camera` paths, plus instant teardown via `Stop Camera`.
- **BioQuest Control Center**: Displays four signal modules (`Pulse Power`, `Breath Control`, `HRV Energy`, `Expression Portal`) showing verified live metrics when the SmartSpectra Node SDK bridge is active—or honest `Unavailable` states with zero fabricated readings.
- **Playable 3D BioVerse (4 Realms)**: Multi-part procedural 3D environments with PBR lighting, dynamic tone mapping, and zero external 3D/audio asset dependencies.
- **100% Keyboard & HUD Playable**: Full fallback controls (`WASD`/Arrows, drag-to-orbit, and dedicated signal keys) ensure every realm and puzzle is completable without a camera.
- **Procedural Audio & Reduced Effects**: Pure Web Audio API soundtrack and SFX, paired with a **Reduced Effects** toggle for smoother performance on laptops and lower-power GPUs.

---

## Realms of the BioVerse

| Realm | Name | Core Signal Mechanic |
| :--- | :--- | :--- |
| **01** | **The Crystal Forest** | Bioluminescent canopy & **Pulse Power** gate resonance |
| **02** | **The Sky Kingdom** | Floating wind islands lifted by **Breath Control** |
| **03** | **The Shadow Vault** | Harmonic obsidian barriers tuned by the **HRV Energy Shield** |
| **04** | **The Unknown Realm** | Signature discovery realm where veiled monoliths awaken via **Expression Portal** |

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Zustand
- **3D & Audio**: Three.js (WebGL, PBR, `PMREMGenerator`), Web Audio API (procedural SFX & ambient score)
- **Backend Bridge**: Node.js, Express (`server.ts`)
- **Biometric Sensing (Optional)**: Presage SmartSpectra SDK (`@smartspectra/node-sdk`) over SSE & in-memory loopback frames

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended)
- **npm** or **bun**
- A modern WebGL-capable browser

### Installation & Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/Tanya-garg10/BioQuest-Beyond-the-Reflex.git
   cd BioQuest-Beyond-the-Reflex
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional)**
   ```bash
   cp .env.example .env
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Express + Vite development server (`tsx server.ts`) |
| `npm run start` | Runs the server (`tsx server.ts`) |
| `npm run build` | Builds the production frontend bundle (`vite build`) |
| `npm run preview` | Previews the production Vite build |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Removes `dist` and `server.js` build artifacts |

---

## Optional: Enabling Live Presage SmartSpectra Sensing

Presage distributes its official JavaScript/TypeScript SDK as **`@smartspectra/node-sdk`** (Node.js/Electron bindings over native on-device processing; there is no standalone browser WebAssembly SDK).

To activate live webcam sensing on a local Node.js host:

1. Obtain an API key from [presagetech.com](https://presagetech.com).
2. Install the official SDK package:
   ```bash
   npm install @smartspectra/node-sdk
   ```
3. Update your `.env` file:
   ```env
   SMARTSPECTRA_API_KEY="your_actual_key"
   SMARTSPECTRA_TELEMETRY="false"
   ```
4. Restart the server (`npm run dev`). BioQuest's `/api/presage/status` bridge automatically detects the native SDK and key, streaming consented camera frames in-memory over loopback to `sdk.useCustomInput()` / `sdk.sendFrame(...)`.

> **Note:** When `@smartspectra/node-sdk` or `SMARTSPECTRA_API_KEY` is absent, BioQuest reports `Unavailable` on all signal modules and never fabricates biometric numbers.

---

## Controls

| Action | Keyboard / Mouse | HUD |
| :--- | :--- | :--- |
| **Move** | `W A S D` / Arrow Keys | — |
| **Sprint** | `Shift` | — |
| **Orbit / Zoom Camera** | Drag mouse / Scroll wheel | — |
| **Pulse Power** | Hold `E` or `1` | Pulse button |
| **Breath Control** | Hold `Q` or `2` | Breath button |
| **HRV Energy Shield** | Toggle `F` or `3` | Shield button |
| **Expression Portal** | Press `R` or `4` | Portal button |
| **Pause Menu** | `Esc` | Pause button |

---

## Project Structure

```text
├── server.ts                       # Express server & /api/presage/* SmartSpectra bridge
├── index.html                      # App entry HTML
├── .env.example                    # Environment variable template
├── ARCHITECTURE.md                 # Signal pipeline & 3D rendering architecture
├── PRIVACY.md                      # Consent model & on-device handling disclosure
└── src/
    ├── App.tsx                     # Root application & screen flow
    ├── components/
    │   ├── IntroScreen/            # Landing screen & orbital portal
    │   ├── ConsentScreen/          # Explicit camera consent & fallback choice
    │   ├── CalibrationScreen/      # Camera calibration & signal check
    │   ├── ControlCenter/          # Live/unavailable signal module dashboard
    │   ├── GameHUD/                # In-game HUD & manual signal triggers
    │   ├── CompletionScreen/       # Realm & journey completion summary
    │   └── PrivacyPage/            # In-app privacy & telemetry details
    ├── game/
    │   ├── BioVerse/               # Three.js canvas & render loop
    │   ├── realms/                 # Realm configurations (4 realms)
    │   ├── systems/                # Signal smoothing engine & manual input ref bridge
    │   ├── models.ts               # Composite procedural 3D models
    │   └── proceduralTextures.ts   # CanvasTexture generators
    ├── integrations/presage/       # SmartSpectra client, signal adapter & types
    ├── stores/gameStore.ts         # Zustand state store
    └── utils/audioEngine.ts        # Procedural Web Audio API sound engine
```

---

## Documentation

- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Living World signal-to-gameplay pipeline, state isolation, and 3D rendering architecture.
- [`PRIVACY.md`](./PRIVACY.md) — Camera consent model, in-memory frame handling, and SDK telemetry disclosure.
