# BioQuest Privacy & Data Handling

## Core Principles

1. **Explicit Consent**: Camera access is requested solely after the user clicks **Start Camera** on the Consent screen. Users may decline and complete the entire game with keyboard controls.
2. **Immediate Termination**: Clicking **Stop Camera** anywhere in the app stops all `MediaStream` tracks, clears the frame loop, and calls `sdk.destroy()` on the local bridge.
3. **No Raw Video Recording**: BioQuest never records video, saves images to disk, or uploads camera footage to external cloud storage.
4. **Honest Signal Reporting**: When `@smartspectra/node-sdk` or `SMARTSPECTRA_API_KEY` is unavailable, BioQuest explicitly shows `Unavailable` states rather than fabricating biometric readings.

## Presage SmartSpectra SDK Telemetry Disclosure

Per official Presage Technologies documentation for the SmartSpectra SDK:

- Raw camera video frames and personal vital measurements remain on-device and are **not** transmitted off the device.
- Native SDK diagnostic telemetry defaults to enabled unless explicitly disabled. It transmits aggregate session summaries (SDK version, OS/hardware context, frame throughput counts, latency milestones, quality warning codes) and device readiness diagnostics.
- **BioQuest explicitly sets `enableTelemetry: false` by default** in both client session requests and `server.ts`. Opting in requires setting `SMARTSPECTRA_TELEMETRY="true"` in the host environment.

## Storage, Retention & Deletion

- Signal values exist only in volatile memory during the active session.
- Stopping the camera, restarting the game, or closing the browser tab permanently clears all session readings.
- No biometric data is written to cookies, `localStorage`, or external databases.

## Third-Party Services

- **Presage Technologies (`@smartspectra/node-sdk`)**: Optional local Node.js runtime used only when installed and configured with a developer-supplied `SMARTSPECTRA_API_KEY`.
- **Google Fonts**: Loaded for display/body typography (`Oxanium`, `Plus Jakarta Sans`, `JetBrains Mono`).

## Non-Medical Disclaimer

BioQuest is an interactive game. It does not provide medical advice, diagnosis, treatment, or wellness scores, and it does not equate pulse rate, breathing rate, or HRV with health, stress, or emotional states.
