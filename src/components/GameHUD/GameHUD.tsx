import {
  Activity,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Shield,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { useState } from 'react';
import { manualSignalInputs, triggerExpressionFlash } from '../../game/systems/manualInputRef';
import { REALMS } from '../../integrations/presage/signalTypes';
import { useGameStore } from '../../stores/gameStore';
import { bioAudio } from '../../utils/audioEngine';

export function GameHUD() {
  const currentRealm = useGameStore((s) => s.currentRealm);
  const realmCrystals = useGameStore((s) => s.realmCrystals);
  const realmPortalUnlocked = useGameStore((s) => s.realmPortalUnlocked);
  const mapped = useGameStore((s) => s.mappedSignals);
  const rawSignals = useGameStore((s) => s.rawSignals);
  const sdkSessionActive = useGameStore((s) => s.sdkSessionActive);
  const cameraActive = useGameStore((s) => s.cameraActive);
  const contextualHint = useGameStore((s) => s.contextualHint);
  const abilitiesDiscovered = useGameStore((s) => s.abilitiesDiscovered);

  const paused = useGameStore((s) => s.paused);
  const muted = useGameStore((s) => s.muted);
  const reducedEffects = useGameStore((s) => s.reducedEffects);
  const settingsOpen = useGameStore((s) => s.settingsOpen);

  const togglePause = useGameStore((s) => s.togglePause);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const toggleReducedEffects = useGameStore((s) => s.toggleReducedEffects);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const enterRealm = useGameStore((s) => s.enterRealm);
  const restartRealm = useGameStore((s) => s.restartRealm);
  const restartGame = useGameStore((s) => s.restartGame);
  const stopCameraSession = useGameStore((s) => s.stopCameraSession);
  const setScreen = useGameStore((s) => s.setScreen);
  const openPrivacy = useGameStore((s) => s.openPrivacy);

  const [abilitiesOpen, setAbilitiesOpen] = useState(true);
  const [shieldUiOn, setShieldUiOn] = useState(false);

  const realmMeta = REALMS.find((r) => r.id === currentRealm) ?? REALMS[0];
  const crystalsCollected = realmCrystals[currentRealm] ?? 0;
  const portalOpen = realmPortalUnlocked[currentRealm] ?? false;

  const isLive = sdkSessionActive && mapped.activeSource === 'live-sdk';

  const handleToggleShield = () => {
    const next = !manualSignalInputs.shieldActive;
    manualSignalInputs.shieldActive = next;
    setShieldUiOn(next);
    bioAudio.playShieldToggle(next);
  };

  const handleExpression = () => {
    bioAudio.playExpressionPulse();
    triggerExpressionFlash(950);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Row */}
      <div className="flex items-start justify-between gap-4">
        {/* TOP LEFT: BioQuest symbol + current realm name */}
        <div className="pointer-events-auto flex items-center gap-3.5 rounded-xl border border-white/10 bg-[#080910]/78 px-4 py-2.5">
          <svg
            width="24"
            height="24"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M14 2L25 8.5V19.5L14 26L3 19.5V8.5L14 2Z"
              stroke="#42E8FF"
              strokeWidth="1.6"
            />
            <circle cx="14" cy="14" r="4.2" stroke="#9270FF" strokeWidth="1.6" />
          </svg>
          <div>
            <div className="flex items-center gap-2 text-[10px]">
              <span className="font-hud tracking-[0.2em] text-[#42E8FF]">
                REALM {realmMeta.index}
              </span>
              <span className="text-[#9296B5]">·</span>
              <span className="font-hud tracking-[0.12em] text-[#F2F4FF]">
                {crystalsCollected}/{realmMeta.crystalTarget}
              </span>
            </div>
            <h1 className="font-display text-sm font-semibold tracking-wide text-[#F2F4FF] sm:text-base">
              {realmMeta.name}
            </h1>
          </div>
        </div>

        {/* TOP RIGHT: Settings / Audio / Pause (+ Stop Camera if active) */}
        <div className="pointer-events-auto flex items-center gap-2">
          {cameraActive && (
            <button
              type="button"
              onClick={stopCameraSession}
              className="font-hud flex h-10 items-center gap-1.5 rounded-lg border border-rose-500/40 bg-[#1a0b12]/88 px-3 text-[10px] tracking-[0.12em] text-rose-200 transition-colors hover:bg-rose-900/50 cursor-pointer whitespace-nowrap"
            >
              <Square className="h-3 w-3" />
              STOP CAMERA
            </button>
          )}
          <button
            type="button"
            onClick={() => setSettingsOpen(!settingsOpen)}
            aria-label="Open settings"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#080910]/78 text-[#F2F4FF] transition-colors hover:border-[#42E8FF]/60 hover:text-[#42E8FF] cursor-pointer"
          >
            <Settings className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#080910]/78 text-[#F2F4FF] transition-colors hover:border-[#42E8FF]/60 hover:text-[#42E8FF] cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={togglePause}
            aria-label={paused ? 'Resume game' : 'Pause game'}
            className="font-hud flex h-10 items-center gap-1.5 rounded-lg border border-white/12 bg-[#080910]/78 px-3.5 text-[10px] tracking-[0.14em] text-[#F2F4FF] transition-colors hover:border-[#9270FF]/70 cursor-pointer whitespace-nowrap"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {paused ? 'RESUME' : 'PAUSE'}
          </button>
        </div>
      </div>

      {/* Bottom Row: 3 Unobtrusive Corner/Center Anchors (85–90%+ 3D Viewport Clear) */}
      <div className="flex flex-col items-stretch justify-between gap-3 md:flex-row md:items-end">
        {/* BOTTOM LEFT: Signal connection indicators */}
        <div className="pointer-events-auto flex flex-col gap-1.5 rounded-xl border border-white/10 bg-[#080910]/78 px-3.5 py-2.5 text-[11px] self-start">
          <div className="flex items-center justify-between gap-4">
            <span className="font-hud text-[9px] tracking-[0.2em] text-[#9296B5]">
              {isLive ? 'LIVE SMARTSPECTRA' : 'FALLBACK MODE'}
            </span>
            <span className="font-hud text-[9px] tracking-[0.12em] text-[#42E8FF]">
              {abilitiesDiscovered.length}/4
            </span>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-[#9296B5]">
            <span className={rawSignals.pulse.source === 'live-sdk' ? 'text-[#42E8FF]' : ''}>
              PLS{' '}
              <strong className="font-hud text-[#F2F4FF]">
                {rawSignals.pulse.source === 'live-sdk' && rawSignals.pulse.value !== null
                  ? Math.round(rawSignals.pulse.value)
                  : `${Math.round(mapped.pulsePower * 100)}%`}
              </strong>
            </span>
            <span className={rawSignals.breath.source === 'live-sdk' ? 'text-[#526DFF]' : ''}>
              BR{' '}
              <strong className="font-hud text-[#F2F4FF]">
                {rawSignals.breath.source === 'live-sdk' && rawSignals.breath.value !== null
                  ? Math.round(rawSignals.breath.value)
                  : `${Math.round(mapped.breathLevel * 100)}%`}
              </strong>
            </span>
            <span className={mapped.shieldActive ? 'text-[#9270FF]' : ''}>
              SHD <strong className="font-hud text-[#F2F4FF]">{mapped.shieldActive ? 'ON' : 'OFF'}</strong>
            </span>
          </div>
        </div>

        {/* BOTTOM CENTER: Subtle contextual gameplay instruction */}
        {!paused && !settingsOpen && (
          <div className="pointer-events-none mx-auto max-w-md rounded-lg bg-[#080910]/72 px-4 py-1.5 text-center text-xs text-[#D8DCF2]">
            {portalOpen
              ? 'Portal awakened — step into the vortex to advance.'
              : contextualHint || 'WASD to move · Drag to orbit camera'}
          </div>
        )}

        {/* BOTTOM RIGHT: Collapsible ability controls & discovered powers */}
        <div className="pointer-events-auto flex flex-col items-end self-end">
          <button
            type="button"
            onClick={() => setAbilitiesOpen((v) => !v)}
            className="font-hud mb-1 inline-flex items-center gap-1 rounded-t-lg border border-b-0 border-white/10 bg-[#080910]/82 px-2.5 py-1 text-[9px] tracking-[0.18em] text-[#9296B5] hover:text-[#F2F4FF] cursor-pointer"
          >
            POWERS {abilitiesOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
          </button>

          {abilitiesOpen && (
            <div className="flex flex-wrap items-center justify-end gap-1.5 rounded-xl border border-white/10 bg-[#080910]/82 p-2">
              <button
                type="button"
                onPointerDown={() => {
                  manualSignalInputs.pulseHold = true;
                  bioAudio.playPulseResonance();
                }}
                onPointerUp={() => {
                  manualSignalInputs.pulseHold = false;
                }}
                onPointerLeave={() => {
                  manualSignalInputs.pulseHold = false;
                }}
                className="font-hud flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#42E8FF]/35 bg-[#42E8FF]/10 px-2.5 text-[10px] tracking-[0.1em] text-[#42E8FF] transition-colors hover:bg-[#42E8FF]/22 cursor-pointer whitespace-nowrap"
              >
                <Activity className="h-3.5 w-3.5" />
                E
              </button>

              <button
                type="button"
                onPointerDown={() => {
                  manualSignalInputs.breathHold = true;
                  bioAudio.playBreathLift();
                }}
                onPointerUp={() => {
                  manualSignalInputs.breathHold = false;
                }}
                onPointerLeave={() => {
                  manualSignalInputs.breathHold = false;
                }}
                className="font-hud flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#526DFF]/40 bg-[#526DFF]/12 px-2.5 text-[10px] tracking-[0.1em] text-[#8da2ff] transition-colors hover:bg-[#526DFF]/25 cursor-pointer whitespace-nowrap"
              >
                <Wind className="h-3.5 w-3.5" />
                Q
              </button>

              <button
                type="button"
                onClick={handleToggleShield}
                className={`font-hud flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 text-[10px] tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap ${
                  shieldUiOn || mapped.shieldActive
                    ? 'border-[#9270FF] bg-[#9270FF]/35 text-[#F2F4FF]'
                    : 'border-[#9270FF]/35 bg-[#9270FF]/12 text-[#c4b5fd] hover:bg-[#9270FF]/25'
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                F
              </button>

              <button
                type="button"
                onClick={handleExpression}
                className="font-hud flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/12 px-2.5 text-[10px] tracking-[0.1em] text-emerald-300 transition-colors hover:bg-emerald-500/24 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                R
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Pause Overlay */}
      {paused && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#080910]/85 p-6">
          <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#101322] p-7">
            <p className="font-hud text-[10px] tracking-[0.24em] text-[#42E8FF]">PAUSED</p>
            <h2 className="font-display mt-2 text-2xl font-semibold text-[#F2F4FF]">
              {realmMeta.name}
            </h2>
            <p className="mt-1 text-sm text-[#9296B5]">
              {crystalsCollected}/{realmMeta.crystalTarget} crystals · {abilitiesDiscovered.length}/4 abilities discovered
            </p>

            <div className="mt-6 grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={togglePause}
                className="font-hud flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#42E8FF] px-4 text-xs font-semibold tracking-[0.14em] text-[#080910] hover:bg-[#6ef0ff] cursor-pointer"
              >
                <Play className="h-4 w-4" />
                RESUME
              </button>
              <button
                type="button"
                onClick={restartRealm}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/12 bg-[#080910]/70 px-4 text-sm font-medium text-[#F2F4FF] hover:border-[#42E8FF]/50 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Restart Current Realm
              </button>
              <button
                type="button"
                onClick={() => setScreen('control-center')}
                className="flex min-h-[44px] items-center justify-center rounded-lg border border-white/12 bg-[#080910]/70 px-4 text-sm font-medium text-[#F2F4FF] hover:border-[#9270FF]/60 cursor-pointer"
              >
                Realm Selector &amp; Control Center
              </button>
              <button
                type="button"
                onClick={restartGame}
                className="flex min-h-[40px] items-center justify-center text-xs text-[#9296B5] hover:text-[#F2F4FF] cursor-pointer"
              >
                Restart Entire Journey
              </button>
            </div>

            <div className="mt-6 border-t border-white/10 pt-4">
              <p className="font-hud text-[10px] tracking-[0.2em] text-[#9296B5]">SWITCH REALM</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {REALMS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => enterRealm(r.id)}
                    className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      r.id === currentRealm
                        ? 'border-[#42E8FF]/60 bg-[#42E8FF]/12 text-[#42E8FF]'
                        : 'border-white/10 bg-[#080910]/60 text-[#9296B5] hover:text-[#F2F4FF]'
                    }`}
                  >
                    {r.index}. {r.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {settingsOpen && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#080910]/85 p-6">
          <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#101322] p-7">
            <h2 className="font-display text-xl font-semibold text-[#F2F4FF]">Settings</h2>
            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/8 pb-3">
                <div>
                  <p className="text-sm font-medium text-[#F2F4FF]">Audio &amp; Soundtrack</p>
                  <p className="text-xs text-[#9296B5]">Procedural Web Audio ambience and SFX</p>
                </div>
                <button
                  type="button"
                  onClick={toggleMute}
                  className="rounded-lg border border-white/15 bg-[#080910] px-3 py-1.5 text-xs font-medium text-[#F2F4FF] hover:border-[#42E8FF]/50 cursor-pointer"
                >
                  {muted ? 'Muted' : 'Active'}
                </button>
              </div>
              <div className="flex items-center justify-between border-b border-white/8 pb-3">
                <div>
                  <p className="text-sm font-medium text-[#F2F4FF]">Reduced Effects Mode</p>
                  <p className="text-xs text-[#9296B5]">Lowers particle density for smoother play</p>
                </div>
                <button
                  type="button"
                  onClick={toggleReducedEffects}
                  className="rounded-lg border border-white/15 bg-[#080910] px-3 py-1.5 text-xs font-medium text-[#F2F4FF] hover:border-[#42E8FF]/50 cursor-pointer"
                >
                  {reducedEffects ? 'On' : 'Off'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#F2F4FF]">Privacy &amp; Data Handling</p>
                  <p className="text-xs text-[#9296B5]">Consent rules &amp; SmartSpectra telemetry</p>
                </div>
                <button
                  type="button"
                  onClick={openPrivacy}
                  className="rounded-lg border border-white/15 bg-[#080910] px-3 py-1.5 text-xs font-medium text-[#42E8FF] hover:border-[#42E8FF]/50 cursor-pointer"
                >
                  View
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="font-hud mt-6 w-full rounded-lg bg-[#42E8FF] py-2.5 text-xs font-semibold tracking-[0.14em] text-[#080910] hover:bg-[#6ef0ff] cursor-pointer"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
