import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Compass,
  Shield,
  ShieldCheck,
  Sparkles,
  Square,
  Wind,
} from 'lucide-react';
import { REALMS, type RealmId, type SignalChannelId } from '../../integrations/presage/signalTypes';
import { useGameStore } from '../../stores/gameStore';

const REALM_ART_MAP: Partial<Record<RealmId, string>> = {
  'crystal-forest': '/src/assets/images/hero_cosmic_portal_1798358293795.jpg',
  'sky-kingdom': '/src/assets/images/realm_sky_kingdom_1798358294795.jpg',
  'unknown-realm': '/src/assets/images/completion_convergence_1798358295463.jpg',
};

const MODULE_META: Record<
  SignalChannelId,
  { title: string; fallback: string; icon: typeof Activity; color: string }
> = {
  pulse: { title: 'PULSE POWER', fallback: 'Hold [E]', icon: Activity, color: '#42E8FF' },
  breath: { title: 'BREATH CONTROL', fallback: 'Hold [Q]', icon: Wind, color: '#526DFF' },
  hrv: { title: 'HRV ENERGY', fallback: 'Toggle [F]', icon: Shield, color: '#9270FF' },
  expression: { title: 'EXPRESSION PORTAL', fallback: 'Press [R]', icon: Sparkles, color: '#34D399' },
};

