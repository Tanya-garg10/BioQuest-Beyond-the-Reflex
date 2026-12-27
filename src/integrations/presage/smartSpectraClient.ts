import type {
  BridgeStatusResponse,
  SmartSpectraDecodedPayload,
  SmartSpectraProcessingStatus,
} from './signalTypes';

export interface SmartSpectraCallbacks {
  onMetrics: (payload: SmartSpectraDecodedPayload) => void;
  onStatus: (status: SmartSpectraProcessingStatus) => void;
  onError: (message: string) => void;
  onDisconnected: () => void;
}

/**
 * Browser-side client for the Presage SmartSpectra Node.js bridge (/api/presage/*).
 *
 * Official SmartSpectra JS/TS distribution (@smartspectra/node-sdk) runs in Node.js or Electron.
 * This client:
 *   1. Requests camera permission ONLY after explicit user consent.
 *   2. Never records or persists raw video frames.
 *   3. Streams frames to the local Node bridge ONLY when @smartspectra/node-sdk and
 *      SMARTSPECTRA_API_KEY are configured on the host.
 *   4. Honestly reports bridge unavailability when running without the native Node SDK.
 */
export class SmartSpectraClient {
  private stream: MediaStream | null = null;
  private eventSource: EventSource | null = null;
  private frameIntervalId: number | null = null;
  private captureCanvas: HTMLCanvasElement | null = null;
  private captureCtx: CanvasRenderingContext2D | null = null;
  private captureVideo: HTMLVideoElement | null = null;
  private sendingFrame = false;
  private activeSession = false;

  async checkBridgeStatus(): Promise<BridgeStatusResponse> {
    try {
      const res = await fetch('/api/presage/status', { cache: 'no-store' });
      if (!res.ok) {
        return {
          available: false,
          sdkInstalled: false,
          apiKeyConfigured: false,
          telemetryEnabled: false,
          sessionActive: false,
          reason: `Bridge status returned HTTP ${res.status}`,
          supportedBundles: ['cardioMetrics', 'breathingMetrics', 'faceMetrics'],
          platform: 'web',
        };
      }
      return (await res.json()) as BridgeStatusResponse;
    } catch {
      return {
        available: false,
        sdkInstalled: false,
        apiKeyConfigured: false,
        telemetryEnabled: false,
        sessionActive: false,
        reason:
          'Local SmartSpectra Node bridge is unreachable. Use Keyboard Fallback or configure @smartspectra/node-sdk on your Node server.',
        supportedBundles: ['cardioMetrics', 'breathingMetrics', 'faceMetrics'],
        platform: 'web',
      };
    }
  }

