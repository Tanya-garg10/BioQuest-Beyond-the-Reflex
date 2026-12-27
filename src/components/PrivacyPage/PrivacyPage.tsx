import { ArrowLeft } from 'lucide-react';
import { useGameStore } from '../../stores/gameStore';

export function PrivacyPage() {
  const closePrivacy = useGameStore((s) => s.closePrivacy);

  return (
    <div className="bio-scroll flex h-full w-full flex-col overflow-y-auto bg-[#080910] text-[#F2F4FF]">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between border-b border-white/10 px-6 py-6">
        <span className="font-hud text-sm font-semibold tracking-[0.22em] text-[#42E8FF]">
          BIOQUEST
        </span>
        <button
          type="button"
          onClick={closePrivacy}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#9296B5] hover:text-[#42E8FF] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-6 py-10">
        <div>
          <p className="font-hud text-[10px] tracking-[0.26em] text-[#42E8FF]">
            PRIVACY &amp; DATA HANDLING
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-[#F2F4FF]">
            Your Camera, Your Signals, Your Control
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#D8DCF2]">
            BioQuest is built with privacy by design. This page documents how camera permission,
            Presage SmartSpectra SDK processing, telemetry opt-out, and volatile memory handling
            work.
          </p>
        </div>

        <section className="space-y-2 border-t border-white/10 pt-6">
          <h2 className="font-display text-lg font-semibold text-[#F2F4FF]">
            1. Explicit Camera Consent
          </h2>
          <p className="text-sm leading-relaxed text-[#9296B5]">
            Camera capture never starts automatically. Users must check the explicit consent box and
            click Start Camera before the browser permission prompt appears. Declining allows full
            play via keyboard fallback controls.
          </p>
        </section>

        <section className="space-y-2 border-t border-white/10 pt-6">
          <h2 className="font-display text-lg font-semibold text-[#F2F4FF]">
            2. On-Device Processing &amp; Zero Video Recording
          </h2>
          <p className="text-sm leading-relaxed text-[#9296B5]">
            When connected to a local Node.js host running <code>@smartspectra/node-sdk</code>,
            low-resolution RGB frames travel strictly in memory over loopback and are discarded
            immediately after processing. BioQuest never records, writes to disk, or uploads raw
            video footage.
          </p>
        </section>

        <section className="space-y-2 border-t border-white/10 pt-6">
          <h2 className="font-display text-lg font-semibold text-[#F2F4FF]">
            3. SmartSpectra SDK Telemetry Disclosure
          </h2>
          <p className="text-sm leading-relaxed text-[#9296B5]">
            Per official Presage Technologies documentation, raw video frames and vital values
            stay on-device. Native SDK diagnostic telemetry defaults to enabled unless disabled.
            BioQuest explicitly sets <code className="text-[#F2F4FF]">enableTelemetry: false</code>{' '}
            by default so no telemetry is transmitted unless you opt in via{' '}
            <code className="text-[#F2F4FF]">SMARTSPECTRA_TELEMETRY=true</code>.
          </p>
        </section>

        <section className="space-y-2 border-t border-white/10 pt-6">
          <h2 className="font-display text-lg font-semibold text-[#F2F4FF]">
            4. Storage, Retention &amp; Deletion
          </h2>
          <p className="text-sm leading-relaxed text-[#9296B5]">
            Signal readings exist only in volatile browser memory during your active session.
            Stopping the camera, restarting, or closing the tab clears all data immediately.
          </p>
        </section>

        <section className="space-y-2 border-t border-white/10 pt-6">
          <h2 className="font-display text-lg font-semibold text-[#F2F4FF]">
            5. Non-Medical Disclaimer
          </h2>
          <p className="text-sm leading-relaxed text-[#9296B5]">
            BioQuest is an interactive game experience. It does not diagnose, treat, cure, or
            monitor any medical condition and never equates pulse, breathing, or HRV with health,
            stress, or emotional states.
          </p>
        </section>
      </main>
    </div>
  );
}
