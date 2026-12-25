import type { BackdropId } from '../types/game';

export interface BackdropDefinition {
  id: BackdropId;
  label: string;
  swatch: string;
  bgColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambientIntensity: number;
  ambientColor: string;
  keyLightColor: string;
  keyLightIntensity: number;
  rimLightColor: string;
  rimLightIntensity: number;
}

export const BACKDROPS: Record<BackdropId, BackdropDefinition> = {
  'dark-minimal': {
    id: 'dark-minimal',
    label: 'Dark Minimal',
    swatch: 'linear-gradient(135deg, #09090b, #1e293b)',
    bgColor: '#09090b',
    fogColor: '#09090b',
    fogNear: 12,
    fogFar: 28,
    ambientIntensity: 0.55,
    ambientColor: '#cbd5e1',
    keyLightColor: '#f8fafc',
    keyLightIntensity: 1.5,
    rimLightColor: '#38bdf8',
    rimLightIntensity: 0.7,
  },
  'golden-glow': {
    id: 'golden-glow',
    label: 'Golden Glow',
    swatch: 'linear-gradient(135deg, #451a03, #f59e0b)',
    bgColor: '#1c1208',
    fogColor: '#271708',
    fogNear: 11,
    fogFar: 26,
    ambientIntensity: 0.65,
    ambientColor: '#fde68a',
    keyLightColor: '#fbbf24',
    keyLightIntensity: 1.8,
    rimLightColor: '#f97316',
    rimLightIntensity: 0.9,
  },
  'tron-grid': {
    id: 'tron-grid',
    label: 'Tron Grid',
    swatch: 'linear-gradient(135deg, #020617, #06b6d4)',
    bgColor: '#020617',
    fogColor: '#020617',
    fogNear: 10,
    fogFar: 26,
    ambientIntensity: 0.45,
    ambientColor: '#67e8f9',
    keyLightColor: '#cffafe',
    keyLightIntensity: 1.3,
    rimLightColor: '#22d3ee',
    rimLightIntensity: 1.1,
  },
  'mist-cloud': {
    id: 'mist-cloud',
    label: 'Mist Cloud',
    swatch: 'linear-gradient(135deg, #334155, #cbd5e1)',
    bgColor: '#1e293b',
    fogColor: '#334155',
    fogNear: 8,
    fogFar: 22,
    ambientIntensity: 0.8,
    ambientColor: '#e2e8f0',
    keyLightColor: '#f1f5f9',
    keyLightIntensity: 1.35,
    rimLightColor: '#94a3b8',
    rimLightIntensity: 0.65,
  },
  'breathing-rainbow': {
    id: 'breathing-rainbow',
    label: 'Rainbow Cycle',
    swatch: 'linear-gradient(135deg, #ef4444, #22c55e, #3b82f6)',
    bgColor: '#0f172a',
    fogColor: '#111827',
    fogNear: 12,
    fogFar: 30,
    ambientIntensity: 0.6,
    ambientColor: '#f8fafc',
    keyLightColor: '#ffffff',
    keyLightIntensity: 1.4,
    rimLightColor: '#a855f7',
    rimLightIntensity: 0.85,
  },
  'dance-floor': {
    id: 'dance-floor',
    label: 'Dance Floor',
    swatch: 'linear-gradient(135deg, #be185d, #4f46e5)',
    bgColor: '#090414',
    fogColor: '#0f0620',
    fogNear: 11,
    fogFar: 26,
    ambientIntensity: 0.45,
    ambientColor: '#f0abfc',
    keyLightColor: '#ffffff',
    keyLightIntensity: 1.0,
    rimLightColor: '#ec4899',
    rimLightIntensity: 1.0,
  },
  'gothic-purple': {
    id: 'gothic-purple',
    label: 'Gothic Purple',
    swatch: 'linear-gradient(135deg, #0f0720, #6b21a8)',
    bgColor: '#0d051a',
    fogColor: '#1a0a2e',
    fogNear: 9,
    fogFar: 24,
    ambientIntensity: 0.48,
    ambientColor: '#d8b4fe',
    keyLightColor: '#e9d5ff',
    keyLightIntensity: 1.35,
    rimLightColor: '#a855f7',
    rimLightIntensity: 1.1,
  },
};

export const BACKDROP_LIST: BackdropDefinition[] = Object.values(BACKDROPS);
