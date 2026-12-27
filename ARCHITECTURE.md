# BioQuest Architecture

## Signal-to-Gameplay Pipeline (The Living World Engine)

```text
Browser Camera (consented getUserMedia)
        │ (in-memory RGB frames over loopback when bridge configured)
        ▼
server.ts  (/api/presage/* Express bridge)
  └─ @smartspectra/node-sdk (useCustomInput + sendFrame + decodeMetrics)
        │ (SSE stream: cardioMetrics, breathingMetrics, faceMetrics)
        ▼
src/integrations/presage/smartSpectraClient.ts
        │
        ▼
src/integrations/presage/signalAdapter.ts
  └─ Normalizes raw SDK output into RawSignalSample (source: 'live-sdk' | 'unavailable')
        │
        ▼
src/game/systems/signalEngine.ts
  └─ Validation → Confidence Gating → Exponential Smoothing → Cooldown Hysteresis
        │
        ▼
src/game/BioVerse/BioVerseCanvas.tsx (Three.js Render Loop)
  └─ Drives crystal resonance, wind platform lift, energy shield dome, and veiled monoliths
```

### Separation of Concerns

- **Raw measurements (`rawSignals`)** remain strictly isolated inside the Zustand store and are only populated by decoded SmartSpectra events.
- **Explicit fallback inputs (`manualSignalInputs`)** are stored in a mutable ref bridge so keyboard/HUD triggers never pollute raw SDK readings and never trigger unnecessary React re-renders inside the 60fps loop.
- **Gameplay values (`MappedGameplaySignals`)** contain only normalized game parameters (`0..1` and booleans) with no health or emotional labels.

## 3D Rendering & Performance

- **Dedicated WebGL Container**: `BioVerseCanvas` mounts Three.js inside a stable `useRef` container outside React HUD overlays.
- **PBR & Studio Reflections**: Uses `ACESFilmicToneMapping`, `SRGBColorSpace`, and procedural `RoomEnvironment` via `PMREMGenerator`.
- **Composite Procedural Models**: Avatar, crystal trees, ancient portals, floating islands, shadow barrier arches, and discovery monoliths are assembled as multi-part `THREE.Group` hierarchies with varied roughness/metalness and grounded bottom-center pivots.
- **Software WebGL Guard**: Detects software rasterizers from the renderer string and paces frames via `afterDraw` fence sync without altering scene content or gameplay logic.
- **Zero External Assets**: All textures (`CanvasTexture`), environment maps, and audio (`Web Audio API`) are generated procedurally in code.
- **Disposal**: Switching realms or unmounting properly disposes geometries, materials, textures, event listeners, and the WebGL renderer.
