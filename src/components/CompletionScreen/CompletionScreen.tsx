import { motion } from 'framer-motion';
import { Compass, RotateCcw } from 'lucide-react';
import { REALMS } from '../../integrations/presage/signalTypes';
import { useGameStore } from '../../stores/gameStore';

const COMPLETION_ART = '/src/assets/images/completion_convergence_1798358295463.jpg';

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function CompletionScreen() {
  const completedRealms = useGameStore((s) => s.completedRealms);
  const challengesCompleted = useGameStore((s) => s.challengesCompleted);
  const abilitiesDiscovered = useGameStore((s) => s.abilitiesDiscovered);
  const sessionDurationSec = useGameStore((s) => s.sessionDurationSec);
  const restartGame = useGameStore((s) => s.restartGame);
  const enterRealm = useGameStore((s) => s.enterRealm);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#080910] p-6">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={COMPLETION_ART}
          alt="Four cosmic realm energy streams converging into a celestial portal"
          referrerPolicy="no-referrer"
          className="animate-bio-kenburns h-full w-full object-cover opacity-72"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(8,9,16,0.52) 0%, rgba(8,9,16,0.88) 72%, rgba(8,9,16,0.96) 100%)',
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-3xl rounded-2xl border border-white/15 bg-[#101322]/78 p-8 text-center sm:p-12"
      >
        <p className="font-hud text-[11px] tracking-[0.28em] text-[#42E8FF]">
          CONVERGENCE COMPLETE
        </p>
        <h1
          className="font-display mt-4 font-bold tracking-wide text-[#F2F4FF]"
          style={{ fontSize: 'clamp(2.1rem, 5vw, 3.6rem)', lineHeight: 1.05, textWrap: 'balance' }}
        >
          THE UNIVERSE RESPONDED TO YOU.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#D8DCF2]">
          You didn&apos;t just control BioVerse. You became part of it.
        </p>

        <div className="mt-9 grid grid-cols-2 gap-6 border-y border-white/12 py-6 sm:grid-cols-4">
          <div>
            <p className="font-hud text-2xl font-semibold text-[#F2F4FF]">
              {completedRealms.length}/{REALMS.length}
            </p>
            <p className="mt-1.5 text-xs text-[#9296B5]">Realms completed</p>
          </div>
          <div>
            <p className="font-hud text-2xl font-semibold text-[#42E8FF]">
              {challengesCompleted}
            </p>
            <p className="mt-1.5 text-xs text-[#9296B5]">Challenges unlocked</p>
          </div>
          <div>
            <p className="font-hud text-2xl font-semibold text-[#9270FF]">
              {abilitiesDiscovered.length}/4
            </p>
            <p className="mt-1.5 text-xs text-[#9296B5]">Abilities discovered</p>
          </div>
          <div>
            <p className="font-hud text-2xl font-semibold text-emerald-300">
              {formatDuration(sessionDurationSec)}
            </p>
            <p className="mt-1.5 text-xs text-[#9296B5]">Session duration</p>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={restartGame}
            className="font-hud inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#42E8FF] px-7 py-3 text-xs font-semibold tracking-[0.14em] text-[#080910] hover:bg-[#6ef0ff] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            EXPLORE AGAIN
          </button>
          <button
            type="button"
            onClick={() => enterRealm('unknown-realm')}
            className="font-hud inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/20 bg-[#080910]/75 px-7 py-3 text-xs font-medium tracking-[0.14em] text-[#F2F4FF] hover:border-[#9270FF]/70 cursor-pointer whitespace-nowrap"
          >
            <Compass className="h-4 w-4" />
            RETURN TO BIOVERSE
          </button>
        </div>
      </motion.div>
    </div>
  );
}