  async requestCamera(): Promise<{ stream: MediaStream | null; error: string | null }> {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return {
        stream: null,
        error:
          'Your browser does not support camera capture (mediaDevices.getUserMedia). You can continue with keyboard controls.',
      };
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
        audio: false,
      });
      this.stream = stream;
      return { stream, error: null };
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        return {
          stream: null,
          error:
            'Camera permission was denied. Enable camera access in browser settings or continue without a camera.',
        };
      }
      if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        return {
          stream: null,
          error: 'No camera device was detected on this system. You can continue with keyboard controls.',
        };
      }
      if (name === 'NotReadableError' || name === 'TrackStartError') {
        return {
          stream: null,
          error: 'Camera is currently in use by another application. Close it or continue without a camera.',
        };
      }
      return {
        stream: null,
        error: `Unable to access camera: ${err instanceof Error ? err.message : 'Unknown error'}`,
      };
    }
  }

  getActiveStream(): MediaStream | null {
    return this.stream;
  }

  async startSdkSession(
    videoElement: HTMLVideoElement | null,
    callbacks: SmartSpectraCallbacks
  ): Promise<{ started: boolean; reason: string | null }> {
    const status = await this.checkBridgeStatus();
    if (!status.available) {
      callbacks.onStatus({
        code: 'BRIDGE_UNAVAILABLE',
        message: status.reason,
        quality: 'unavailable',
        faceDetected: false,
        timestampMs: Date.now(),
      });
      return { started: false, reason: status.reason };
    }

    try {
      const startRes = await fetch('/api/presage/session/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestedBundles: ['cardioMetrics', 'breathingMetrics', 'faceMetrics'],
          enableTelemetry: false,
        }),
      });
      const startJson = (await startRes.json()) as { ok?: boolean; error?: string };
      if (!startRes.ok || !startJson.ok) {
        const msg = startJson.error || 'Failed to start SmartSpectra SDK session.';
        callbacks.onError(msg);
        return { started: false, reason: msg };
      }

      this.activeSession = true;
      this.subscribeToEvents(callbacks);

      if (videoElement && this.stream) {
        this.startFrameLoop(videoElement);
      }
      return { started: true, reason: null };
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unexpected error starting SmartSpectra session.';
      callbacks.onError(msg);
      return { started: false, reason: msg };
    }
  }

  private subscribeToEvents(callbacks: SmartSpectraCallbacks): void {
    this.eventSource?.close();
    const es = new EventSource('/api/presage/stream');
    this.eventSource = es;

    es.addEventListener('metrics', (ev) => {
      try {
        const payload = JSON.parse((ev as MessageEvent<string>).data) as SmartSpectraDecodedPayload;
        callbacks.onMetrics(payload);
      } catch {
        // Ignore malformed frame payload
      }
    });

    es.addEventListener('status', (ev) => {
      try {
        const status = JSON.parse(
          (ev as MessageEvent<string>).data
        ) as SmartSpectraProcessingStatus;
        callbacks.onStatus(status);
      } catch {
        // Ignore malformed status payload
      }
    });

    es.addEventListener('error', () => {
      callbacks.onDisconnected();
    });
  }

  private startFrameLoop(videoElement: HTMLVideoElement): void {
    this.stopFrameLoop();
    this.captureVideo = videoElement;
    if (!this.captureCanvas) {
      this.captureCanvas = document.createElement('canvas');
      this.captureCanvas.width = 320;
      this.captureCanvas.height = 240;
      this.captureCtx = this.captureCanvas.getContext('2d', { willReadFrequently: true });
    }

    // Stream low-res RGB frames strictly in-memory over loopback to the local Node SDK bridge
    this.frameIntervalId = window.setInterval(() => {
      if (
        !this.activeSession ||
        this.sendingFrame ||
        !this.captureVideo ||
        !this.captureCtx ||
        !this.captureCanvas
      ) {
        return;
      }
      if (this.captureVideo.readyState < 2) return;

      const width = this.captureCanvas.width;
      const height = this.captureCanvas.height;
      this.captureCtx.drawImage(this.captureVideo, 0, 0, width, height);
      const imgData = this.captureCtx.getImageData(0, 0, width, height);
      const rgba = imgData.data;
      const rgb = new Uint8Array(width * height * 3);
      for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
        rgb[j] = rgba[i];
        rgb[j + 1] = rgba[i + 1];
        rgb[j + 2] = rgba[i + 2];
      }

      this.sendingFrame = true;
      fetch('/api/presage/session/frame', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/octet-stream',
          'X-Frame-Width': String(width),
          'X-Frame-Height': String(height),
          'X-Frame-Timestamp-Us': String(Math.round(performance.now() * 1000)),
        },
        body: rgb,
      })
        .catch(() => {
          // Non-fatal single frame drop
        })
        .finally(() => {
          this.sendingFrame = false;
        });
    }, 66); // ~15 Hz
  }

  private stopFrameLoop(): void {
    if (this.frameIntervalId !== null) {
      window.clearInterval(this.frameIntervalId);
      this.frameIntervalId = null;
    }
    this.captureVideo = null;
    this.sendingFrame = false;
  }

  async stopAll(): Promise<void> {
    this.stopFrameLoop();
    this.eventSource?.close();
    this.eventSource = null;

    if (this.activeSession) {
      this.activeSession = false;
      try {
        await fetch('/api/presage/session/stop', { method: 'POST' });
      } catch {
        // Ignore teardown network error
      }
    }

    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
  }
}

export const smartSpectraClient = new SmartSpectraClient();
