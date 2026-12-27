import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Minimal structural typing for optional @smartspectra/node-sdk runtime module
interface OptionalSmartSpectraSdk {
  useCustomInput: () => void;
  start: () => Promise<void> | void;
  sendFrame: (
    rgbBuf: Buffer,
    width: number,
    height: number,
    stride: number,
    pixelFormat: unknown,
    timestampUs: number
  ) => void;
  on: (event: string, listener: (...args: unknown[]) => void) => void;
  destroy: () => Promise<void>;
}

interface OptionalSmartSpectraModule {
  SmartSpectraSDK: new (config: {
    apiKey: string;
    requestedMetrics: unknown[];
    enableTelemetry: boolean;
  }) => OptionalSmartSpectraSdk;
  PixelFormat: { kRGB: unknown };
  cardioMetrics: unknown[];
  breathingMetrics: unknown[];
  faceMetrics: unknown[];
  decodeMetrics: (payload: unknown) => Record<string, unknown>;
}

let cachedModule: OptionalSmartSpectraModule | null = null;
let moduleLoadAttempted = false;
let activeSdk: OptionalSmartSpectraSdk | null = null;
let activeTelemetry = false;
const sseClients = new Set<Response>();

async function loadSmartSpectraModule(): Promise<OptionalSmartSpectraModule | null> {
  if (moduleLoadAttempted) return cachedModule;
  moduleLoadAttempted = true;
  try {
    // Dynamic specifier keeps compilation clean when @smartspectra/node-sdk is not installed locally.
    const pkgName = '@smartspectra/node-sdk';
    const mod = (await import(pkgName)) as unknown as OptionalSmartSpectraModule;
    if (mod && typeof mod.SmartSpectraSDK === 'function') {
      cachedModule = mod;
    }
  } catch {
    cachedModule = null;
  }
  return cachedModule;
}