export function ControlCenter() {
  const rawSignals = useGameStore((s) => s.rawSignals);
  const sdkSessionActive = useGameStore((s) => s.sdkSessionActive);
  const cameraActive = useGameStore((s) => s.cameraActive);
  const inputMode = useGameStore((s) => s.inputMode);
  const setInputMode = useGameStore((s) => s.setInputMode);
  const enterRealm = useGameStore((s) => s.enterRealm);
  const stopCameraSession = useGameStore((s) => s.stopCameraSession);
  const completedRealms = useGameStore((s) => s.completedRealms);
  const setScreen = useGameStore((s) => s.setScreen);
  const openPrivacy = useGameStore((s) => s.openPrivacy);

  const ids: SignalChannelId[] = ['pulse', 'breath', 'hrv', 'expression'];

  return (
    <div className="bio-scroll flex h-full w-full flex-col overflow-y-auto bg-[#080910] text-[#F2F4FF]">
      <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 border-b border-white/10 px-6 py-5 sm:px-10">
        <button
          type="button"
          onClick={() => setScreen('intro')}
          className="flex items-center gap-3 cursor-pointer whitespace-nowrap"
        >
          <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path d="M14 2L25 8.5V19.5L14 26L3 19.5V8.5L14 2Z" stroke="#42E8FF" strokeWidth="1.6" />
            <circle cx="14" cy="14" r="4.2" stroke="#9270FF" strokeWidth="1.6" />
          </svg>
          <span className="font-hud text-sm font-semibold tracking-[0.22em] text-[#F2F4FF]">
            BIOQUEST
          </span>
        </button>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setScreen('calibration')}
            className="text-xs font-medium text-[#9296B5] hover:text-[#42E8FF] cursor-pointer whitespace-nowrap"
          >
            Calibration
          </button>
          <button
            type="button"
            onClick={openPrivacy}
            className="flex items-center gap-1.5 text-xs font-medium text-[#9296B5] hover:text-[#42E8FF] cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="h-4 w-4" />
            Privacy
          </button>
          {cameraActive && (
            <button
              type="button"
              onClick={stopCameraSession}
              className="font-hud flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-950/30 px-3 py-1.5 text-[10px] tracking-[0.12em] text-rose-200 hover:bg-rose-900/40 cursor-pointer whitespace-nowrap"
            >
              <Square className="h-3 w-3" />
              STOP CAMERA
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-6 py-10 sm:px-10">
        {/* Realm Selection First — Game-First Experience! */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-hud text-[10px] tracking-[0.26em] text-[#42E8FF]">
              SELECT YOUR REALM
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold text-[#F2F4FF] sm:text-4xl">
              Enter the BioVerse
            </h1>
          </div>

          <button
            type="button"
            onClick={() => enterRealm('crystal-forest')}
            className="font-hud inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#42E8FF] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#080910] hover:bg-[#6ef0ff] cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <Compass className="h-4 w-4" />
            PLAY REALM 01
          </button>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {REALMS.map((realm, idx) => {
            const done = completedRealms.includes(realm.id);
            const art = REALM_ART_MAP[realm.id];

            return (
              <motion.button
                key={realm.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.35 }}
                onClick={() => enterRealm(realm.id)}
                className="group relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#101322] p-5 text-left transition-all hover:border-[#42E8FF]/60 hover:scale-[1.01] cursor-pointer"
              >
                {art ? (
                  <img
                    src={art}
                    alt={realm.name}
                    referrerPolicy="no-referrer"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-52 transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div
                    className="pointer-events-none absolute inset-0 opacity-85"
                    style={{
                      background:
                        'radial-gradient(circle at 75% 25%, rgba(146,112,255,0.38), rgba(8,9,16,0.92) 72%)',
                    }}
                  />
                )}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(8,9,16,0.38) 0%, rgba(8,9,16,0.72) 60%, rgba(8,9,16,0.95) 100%)',
                  }}
                />

                <div className="relative z-10 flex w-full items-center justify-between text-[10px]">
                  <span className="font-hud tracking-[0.22em] text-[#42E8FF]">
                    REALM {realm.index}
                  </span>
                  <span className="font-hud tracking-[0.14em] text-[#F2F4FF]">
                    {done ? 'CLEARED' : realm.abilityName.toUpperCase()}
                  </span>
                </div>

                <div className="relative z-10">
                  <h2 className="font-display text-xl font-semibold text-[#F2F4FF] group-hover:text-[#42E8FF]">
                    {realm.name}
                  </h2>
                  <p className="mt-1 text-xs text-[#D8DCF2]/80">{realm.subtitle}</p>
                  <span className="font-hud mt-4 inline-flex items-center gap-1.5 text-[10px] tracking-[0.16em] text-[#42E8FF]">
                    ENTER
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Compact Honest Signal Strip */}
        <section className="mt-10 rounded-2xl border border-white/10 bg-[#101322] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="font-hud text-[10px] tracking-[0.22em] text-[#9270FF]">
                SIGNAL INPUT STATUS
              </p>
              <p className="mt-1 text-xs text-[#9296B5]">
                Live SDK metrics display only when received from an active SmartSpectra session.
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#080910] p-1">
              {[
                { id: 'live-sdk' as const, label: 'Live SDK', disabled: !sdkSessionActive },
                { id: 'keyboard-fallback' as const, label: 'Keyboard Fallback', disabled: false },
                { id: 'practice-mode' as const, label: 'Practice Mode', disabled: false },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  disabled={m.disabled}
                  onClick={() => setInputMode(m.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
                    inputMode === m.id
                      ? 'bg-[#42E8FF] text-[#080910]'
                      : 'text-[#9296B5] hover:text-[#F2F4FF]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ids.map((id) => {
              const meta = MODULE_META[id];
              const sample = rawSignals[id];
              const isLive = sample.source === 'live-sdk' && sample.value !== null;
              const Icon = meta.icon;
              return (
                <div
                  key={id}
                  className="flex items-center justify-between rounded-xl border border-white/8 bg-[#080910]/70 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" style={{ color: meta.color }} />
                    <div>
                      <p className="font-hud text-[10px] tracking-[0.14em] text-[#F2F4FF]">
                        {meta.title}
                      </p>
                      <p className="text-[11px] text-[#9296B5]">{meta.fallback}</p>
                    </div>
                  </div>
                  <span className={`font-hud text-xs ${isLive ? 'text-emerald-300' : 'text-[#9296B5]'}`}>
                    {isLive
                      ? id === 'expression'
                        ? sample.expressionTag || 'ACTIVE'
                        : `${Math.round(sample.value ?? 0)}`
                      : 'N/A'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
