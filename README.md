# BioQuest — Beyond the Reflex

> **Don't just play the game. Become the controller.**

BioQuest is an interactive 3D sci-fi adventure game built with **React, TypeScript, Vite, Three.js, Tailwind CSS, Framer Motion, Zustand, and Web Audio API**, engineered to integrate the official **Presage SmartSpectra SDK** (`@smartspectra/node-sdk`) via a local Node.js Express bridge.

---

## Features

1. **Cinematic Introduction**: Animated glowing orbital portal, atmospheric backdrop, audio toggle, and privacy access.
2. **Explicit Camera Consent & Calibration**: Camera sensing never starts without user action. Explains requested signal bundles, provides `Start Camera` and `Continue Without Camera` paths, and allows instant teardown via `Stop Camera`.
3. **BioQuest Control Center**: Displays four signal modules (`Pulse Power`, `Breath Control`, `HRV Energy`, `Expression Portal`) showing verified live values when the SmartSpectra Node SDK bridge is active — or honest `Unavailable` states with zero fabricated readings.
4. **Playable 3D BioVerse (Four Realms)**:
   - **01. The Crystal Forest** — Bioluminescent canopy & Pulse Power gate resonance.
   - **02. The Sky Kingdom** — Floating wind islands raised by Breath Control.
   - **03. The Shadow Vault** — Harmonic obsidian barriers tuned by the HRV Energy Shield.
   - **04. The Unknown Realm** — Signature discovery realm where veiled monoliths awaken when matching signals are triggered.
5. **Accessible Keyboard Fallback**: Every realm and mechanic is fully playable without a camera using `WASD`/Arrows, drag-to-orbit camera, and signal keys (`E` Pulse, `Q` Breath, `F` Shield, `R` Expression Portal).
6. **Procedural Audio & Reduced Effects**: Pure Web Audio API soundtrack and SFX (zero external audio files), plus a Reduced Effects toggle for smoother performance on laptops.

---

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in a modern WebGL-capable browser.

### Optional: Enabling Live Presage SmartSpectra Sensing

Presage distributes its official JavaScript/TypeScript SDK as **`@smartspectra/node-sdk`** (Node.js/Electron bindings over native on-device processing). There is no standalone browser WebAssembly SDK.

To activate live sensing on a local Node.js host with a webcam:

1. Obtain an API key from [presagetech.com](https://presagetech.com).
2. Install the official package:
   ```bash
   npm install @smartspectra/node-sdk
   ```
3. Copy `.env.example` to `.env` and set:
   ```env
   SMARTSPECTRA_API_KEY="your_actual_key"
   SMARTSPECTRA_TELEMETRY="false"
   ```
4. Restart the server (`npm run dev`). BioQuest's `/api/presage/status` bridge automatically detects the native SDK and key, allowing consented camera frames to stream in-memory over loopback to `sdk.useCustomInput()` / `sdk.sendFrame(...)`.

When `@smartspectra/node-sdk` or `SMARTSPECTRA_API_KEY` is absent, BioQuest honestly reports `Unavailable` on all signal modules and never invents fake biometric numbers.

---

## Controls

| Action | Keyboard | HUD |
| :--- | :--- | :--- |
| Move | `W A S D` / Arrow Keys | — |
| Sprint | `Shift` | — |
| Orbit / Zoom Camera | Drag mouse / Scroll wheel | — |
| Pulse Power | Hold `E` or `1` | Pulse button |
| Breath Control | Hold `Q` or `2` | Breath button |
| HRV Energy Shield | Toggle `F` or `3` | Shield button |
| Expression Portal | Press `R` or `4` | Portal button |
| Pause Menu | `Esc` | Pause button |

---

## Documentation

- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Living World signal pipeline and 3D architecture.
- [`PRIVACY.md`](./PRIVACY.md) — Consent model, on-device handling, and SDK telemetry disclosure.
