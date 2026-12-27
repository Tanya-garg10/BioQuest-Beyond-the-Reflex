import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  HelpCircle,
  Shield,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useGameStore } from '../../stores/gameStore';

const HERO_ART = '/src/assets/images/hero_cosmic_portal_1798358293795.jpg';

const ABILITY_PREVIEWS = [
  {
    id: 'pulse',
    label: 'PULSE POWER',
    desc: 'Resonates crystal gates',
    color: '#42E8FF',
    icon: Activity,
    wavePath: 'M0,18 L18,18 L24,6 L32,30 L40,12 L46,18 L70,18 L78,8 L84,26 L92,18 L120,18',
  },
  {
    id: 'breath',
    label: 'BREATH CONTROL',
    desc: 'Raises floating wind bridges',
    color: '#526DFF',
    icon: Wind,
    wavePath: 'M0,18 Q15,4 30,18 T60,18 T90,18 T120,18',
  },
  {
    id: 'hrv',
    label: 'HRV ENERGY',
    desc: 'Tunes barrier shields',
    color: '#9270FF',
    icon: Shield,
    wavePath: 'M0,18 C18,6 28,30 46,18 C64,6 76,30 94,18 C108,10 114,22 120,18',
  },
  {
    id: 'expression',
    label: 'EXPRESSION PORTAL',
    desc: 'Reveals veiled monoliths',
    color: '#34D399',
    icon: Sparkles,
    wavePath: 'M0,18 L28,18 C40,18 46,6 60,6 C74,6 80,18 92,18 L120,18',
  },
];

