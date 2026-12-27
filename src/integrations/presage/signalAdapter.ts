import type {
  RawSignalSample,
  SignalChannelId,
  SignalQualityLevel,
  SmartSpectraDecodedPayload,
} from './signalTypes';

function classifyQuality(confidence: number | undefined, hasValue: boolean): SignalQualityLevel {
  if (!hasValue) return 'unavailable';
  if (typeof confidence !== 'number' || Number.isNaN(confidence)) return 'fair';
  if (confidence >= 0.72) return 'good';
  if (confidence >= 0.4) return 'fair';
  return 'poor';
}

export function createUnavailableSamples(reason: string): Record<SignalChannelId, RawSignalSample> {
  const now = Date.now();
  return {
    pulse: {
      id: 'pulse',
      source: 'unavailable',
      value: null,
      unit: 'BPM',
      label: 'Pulse Power',
      confidence: 0,
      quality: 'unavailable',
      expressionTag: null,
      waveformValue: null,
      timestampMs: now,
      unavailableReason: reason,
    },
    breath: {
      id: 'breath',
      source: 'unavailable',
      value: null,
      unit: 'BR/M',
      label: 'Breath Control',
      confidence: 0,
      quality: 'unavailable',
      expressionTag: null,
      waveformValue: null,
      timestampMs: now,
      unavailableReason: reason,
    },
    hrv: {
      id: 'hrv',
      source: 'unavailable',
      value: null,
      unit: 'ms',
      label: 'HRV Energy',
      confidence: 0,
      quality: 'unavailable',
      expressionTag: null,
      waveformValue: null,
      timestampMs: now,
      unavailableReason: reason,
    },
    expression: {
      id: 'expression',
      source: 'unavailable',
      value: null,
      unit: 'event',
      label: 'Expression Portal',
      confidence: 0,
      quality: 'unavailable',
      expressionTag: null,
      waveformValue: null,
      timestampMs: now,
      unavailableReason: reason,
    },
  };
}

/**
 * Translates an actual decoded payload from @smartspectra/node-sdk into normalized
 * RawSignalSample records. Missing or out-of-range measurements are explicitly marked
 * unavailable — never filled with synthetic values.
 */
export function adaptSmartSpectraPayload(
  payload: SmartSpectraDecodedPayload,
  fallbackReason = 'Awaiting valid reading from SmartSpectra SDK'
): Record<SignalChannelId, RawSignalSample> {
  const ts = typeof payload.timestampMs === 'number' ? payload.timestampMs : Date.now();

  const pulseVal =
    typeof payload.cardio?.pulseRate === 'number' &&
    Number.isFinite(payload.cardio.pulseRate) &&
    payload.cardio.pulseRate > 30 &&
    payload.cardio.pulseRate < 220
      ? payload.cardio.pulseRate
      : null;

  const hrvVal =
    typeof payload.cardio?.hrv === 'number' &&
    Number.isFinite(payload.cardio.hrv) &&
    payload.cardio.hrv > 0 &&
    payload.cardio.hrv < 400
      ? payload.cardio.hrv
      : null;

  const cardioConf =
    typeof payload.cardio?.confidence === 'number' && Number.isFinite(payload.cardio.confidence)
      ? Math.max(0, Math.min(1, payload.cardio.confidence))
      : 0;

  const pulseWave =
    Array.isArray(payload.cardio?.waveform) && payload.cardio.waveform.length > 0
      ? payload.cardio.waveform[payload.cardio.waveform.length - 1]
      : null;

  const breathVal =
    typeof payload.breathing?.rate === 'number' &&
    Number.isFinite(payload.breathing.rate) &&
    payload.breathing.rate >= 2 &&
    payload.breathing.rate <= 60
      ? payload.breathing.rate
      : null;

  const breathConf =
    typeof payload.breathing?.confidence === 'number' &&
    Number.isFinite(payload.breathing.confidence)
      ? Math.max(0, Math.min(1, payload.breathing.confidence))
      : 0;

  const breathWave =
    Array.isArray(payload.breathing?.waveform) && payload.breathing.waveform.length > 0
      ? payload.breathing.waveform[payload.breathing.waveform.length - 1]
      : null;

  const faceConf =
    typeof payload.face?.confidence === 'number' && Number.isFinite(payload.face.confidence)
      ? Math.max(0, Math.min(1, payload.face.confidence))
      : 0;

  const expressionTag =
    payload.face?.expressionActive ||
    (payload.face?.blinkDetected ? 'blink' : null) ||
    (payload.face?.talkingDetected ? 'talking' : null);

  const faceAvailable = Boolean(payload.face?.detected);

  return {
    pulse: {
      id: 'pulse',
      source: pulseVal !== null ? 'live-sdk' : 'unavailable',
      value: pulseVal,
      unit: 'BPM',
      label: 'Pulse Power',
      confidence: pulseVal !== null ? cardioConf : 0,
      quality: classifyQuality(cardioConf, pulseVal !== null),
      expressionTag: null,
      waveformValue: pulseWave,
      timestampMs: ts,
      unavailableReason: pulseVal !== null ? null : fallbackReason,
    },
    breath: {
      id: 'breath',
      source: breathVal !== null ? 'live-sdk' : 'unavailable',
      value: breathVal,
      unit: 'BR/M',
      label: 'Breath Control',
      confidence: breathVal !== null ? breathConf : 0,
      quality: classifyQuality(breathConf, breathVal !== null),
      expressionTag: null,
      waveformValue: breathWave,
      timestampMs: ts,
      unavailableReason: breathVal !== null ? null : fallbackReason,
    },
    hrv: {
      id: 'hrv',
      source: hrvVal !== null ? 'live-sdk' : 'unavailable',
      value: hrvVal,
      unit: 'ms',
      label: 'HRV Energy',
      confidence: hrvVal !== null ? cardioConf : 0,
      quality: classifyQuality(cardioConf, hrvVal !== null),
      expressionTag: null,
      waveformValue: pulseWave,
      timestampMs: ts,
      unavailableReason: hrvVal !== null ? null : 'HRV reading not yet available from SDK',
    },
    expression: {
      id: 'expression',
      source: faceAvailable ? 'live-sdk' : 'unavailable',
      value: faceAvailable ? (expressionTag ? 1 : 0) : null,
      unit: 'event',
      label: 'Expression Portal',
      confidence: faceAvailable ? faceConf : 0,
      quality: classifyQuality(faceConf, faceAvailable),
      expressionTag: faceAvailable ? expressionTag : null,
      waveformValue: null,
      timestampMs: ts,
      unavailableReason: faceAvailable
        ? null
        : 'Face tracking / expression event not detected',
    },
  };
}
