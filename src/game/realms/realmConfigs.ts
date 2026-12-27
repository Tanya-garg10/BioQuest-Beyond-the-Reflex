import type { RealmId } from '../../integrations/presage/signalTypes';

export interface RealmVisualTheme {
  bgHex: number;
  fogHex: number;
  fogDensity: number;
  keyLightHex: number;
  keyLightIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  groundBaseHex: string;
  groundLineHex: string;
  groundAccentHex: string;
  stoneBaseHex: string;
  stoneVeinHex: string;
  accentHex: number;
  secondaryHex: number;
  crystalHex: number;
  particleHex: number;
  portalPos: [number, number, number];
  spawnPos: [number, number, number];
  crystalPositions: [number, number, number][];
}

export const REALM_THEMES: Record<RealmId, RealmVisualTheme> = {
  'crystal-forest': {
    bgHex: 0x050a18,
    fogHex: 0x07132b,
    fogDensity: 0.016,
    keyLightHex: 0xcffafe,
    keyLightIntensity: 2.2,
    hemiSkyHex: 0x42e8ff,
    hemiGroundHex: 0x080910,
    hemiIntensity: 0.95,
    groundBaseHex: '#070b18',
    groundLineHex: '#133252',
    groundAccentHex: '#42E8FF',
    stoneBaseHex: '#10182b',
    stoneVeinHex: '#42E8FF',
    accentHex: 0x42e8ff,
    secondaryHex: 0x526dff,
    crystalHex: 0x42e8ff,
    particleHex: 0x7ff0ff,
    portalPos: [0, 0, -22],
    spawnPos: [0, 0, 12],
    crystalPositions: [
      [-9, 0, 4],
      [9, 0, 3],
      [-7.5, 0, -9],
      [7.5, 0, -10],
    ],
  },
  'sky-kingdom': {
    bgHex: 0x1a1033,
    fogHex: 0x241447,
    fogDensity: 0.011,
    keyLightHex: 0xfcd34d, // Golden twilight sunlight
    keyLightIntensity: 2.8,
    hemiSkyHex: 0x9270ff, // Purple cloud sky bounce
    hemiGroundHex: 0x101322,
    hemiIntensity: 1.15,
    groundBaseHex: '#130e26',
    groundLineHex: '#3c2b6e',
    groundAccentHex: '#42E8FF',
    stoneBaseHex: '#1a1533',
    stoneVeinHex: '#FCD34D',
    accentHex: 0x42e8ff,
    secondaryHex: 0xfbbf24,
    crystalHex: 0x7dd3fc,
    particleHex: 0xfde68a,
    portalPos: [0, 0, -24],
    spawnPos: [0, 0, 13],
    crystalPositions: [
      [-10, 0.3, 4],
      [10, 0.6, 2],
      [-8, 0.8, -11],
      [8, 1.0, -12],
    ],
  },
  'shadow-vault': {
    bgHex: 0x080910,
    fogHex: 0x110b24,
    fogDensity: 0.019,
    keyLightHex: 0xd8b4fe,
    keyLightIntensity: 1.95,
    hemiSkyHex: 0x9270ff,
    hemiGroundHex: 0x080910,
    hemiIntensity: 0.88,
    groundBaseHex: '#0a0814',
    groundLineHex: '#35225f',
    groundAccentHex: '#9270FF',
    stoneBaseHex: '#130e26',
    stoneVeinHex: '#9270FF',
    accentHex: 0x9270ff,
    secondaryHex: 0x526dff,
    crystalHex: 0xb79eff,
    particleHex: 0xd8b4fe,
    portalPos: [0, 0, -23],
    spawnPos: [0, 0, 13],
    crystalPositions: [
      [-8.5, 0, 5],
      [8.5, 0, 4],
      [-8.5, 0, -9],
      [8.5, 0, -10],
    ],
  },
  'unknown-realm': {
    bgHex: 0x060711,
    fogHex: 0x0c0f24,
    fogDensity: 0.013,
    keyLightHex: 0xe0f2fe,
    keyLightIntensity: 2.1,
    hemiSkyHex: 0x526dff,
    hemiGroundHex: 0x080910,
    hemiIntensity: 0.95,
    groundBaseHex: '#080b18',
    groundLineHex: '#25356b',
    groundAccentHex: '#42E8FF',
    stoneBaseHex: '#101322',
    stoneVeinHex: '#9270FF',
    accentHex: 0x42e8ff,
    secondaryHex: 0x9270ff,
    crystalHex: 0x42e8ff,
    particleHex: 0x9270ff,
    portalPos: [0, 0, -24],
    spawnPos: [0, 0, 13],
    crystalPositions: [
      [-10.5, 0, 2],
      [10.5, 0, 2],
      [-7.5, 0, -11],
      [7.5, 0, -11],
    ],
  },
};