export function IntroScreen() {
  const startJourney = useGameStore((s) => s.startJourney);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const openPrivacy = useGameStore((s) => s.openPrivacy);
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#080910] text-[#F2F4FF]">
      {/* Full-bleed AAA key art backdrop with subtle Ken Burns motion */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#080910]">
        <img
          src={HERO_ART}
          alt="Giant glowing cosmic portal above obsidian cavern lake"
          referrerPolicy="no-referrer"
          className="animate-bio-kenburns h-full w-full object-cover object-center opacity-78"
        />
        {/* Measured scrim ensuring crisp contrast on left hero copy & bottom bar */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(8,9,16,0.92) 0%, rgba(8,9,16,0.68) 42%, rgba(8,9,16,0.28) 68%, rgba(8,9,16,0.82) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(8,9,16,0.72) 0%, rgba(8,9,16,0.12) 28%, rgba(8,9,16,0.12) 76%, rgba(8,9,16,0.92) 100%)',
          }}
        />
      </div>

      {/* Top minimal chrome */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-8 px-6 py-6 sm:px-10">
        <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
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
          <span className="font-hud text-sm font-semibold tracking-[0.22em] text-[#F2F4FF]">
            BIOQUEST
          </span>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <button
            type="button"
            onClick={openPrivacy}
            className="flex items-center gap-1.5 text-xs font-medium text-[#9296B5] transition-colors hover:text-[#42E8FF] cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="h-4 w-4" />
            Privacy
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#101322]/75 text-[#F2F4FF] transition-colors hover:border-[#42E8FF]/60 hover:text-[#42E8FF] cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Split Hero: Left Title & CTAs, Right Holographic Signal Panel */}
      <main className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-10 px-6 sm:px-10 lg:grid-cols-12">
        {/* Left: Cinematic Title */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          <p className="font-hud text-[11px] font-medium tracking-[0.28em] text-[#42E8FF]">
            INTERACTIVE HUMAN-SIGNAL ADVENTURE
          </p>

          <h1
            className="font-display mt-4 font-bold tracking-[0.06em] text-[#F2F4FF]"
            style={{
              fontSize: 'clamp(3.2rem, 7.6vw, 6.2rem)',
              lineHeight: 0.94,
              textWrap: 'balance',
            }}
          >
            BIOQUEST
          </h1>
          <p className="font-hud mt-3 text-sm font-medium tracking-[0.34em] text-[#9270FF] sm:text-base">
            BEYOND THE REFLEX
          </p>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-[#D8DCF2] sm:text-lg">
            Your body is the controller. Your signals shape the universe.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={startJourney}
              className="group font-hud inline-flex min-h-[50px] items-center gap-3 rounded-lg bg-[#42E8FF] px-7 py-3 text-xs font-semibold tracking-[0.16em] text-[#080910] shadow-[0_0_28px_rgba(66,232,255,0.28)] transition-all hover:scale-[1.02] hover:bg-[#6ef0ff] cursor-pointer whitespace-nowrap"
            >
              ENTER BIOVERSE
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={() => setHowItWorksOpen(true)}
              className="font-hud inline-flex min-h-[50px] items-center gap-2.5 rounded-lg border border-white/20 bg-[#101322]/65 px-6 py-3 text-xs font-medium tracking-[0.14em] text-[#F2F4FF] transition-all hover:border-[#9270FF]/70 hover:text-[#42E8FF] cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="h-4 w-4" />
              HOW IT WORKS
            </button>
          </div>
        </motion.div>

        {/* Right: Floating Holographic Four-Ability Signal Preview */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="hidden lg:col-span-5 lg:flex lg:flex-col lg:items-end"
        >
          <div className="w-full max-w-sm rounded-2xl border border-white/12 bg-[#101322]/78 p-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-hud text-[10px] tracking-[0.22em] text-[#9296B5]">
                SIGNAL ABILITIES
              </span>
              <span className="font-hud text-[10px] tracking-[0.18em] text-[#42E8FF]">
                4 REALMS
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {ABILITY_PREVIEWS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.id} className="flex items-center gap-4">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#080910]/80"
                      style={{ color: item.color }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-hud text-[11px] font-medium tracking-[0.14em] text-[#F2F4FF]">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-xs text-[#9296B5] truncate">{item.desc}</p>
                    </div>
                    <svg width="78" height="28" viewBox="0 0 120 36" className="shrink-0 opacity-90">
                      <path
                        d={item.wavePath}
                        fill="none"
                        stroke={item.color}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeDasharray="12 4"
                        className="animate-bio-wave"
                      />
                    </svg>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </main>

      {/* Bottom Attribution Bar */}
      <footer className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-5 sm:px-10">
        <span className="font-hud text-[10px] tracking-[0.26em] text-[#9296B5]">
          POWERED BY PRESAGE SMARTSPECTRA
        </span>
        <span className="text-xs text-[#9296B5]">
          Explicit consent · Keyboard fallback ready
        </span>
      </footer>

      {/* How It Works Modal */}
      <AnimatePresence>
        {howItWorksOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-[#080910]/85 p-6"
            onClick={() => setHowItWorksOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#101322] p-7 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-hud text-[10px] tracking-[0.24em] text-[#42E8FF]">
                    HOW IT WORKS
                  </p>
                  <h2 className="font-display mt-2 text-2xl font-semibold text-[#F2F4FF]">
                    From Human Signal to Living World
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setHowItWorksOpen(false)}
                  aria-label="Close modal"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 text-[#9296B5] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#9296B5]">
                <p>
                  <strong className="text-[#F2F4FF]">1. Explicit Consent.</strong> Camera sensing
                  never starts automatically. Grant permission or play all four realms with
                  keyboard fallback controls.
                </p>
                <p>
                  <strong className="text-[#F2F4FF]">2. Presage SmartSpectra Integration.</strong>{' '}
                  When configured with <code className="text-[#42E8FF]">@smartspectra/node-sdk</code>,
                  on-device cardio, breathing, and face metrics map smoothly into game mechanics.
                  Unavailable signals are always labeled honestly.
                </p>
                <p>
                  <strong className="text-[#F2F4FF]">3. Shape Four Realms.</strong> Collect energy
                  crystals, raise floating wind bridges, tune harmonic shields, and uncover veiled
                  monoliths in The Unknown Realm.
                </p>
              </div>

              <div className="mt-7 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setHowItWorksOpen(false);
                    startJourney();
                  }}
                  className="font-hud inline-flex items-center gap-2 rounded-lg bg-[#42E8FF] px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#080910] hover:bg-[#6ef0ff] cursor-pointer"
                >
                  ENTER BIOVERSE
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
