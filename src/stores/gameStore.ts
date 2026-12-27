import { create } from 'zustand';
import { createUnavailableSamples } from '../integrations/presage/signalAdapter';
import type {
  BridgeStatusResponse,
  InputMode,
  MappedGameplaySignals,
  RawSignalSample,
  RealmId,
  ScreenId,
  SignalChannelId,
  SmartSpectraProcessingStatus,
} from '../integrations/presage/signalTypes';
import { REALMS } from '../integrations/presage/signalTypes';
import { smartSpectraClient } from '../integrations/presage/smartSpectraClient';
import { bioAudio } from '../utils/audioEngine';

export interface GameState {
  // Navigation & session
  screen: ScreenId;
  previousScreen: ScreenId | null;
  currentRealm: RealmId;
  sessionStartMs: number | null;
  sessionDurationSec: number;
  paused: boolean;
  muted: boolean;
  reducedEffects: boolean;
  settingsOpen: boolean;

  // Camera & SmartSpectra state
  cameraConsented: boolean;
  cameraActive: boolean;
  cameraError: string | null;
  bridgeStatus: BridgeStatusResponse | null;
  sdkSessionActive: boolean;
  processingStatus: SmartSpectraProcessingStatus | null;
  inputMode: InputMode;
  rawSignals: Record<SignalChannelId, RawSignalSample>;
  mappedSignals: MappedGameplaySignals;

  // Realm progress
  realmCrystals: Record<RealmId, number>;
  realmPortalUnlocked: Record<RealmId, boolean>;
  completedRealms: RealmId[];
  challengesCompleted: number;
  abilitiesDiscovered: SignalChannelId[];
  contextualHint: string | null;
  realmResetNonce: number;

  // Actions
  setScreen: (screen: ScreenId) => void;
  openPrivacy: () => void;
  closePrivacy: () => void;
  startJourney: () => void;
  setCameraConsent: (consented: boolean) => void;
  setCameraState: (active: boolean, error: string | null) => void;
  setBridgeStatus: (status: BridgeStatusResponse) => void;
  setSdkSessionActive: (active: boolean) => void;
  setProcessingStatus: (status: SmartSpectraProcessingStatus) => void;
  setInputMode: (mode: InputMode) => void;
  setRawSignals: (signals: Record<SignalChannelId, RawSignalSample>) => void;
  setMappedSignals: (mapped: MappedGameplaySignals) => void;
  stopCameraSession: () => Promise<void>;

  enterRealm: (realm: RealmId) => void;
  collectCrystal: (realm: RealmId) => void;
  unlockPortal: (realm: RealmId) => void;
  completeRealm: (realm: RealmId) => void;
  discoverAbility: (ability: SignalChannelId) => void;
  setContextualHint: (hint: string | null) => void;
  restartRealm: () => void;
  restartGame: () => void;

  togglePause: () => void;
  setPaused: (paused: boolean) => void;
  toggleMute: () => void;
  toggleReducedEffects: () => void;
  setSettingsOpen: (open: boolean) => void;
}

const initialCrystals: Record<RealmId, number> = {
  'crystal-forest': 0,
  'sky-kingdom': 0,
  'shadow-vault': 0,
  'unknown-realm': 0,
};

const initialPortals: Record<RealmId, boolean> = {
  'crystal-forest': false,
  'sky-kingdom': false,
  'shadow-vault': false,
  'unknown-realm': false,
};