function broadcastSse(eventName: string, data: unknown): void {
  const serialized = `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(serialized);
    } catch {
      sseClients.delete(res);
    }
  }
}

async function stopActiveSession(): Promise<void> {
  if (!activeSdk) return;
  const sdk = activeSdk;
  activeSdk = null;
  try {
    await sdk.destroy();
  } catch {
    // Ignore native destroy errors on teardown
  }
}

async function createServer(): Promise<void> {
  const app = express();

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'bioquest-bridge' });
  });

  /**
   * Honest availability check for Presage SmartSpectra (@smartspectra/node-sdk).
   * Never reports available unless both the native package AND API key exist.
   */
  app.get('/api/presage/status', async (_req: Request, res: Response) => {
    const mod = await loadSmartSpectraModule();
    const apiKeyConfigured = Boolean(
      process.env.SMARTSPECTRA_API_KEY && process.env.SMARTSPECTRA_API_KEY.trim().length > 0
    );
    const sdkInstalled = mod !== null;
    const telemetryEnabled = process.env.SMARTSPECTRA_TELEMETRY === 'true';

    let reason = 'Ready for live SmartSpectra sensing via local Node.js bridge.';
    if (!sdkInstalled && !apiKeyConfigured) {
      reason =
        'Live SmartSpectra sensing requires @smartspectra/node-sdk and SMARTSPECTRA_API_KEY on your Node.js host. BioQuest is operating with honest unavailable states and keyboard/practice fallback controls.';
    } else if (!sdkInstalled) {
      reason =
        'SMARTSPECTRA_API_KEY is set, but @smartspectra/node-sdk is not installed on this host. Run `npm install @smartspectra/node-sdk` to enable live camera sensing.';
    } else if (!apiKeyConfigured) {
      reason =
        '@smartspectra/node-sdk is installed, but SMARTSPECTRA_API_KEY is missing from environment variables. Add it to .env to activate live sensing.';
    }

    res.json({
      available: sdkInstalled && apiKeyConfigured,
      sdkInstalled,
      apiKeyConfigured,
      telemetryEnabled,
      sessionActive: activeSdk !== null,
      reason,
      supportedBundles: ['cardioMetrics', 'breathingMetrics', 'faceMetrics'],
      platform: `${process.platform}-${process.arch}`,
    });
  });

  app.get('/api/presage/stream', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    sseClients.add(res);
    res.write(
      `event: status\ndata: ${JSON.stringify({
        code: activeSdk ? 'SESSION_ACTIVE' : 'IDLE',
        message: activeSdk
          ? 'Connected to active SmartSpectra session stream.'
          : 'Waiting for SmartSpectra session start.',
        quality: activeSdk ? 'fair' : 'unavailable',
        faceDetected: false,
        timestampMs: Date.now(),
      })}\n\n`
    );

    const keepAlive = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(res);
      }
    }, 15000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  app.post('/api/presage/session/start', async (req: Request, res: Response) => {
    const mod = await loadSmartSpectraModule();
    const apiKey = process.env.SMARTSPECTRA_API_KEY?.trim() || '';
    if (!mod || !apiKey) {
      res.status(503).json({
        ok: false,
        error:
          'SmartSpectra Node SDK bridge is not configured on this host (requires @smartspectra/node-sdk and SMARTSPECTRA_API_KEY).',
      });
      return;
    }

    await stopActiveSession();

    const envTelemetry = process.env.SMARTSPECTRA_TELEMETRY === 'true';
    const bodyTelemetry = Boolean(req.body?.enableTelemetry);
    activeTelemetry = envTelemetry && bodyTelemetry;

    try {
      const requestedMetrics: unknown[] = [
        ...(mod.cardioMetrics ?? []),
        ...(mod.breathingMetrics ?? []),
        ...(mod.faceMetrics ?? []),
      ];

      const sdk = new mod.SmartSpectraSDK({
        apiKey,
        requestedMetrics,
        enableTelemetry: activeTelemetry,
      });

      sdk.on('processingStatus', (status: unknown) => {
        const s = (status && typeof status === 'object' ? status : {}) as Record<string, unknown>;
        broadcastSse('status', {
          code: typeof s.code === 'string' ? s.code : 'PROCESSING',
          message:
            typeof s.message === 'string'
              ? s.message
              : 'Processing camera frames on-device via SmartSpectra SDK',
          quality: 'fair',
          faceDetected: !String(s.message || '').toLowerCase().includes('no face'),
          timestampMs: Date.now(),
        });
      });

      sdk.on('metrics', (payload: unknown) => {
        try {
          const decoded = mod.decodeMetrics(payload);
          broadcastSse('metrics', {
            ...decoded,
            timestampMs: Date.now(),
          });
        } catch {
          // Skip undecodable buffer
        }
      });

      sdk.useCustomInput();
      await sdk.start();
      activeSdk = sdk;

      res.json({ ok: true, telemetryEnabled: activeTelemetry });
    } catch (err) {
      await stopActiveSession();
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to initialize SmartSpectra SDK.',
      });
    }
  });

  app.post(
    '/api/presage/session/frame',
    express.raw({ type: 'application/octet-stream', limit: '4mb' }),
    async (req: Request, res: Response) => {
      if (!activeSdk || !cachedModule) {
        res.status(409).json({ ok: false, error: 'No active SmartSpectra session.' });
        return;
      }

      const width = Number(req.header('x-frame-width'));
      const height = Number(req.header('x-frame-height'));
      const timestampUs = Number(req.header('x-frame-timestamp-us')) || Date.now() * 1000;
      const buf = req.body;

      if (
        !Buffer.isBuffer(buf) ||
        !Number.isFinite(width) ||
        !Number.isFinite(height) ||
        width <= 0 ||
        height <= 0 ||
        width > 1920 ||
        height > 1080
      ) {
        res.status(400).json({ ok: false, error: 'Invalid frame buffer or dimensions.' });
        return;
      }

      try {
        activeSdk.sendFrame(buf, width, height, width * 3, cachedModule.PixelFormat.kRGB, timestampUs);
        res.status(204).end();
      } catch (err) {
        res.status(500).json({
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to submit frame to SmartSpectra.',
        });
      }
    }
  );

  app.post('/api/presage/session/stop', async (_req: Request, res: Response) => {
    await stopActiveSession();
    broadcastSse('status', {
      code: 'STOPPED',
      message: 'SmartSpectra session terminated.',
      quality: 'unavailable',
      faceDetected: false,
      timestampMs: Date.now(),
    });
    res.json({ ok: true });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run `npm run build` first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BioQuest server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Fatal server error:', err);
  process.exit(1);
});
