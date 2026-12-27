import { motion } from 'framer-motion';
import { Camera, Keyboard, Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { smartSpectraClient } from '../../integrations/presage/smartSpectraClient';
import { useGameStore } from '../../stores/gameStore';

const HERO_ART = '/src/assets/images/hero_cosmic_portal_1798358293795.jpg';

export function ConsentScreen() {
  const [consentChecked, setConsentChecked] = useState(false);
  const [requesting, setRequesting] = useState(false);

  const setCameraConsent = useGameStore((s) => s.setCameraConsent);
  const setCameraState = useGameStore((s) => s.setCameraState);
  const setScreen = useGameStore((s) => s.setScreen);
  const setInputMode = useGameStore((s) => s.setInputMode);
  const openPrivacy = useGameStore((s) => s.openPrivacy);

  const handleStartCamera = async () => {
    if (!consentChecked) return;
    setRequesting(true);
    setCameraConsent(true);
    setCameraState(false, null);
    const { stream, error } = await smartSpectraClient.requestCamera();
    setRequesting(false);
    if (error || !stream) {
      setCameraState(false, error || 'Camera could not be accessed.');
      setScreen('calibration');
      return;
    }
    setCameraState(true, null);
    setScreen('calibration');
  };

  const handleContinueWithoutCamera = () => {
    setCameraConsent(false);
    setCameraState(false, null);
    setInputMode('keyboard-fallback');
    setScreen('calibration');
  };

  return (
    <div className="bio-scroll relative flex h-full w-full items-center justify-center overflow-y-auto bg-[#080910] p-6">
      {/* Subtle darkened cosmic art backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={HERO_ART}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-22"
        />
        <div className="absolute inset-0 bg-[#080910]/80" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-2xl rounded-2xl border border-white/12 bg-[#101322]/92 p-8 sm:p-10"
      >
        <p className="font-hud text-[11px] tracking-[0.26em] text-[#42E8FF]">
          STEP 01 · PRIVACY &amp; CONSENT
        </p>
        <h1 className="font-display mt-3 text-3xl font-semibold tracking-wide text-[#F2F4FF] sm:text-4xl">
          BEFORE WE BEGIN
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#D8DCF2] sm:text-base">
          BioQuest uses your camera with your permission to translate supported human signals into
          interactive gameplay.
        </p>

        <div className="mt-7 space-y-5 border-y border-white/10 py-6">
          <div className="flex gap-4">
            <Camera className="mt-0.5 h-5 w-5 shrink-0 text-[#42E8FF]" />
            <div>
              <h2 className="text-sm font-semibold text-[#F2F4FF]">Camera permission</h2>
              <p className="mt-1 text-sm text-[#9296B5]">
                Only activated after you check consent and click Start Camera. You may revoke or
                stop the stream at any instant.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#9270FF]" />
            <div>
              <h2 className="text-sm font-semibold text-[#F2F4FF]">Supported signal bundles</h2>
              <p className="mt-1 text-sm text-[#9296B5]">
                Requests cardio (pulse rate, HRV), breathing (rate, waveform), and face (detection,
                blink, talking, supported expression events) from SmartSpectra. No health or
                emotion diagnoses are performed.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
            <div>
              <h2 className="text-sm font-semibold text-[#F2F4FF]">On-device privacy</h2>
              <p className="mt-1 text-sm text-[#9296B5]">
                Zero video recording or cloud frame uploads. Native SmartSpectra telemetry is
                explicitly disabled by default (<code className="text-[#F2F4FF]">enableTelemetry: false</code>).
              </p>
            </div>
          </div>
        </div>

        {/* Explicit Consent Checkbox */}
        <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm text-[#D8DCF2]">
          <input
            type="checkbox"
            checked={consentChecked}
            onChange={(e) => setConsentChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#42E8FF] cursor-pointer"
          />
          <span className="leading-snug">
            I understand how camera signals are processed and explicitly consent to enabling my
            camera for this BioQuest session.
          </span>
        </label>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            disabled={!consentChecked || requesting}
            onClick={handleStartCamera}
            className="font-hud inline-flex min-h-[48px] flex-1 items-center justify-center gap-2.5 rounded-lg bg-[#42E8FF] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#080910] transition-all hover:bg-[#6ef0ff] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <Camera className="h-4 w-4" />
            {requesting ? 'REQUESTING…' : 'START CAMERA'}
          </button>

          <button
            type="button"
            onClick={handleContinueWithoutCamera}
            className="font-hud inline-flex min-h-[48px] flex-1 items-center justify-center gap-2.5 rounded-lg border border-white/15 bg-[#080910]/80 px-5 py-3 text-xs font-medium tracking-[0.12em] text-[#F2F4FF] transition-colors hover:border-[#9270FF]/60 cursor-pointer whitespace-nowrap"
          >
            <Keyboard className="h-4 w-4" />
            CONTINUE WITHOUT CAMERA
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between text-xs text-[#9296B5]">
          <button
            type="button"
            onClick={() => setScreen('intro')}
            className="hover:text-[#F2F4FF] cursor-pointer"
          >
            Back to Title
          </button>
          <button
            type="button"
            onClick={openPrivacy}
            className="underline decoration-white/25 underline-offset-4 hover:text-[#42E8FF] cursor-pointer"
          >
            Privacy Policy
          </button>
        </div>
      </motion.div>
    </div>
  );
}