const defaultMapped: MappedGameplaySignals = {
  pulsePower: 0,
  pulseBurstActive: false,
  breathLevel: 0,
  breathPhase: 0,
  shieldHarmony: 0,
  shieldActive: false,
  expressionTriggerActive: false,
  expressionLabel: null,
  activeSource: 'unavailable',
};

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'intro',
  previousScreen: null,
  currentRealm: 'crystal-forest',
  sessionStartMs: null,
  sessionDurationSec: 0,
  paused: false,
  muted: false,
  reducedEffects: false,
  settingsOpen: false,

  cameraConsented: false,
  cameraActive: false,
  cameraError: null,
  bridgeStatus: null,
  sdkSessionActive: false,
  processingStatus: null,
  inputMode: 'keyboard-fallback',
  rawSignals: createUnavailableSamples('No camera session started yet'),
  mappedSignals: defaultMapped,

  realmCrystals: { ...initialCrystals },
  realmPortalUnlocked: { ...initialPortals },
  completedRealms: [],
  challengesCompleted: 0,
  abilitiesDiscovered: [],
  contextualHint: null,
  realmResetNonce: 0,

  setScreen: (screen) => {
    bioAudio.playUiClick();
    set({ screen, paused: false, settingsOpen: false });
  },

  openPrivacy: () => {
    bioAudio.playUiClick();
    const current = get().screen;
    set({ previousScreen: current === 'privacy' ? 'intro' : current, screen: 'privacy' });
  },

  closePrivacy: () => {
    bioAudio.playUiClick();
    set({ screen: get().previousScreen || 'intro', previousScreen: null });
  },

  startJourney: () => {
    bioAudio.startAmbient('crystal-forest');
    bioAudio.playUiClick();
    set((s) => ({
      screen: 'consent',
      sessionStartMs: s.sessionStartMs ?? Date.now(),
    }));
  },

  setCameraConsent: (consented) => set({ cameraConsented: consented }),
  setCameraState: (active, error) => set({ cameraActive: active, cameraError: error }),
  setBridgeStatus: (status) => set({ bridgeStatus: status }),
  setSdkSessionActive: (active) => set({ sdkSessionActive: active }),
  setProcessingStatus: (status) => set({ processingStatus: status }),
  setInputMode: (mode) => set({ inputMode: mode }),
  setRawSignals: (signals) => set({ rawSignals: signals }),
  setMappedSignals: (mapped) => set({ mappedSignals: mapped }),

  stopCameraSession: async () => {
    await smartSpectraClient.stopAll();
    set({
      cameraActive: false,
      sdkSessionActive: false,
      processingStatus: {
        code: 'STOPPED_BY_USER',
        message: 'Camera session stopped. Switched to keyboard controls.',
        quality: 'unavailable',
        faceDetected: false,
        timestampMs: Date.now(),
      },
      inputMode: 'keyboard-fallback',
      rawSignals: createUnavailableSamples('Camera session stopped by user'),
    });
  },

  enterRealm: (realm) => {
    bioAudio.startAmbient(realm);
    bioAudio.playUiClick();
    const meta = REALMS.find((r) => r.id === realm);
    set((s) => ({
      screen: 'bioverse',
      currentRealm: realm,
      paused: false,
      settingsOpen: false,
      sessionStartMs: s.sessionStartMs ?? Date.now(),
      contextualHint: meta ? meta.challengeGoal : null,
    }));
  },

  collectCrystal: (realm) => {
    bioAudio.playCrystalPickup();
    set((s) => {
      const next = (s.realmCrystals[realm] ?? 0) + 1;
      return {
        realmCrystals: { ...s.realmCrystals, [realm]: next },
      };
    });
  },

  unlockPortal: (realm) => {
    const already = get().realmPortalUnlocked[realm];
    if (already) return;
    bioAudio.playPortalOpen();
    set((s) => ({
      realmPortalUnlocked: { ...s.realmPortalUnlocked, [realm]: true },
      challengesCompleted: s.challengesCompleted + 1,
      contextualHint: 'Portal awakened. Step into the vortex to advance.',
    }));
  },

  completeRealm: (realm) => {
    const state = get();
    const completed = state.completedRealms.includes(realm)
      ? state.completedRealms
      : [...state.completedRealms, realm];

    const idx = REALMS.findIndex((r) => r.id === realm);
    const nextRealm = idx >= 0 && idx < REALMS.length - 1 ? REALMS[idx + 1] : null;

    if (realm === 'unknown-realm' || completed.length === REALMS.length) {
      bioAudio.playRealmComplete();
      const durationSec = state.sessionStartMs
        ? Math.max(1, Math.round((Date.now() - state.sessionStartMs) / 1000))
        : 0;
      set({
        completedRealms: completed,
        sessionDurationSec: durationSec,
        screen: 'completion',
        paused: false,
      });
    } else if (nextRealm) {
      bioAudio.playRealmComplete();
      bioAudio.setRealmTone(nextRealm.id);
      set({
        completedRealms: completed,
        currentRealm: nextRealm.id,
        contextualHint: nextRealm.challengeGoal,
        realmResetNonce: state.realmResetNonce + 1,
      });
    }
  },

  discoverAbility: (ability) => {
    set((s) => {
      if (s.abilitiesDiscovered.includes(ability)) return s;
      return { abilitiesDiscovered: [...s.abilitiesDiscovered, ability] };
    });
  },

  setContextualHint: (hint) => set({ contextualHint: hint }),

  restartRealm: () => {
    const realm = get().currentRealm;
    const meta = REALMS.find((r) => r.id === realm);
    set((s) => ({
      realmCrystals: { ...s.realmCrystals, [realm]: 0 },
      realmPortalUnlocked: { ...s.realmPortalUnlocked, [realm]: false },
      paused: false,
      contextualHint: meta ? meta.challengeGoal : null,
      realmResetNonce: s.realmResetNonce + 1,
    }));
  },

  restartGame: () => {
    bioAudio.startAmbient('crystal-forest');
    set({
      currentRealm: 'crystal-forest',
      realmCrystals: { ...initialCrystals },
      realmPortalUnlocked: { ...initialPortals },
      completedRealms: [],
      challengesCompleted: 0,
      abilitiesDiscovered: [],
      sessionStartMs: Date.now(),
      sessionDurationSec: 0,
      paused: false,
      settingsOpen: false,
      screen: 'bioverse',
      contextualHint: REALMS[0].challengeGoal,
      realmResetNonce: get().realmResetNonce + 1,
    });
  },

  togglePause: () => set((s) => ({ paused: !s.paused })),
  setPaused: (paused) => set({ paused }),

  toggleMute: () => {
    const next = !get().muted;
    bioAudio.setMuted(next);
    set({ muted: next });
  },

  toggleReducedEffects: () => set((s) => ({ reducedEffects: !s.reducedEffects })),
  setSettingsOpen: (open) => set({ settingsOpen: open }),
}));
