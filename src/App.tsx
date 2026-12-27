import { AnimatePresence, motion } from 'framer-motion';
import { CalibrationScreen } from './components/CalibrationScreen/CalibrationScreen';
import { CompletionScreen } from './components/CompletionScreen/CompletionScreen';
import { ConsentScreen } from './components/ConsentScreen/ConsentScreen';
import { ControlCenter } from './components/ControlCenter/ControlCenter';
import { GameHUD } from './components/GameHUD/GameHUD';
import { IntroScreen } from './components/IntroScreen/IntroScreen';
import { PrivacyPage } from './components/PrivacyPage/PrivacyPage';
import { BioVerseCanvas } from './game/BioVerse/BioVerseCanvas';
import { useGameStore } from './stores/gameStore';

export default function App() {
  const screen = useGameStore((s) => s.screen);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#080910] text-[#F2F4FF]">
      <AnimatePresence mode="wait">
        {screen === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="h-full w-full"
          >
            <IntroScreen />
          </motion.div>
        )}

        {screen === 'consent' && (
          <motion.div
            key="consent"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="h-full w-full"
          >
            <ConsentScreen />
          </motion.div>
        )}

        {screen === 'calibration' && (
          <motion.div
            key="calibration"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="h-full w-full"
          >
            <CalibrationScreen />
          </motion.div>
        )}

        {screen === 'control-center' && (
          <motion.div
            key="control-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="h-full w-full"
          >
            <ControlCenter />
          </motion.div>
        )}

        {screen === 'bioverse' && (
          <motion.div
            key="bioverse"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="relative h-full w-full overflow-hidden"
          >
            <BioVerseCanvas />
            <GameHUD />
          </motion.div>
        )}

        {screen === 'completion' && (
          <motion.div
            key="completion"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="h-full w-full"
          >
            <CompletionScreen />
          </motion.div>
        )}

        {screen === 'privacy' && (
          <motion.div
            key="privacy"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="h-full w-full"
          >
            <PrivacyPage />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
