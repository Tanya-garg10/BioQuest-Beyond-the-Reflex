import { motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Compass,
  RefreshCw,
  Shield,
  Sparkles,
  Square,
  Wind,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  adaptSmartSpectraPayload,
  createUnavailableSamples,
} from '../../integrations/presage/signalAdapter';
import type { SignalChannelId } from '../../integrations/presage/signalTypes';
import { smartSpectraClient } from '../../integrations/presage/smartSpectraClient';
import { useGameStore } from '../../stores/gameStore';

function SignalVisualizerCanvas({
  channel,
  isLive,
  color,
}: {
  channel: SignalChannelId;
  isLive: boolean;
  color: string;
}) {
  if (channel === 'pulse') {
    return (
      <svg viewBox="0 0 280 90" className="h-24 w-full">
        <defs>
          <linearGradient id="pulseFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={isLive ? '0.35' : '0.1'} />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,52 L45,52 L58,20 L70,74 L84,38 L94,52 L145,52 L158,22 L170,72 L184,40 L194,52 L280,52"
          fill="none"
          stroke={color}
          strokeOpacity={isLive ? 0.95 : 0.35}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={isLive ? 'none' : '8 6'}
          className={isLive ? 'animate-bio-wave' : ''}
        />
        <line x1="0" y1="52" x2="280" y2="52" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
      </svg>
    );
  }

  if (channel === 'breath') {
    return (
      <svg viewBox="0 0 280 90" className="h-24 w-full">
        <path
          d="M0,48 Q35,14 70,48 T140,48 T210,48 T280,48"
          fill="none"
          stroke={color}
          strokeOpacity={isLive ? 0.95 : 0.35}
          strokeWidth="2.6"
          strokeLinecap="round"
          className="animate-bio-wave"
        />
        <path
          d="M0,48 Q35,76 70,48 T140,48 T210,48 T280,48"
          fill="none"
          stroke="#42E8FF"
          strokeOpacity={isLive ? 0.45 : 0.16}
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  if (channel === 'hrv') {
    return (
      <div className="flex h-24 w-full items-center justify-center">
        <div
          className={`relative flex h-20 w-20 items-center justify-center rounded-full border ${
            isLive ? 'animate-bio-breath border-[#9270FF]' : 'border-[#9270FF]/35'
          }`}
        >
          <div
            className="h-12 w-12 rounded-full border border-[#42E8FF]/45"
            style={{
              background: isLive
                ? 'radial-gradient(circle, rgba(146,112,255,0.45), transparent 72%)'
                : 'radial-gradient(circle, rgba(146,112,255,0.16), transparent 72%)',
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-24 w-full items-center justify-center">
      <svg viewBox="0 0 120 90" className="h-24 w-32">
        <circle
          cx="60"
          cy="45"
          r="30"
          fill="none"
          stroke={color}
          strokeOpacity={isLive ? 0.9 : 0.3}
          strokeWidth="1.8"
          strokeDasharray="10 6"
          className="animate-bio-spin"
          style={{ transformOrigin: '60px 45px' }}
        />
        <circle
          cx="60"
          cy="45"
          r="16"
          fill="none"
          stroke="#9270FF"
          strokeOpacity={isLive ? 0.8 : 0.25}
          strokeWidth="1.5"
        />
        <circle cx="60" cy="45" r="4" fill={color} fillOpacity={isLive ? 0.95 : 0.4} />
      </svg>
    </div>
  );
}

export function CalibrationScreen() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraActive = useGameStore((s) => s.cameraActive);
  const cameraError = useGameStore((s) => s.cameraError);
  const bridgeStatus = useGameStore((s) => s.bridgeStatus);
  const sdkSessionActive = useGameStore((s) => s.sdkSessionActive);
  const processingStatus = useGameStore((s) => s.processingStatus);
  const rawSignals = useGameStore((s) => s.rawSignals);

  const setBridgeStatus = useGameStore((s) => s.setBridgeStatus);
  const setSdkSessionActive = useGameStore((s) => s.setSdkSessionActive);
  const setProcessingStatus = useGameStore((s) => s.setProcessingStatus);
  const setRawSignals = useGameStore((s) => s.setRawSignals);
  const setInputMode = useGameStore((s) => s.setInputMode);
  const setCameraState = useGameStore((s) => s.setCameraState);
  const stopCameraSession = useGameStore((s) => s.stopCameraSession);
  const enterRealm = useGameStore((s) => s.enterRealm);
  const setScreen = useGameStore((s) => s.setScreen);

  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const stream = smartSpectraClient.getActiveStream();
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [cameraActive]);

  const initializeBridge = async () => {
    setChecking(true);
    const status = await smartSpectraClient.checkBridgeStatus();
    setBridgeStatus(status);

    if (!status.available) {
      setSdkSessionActive(false);
      setInputMode('keyboard-fallback');
      setRawSignals(createUnavailableSamples(status.reason));
      setProcessingStatus({
        code: 'BRIDGE_UNAVAILABLE',
        message: status.reason,
        quality: 'unavailable',
        faceDetected: false,
        timestampMs: Date.now(),
      });
      setChecking(false);
      return;
    }

    if (cameraActive) {
      const result = await smartSpectraClient.startSdkSession(videoRef.current, {
        onMetrics: (payload) => setRawSignals(adaptSmartSpectraPayload(payload)),
        onStatus: (st) => setProcessingStatus(st),
        onError: (msg) => {
          setSdkSessionActive(false);
          setProcessingStatus({
            code: 'SDK_ERROR',
            message: msg,
            quality: 'poor',
            faceDetected: false,
            timestampMs: Date.now(),
          });
        },
        onDisconnected: () => {
          setSdkSessionActive(false);
          setProcessingStatus({
            code: 'DISCONNECTED',
            message: 'SmartSpectra stream disconnected.',
            quality: 'unavailable',
            faceDetected: false,
            timestampMs: Date.now(),
          });
        },
      });
      setSdkSessionActive(result.started);
      setInputMode(result.started ? 'live-sdk' : 'keyboard-fallback');
    }
    setChecking(false);
  };

  useEffect(() => {
    initializeBridge();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRetryCamera = async () => {
    const { stream, error } = await smartSpectraClient.requestCamera();
    if (error || !stream) {
      setCameraState(false, error || 'Camera still unavailable.');
      return;
    }
    setCameraState(true, null);
    if (videoRef.current) videoRef.current.srcObject = stream;
    initializeBridge();
  };

  const modules: {
    id: SignalChannelId;
    title: string;
    subtitle: string;
    color: string;
    icon: typeof Activity;
  }[] = [
    {
      id: 'pulse',
      title: 'PULSE POWER',
      subtitle: 'Cyan heartbeat waveform',
      color: '#42E8FF',
      icon: Activity,
    },
    {
      id: 'breath',
      title: 'BREATH CONTROL',
      subtitle: 'Respiration wind wave',
      color: '#526DFF',
      icon: Wind,
    },
    {
      id: 'hrv',
      title: 'HRV ENERGY',
      subtitle: 'Harmonic energy ring',
      color: '#9270FF',
      icon: Shield,
    },
    {
      id: 'expression',
      title: 'EXPRESSION PORTAL',
      subtitle: 'Portal event indicator',
      color: '#34D399',
      icon: Sparkles,
    },
  ];

  return (
    <div className="bio-scroll flex h-full w-full flex-col overflow-y-auto bg-[#080910] text-[#F2F4FF]">
      <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 border-b border-white/10 px-6 py-5 sm:px-10">
        <div>
          <p className="font-hud text-[10px] tracking-[0.26em] text-[#42E8FF]">
            STEP 02 · LIVE SIGNAL CALIBRATION
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-[#F2F4FF]">
            BioQuest Signal Interface
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {cameraActive && (
            <button
              type="button"
              onClick={stopCameraSession}
              className="font-hud inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2 text-[11px] tracking-[0.12em] text-rose-200 hover:bg-rose-900/40 cursor-pointer whitespace-nowrap"
            >
              <Square className="h-3 w-3" />
              STOP CAMERA
            </button>
          )}
          <button
            type="button"
            onClick={() => enterRealm('crystal-forest')}
            className="font-hud inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#42E8FF] px-5 py-2 text-xs font-semibold tracking-[0.14em] text-[#080910] hover:bg-[#6ef0ff] cursor-pointer whitespace-nowrap"
          >
            <Compass className="h-4 w-4" />
            ENTER BIOVERSE
          </button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-8 px-6 py-8 sm:px-10 lg:grid-cols-12">
        {/* Four Large Signal Visualizers */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
          {modules.map((mod, idx) => {
            const sample = rawSignals[mod.id];
            const isLive = sample.source === 'live-sdk' && sample.value !== null;
            const Icon = mod.icon;

            return (
              <motion.div
                key={mod.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.35 }}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#101322] p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p
                      className="font-hud flex items-center gap-2 text-xs font-semibold tracking-[0.16em]"
                      style={{ color: mod.color }}
                    >
                      <Icon className="h-4 w-4" />
                      {mod.title}
                    </p>
                    <p className="mt-1 text-xs text-[#9296B5]">{mod.subtitle}</p>
                  </div>
                  <span
                    className={`font-hud text-[10px] tracking-[0.16em] ${
                      isLive ? 'text-emerald-300' : 'text-[#9296B5]'
                    }`}
                  >
                    {isLive ? 'LIVE SDK' : 'UNAVAILABLE'}
                  </span>
                </div>

                <div className="my-4 rounded-xl border border-white/6 bg-[#080910]/85 px-3 py-2">
                  <SignalVisualizerCanvas channel={mod.id} isLive={isLive} color={mod.color} />
                </div>

                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="font-hud text-2xl font-semibold text-[#F2F4FF]">
                      {isLive
                        ? mod.id === 'expression'
                          ? sample.expressionTag || 'ACTIVE'
                          : `${Math.round(sample.value ?? 0)}`
                        : '—'}
                      {isLive && mod.id !== 'expression' && (
                        <span className="ml-1.5 text-xs font-normal text-[#9296B5]">
                          {sample.unit}
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-[#9296B5]">
                      {isLive ? 'Live SmartSpectra reading' : 'No live reading yet'}
                    </p>
                  </div>

                  <div className="text-right text-xs text-[#9296B5]">
                    <p>
                      Quality: <span className="capitalize text-[#F2F4FF]">{sample.quality}</span>
                    </p>
                    <p className="mt-0.5">
                      {sdkSessionActive ? 'Connected' : 'Fallback ready'}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Right Side: Camera Preview & Honest Bridge Status */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101322]">
            <div className="relative aspect-[4/3] w-full bg-[#080910]">
              {cameraActive ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full -scale-x-100 object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-44 w-36 rounded-[45%] border border-[#42E8FF]/60" />
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                  <AlertCircle className="h-8 w-8 text-[#9270FF]" />
                  <p className="mt-3 text-sm font-medium text-[#F2F4FF]">No active camera stream</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9296B5]">
                    {cameraError || 'Continuing with keyboard fallback controls. You can retry camera access anytime.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleRetryCamera}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#101322] px-4 py-2 text-xs font-medium text-[#F2F4FF] hover:border-[#42E8FF]/50 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry Camera
                  </button>
                </div>
              )}
            </div>
            <div className="border-t border-white/10 p-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#F2F4FF]">SmartSpectra Bridge</span>
                <span
                  className={
                    checking
                      ? 'text-[#9296B5]'
                      : sdkSessionActive
                        ? 'text-emerald-300'
                        : 'text-amber-300'
                  }
                >
                  {checking ? 'Checking…' : sdkSessionActive ? 'Connected' : 'Unavailable'}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#9296B5]">
                {processingStatus?.message ||
                  bridgeStatus?.reason ||
                  'Checking @smartspectra/node-sdk availability on this host.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setScreen('control-center')}
            className="font-hud flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#101322] px-5 py-3 text-xs font-medium tracking-[0.14em] text-[#F2F4FF] transition-colors hover:border-[#9270FF]/60 cursor-pointer"
          >
            OPEN REALM SELECTOR
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}
