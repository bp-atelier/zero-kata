import type { SurfaceId } from '../types/game';

export interface SurfaceDefinition {
  id: SurfaceId;
  label: string;
  swatch: string;
  description: string;
  baseColor: string;
  rimColor: string;
  roughness: number;
  metalness: number;
}

export const SURFACES: Record<SurfaceId, SurfaceDefinition> = {
  'matte-slate': {
    id: 'matte-slate',
    label: 'Matte Slate',
    swatch: '#1e293b',
    description: 'Clean stone slate slab',
    baseColor: '#1e293b',
    rimColor: '#0f172a',
    roughness: 0.85,
    metalness: 0.08,
  },
  wood: {
    id: 'wood',
    label: 'Walnut Wood',
    swatch: '#7c4a26',
    description: 'Warm grained timber',
    baseColor: '#854d27',
    rimColor: '#4a2810',
    roughness: 0.72,
    metalness: 0.04,
  },
  'frosted-glass': {
    id: 'frosted-glass',
    label: 'Frosted Glass',
    swatch: '#94a3b8',
    description: 'Translucent iced panel',
    baseColor: '#cbd5e1',
    rimColor: '#64748b',
    roughness: 0.25,
    metalness: 0.1,
  },
  water: {
    id: 'water',
    label: 'Ripple Water',
    swatch: '#0284c7',
    description: 'Animated ocean ripples',
    baseColor: '#0369a1',
    rimColor: '#0c4a6e',
    roughness: 0.12,
    metalness: 0.22,
  },
  'drought-land': {
    id: 'drought-land',
    label: 'Drought Land',
    swatch: '#a16207',
    description: 'Sun-cracked desert clay',
    baseColor: '#b47b3d',
    rimColor: '#5c3c1b',
    roughness: 0.96,
    metalness: 0.02,
  },
  'floating-sky': {
    id: 'floating-sky',
    label: 'Floating Sky',
    swatch: '#bae6fd',
    description: 'Cloud-rimmed bobbing slab',
    baseColor: '#e0f2fe',
    rimColor: '#7dd3fc',
    roughness: 0.45,
    metalness: 0.05,
  },
  'moss-leaf': {
    id: 'moss-leaf',
    label: 'Moss & Leaf',
    swatch: '#3f6212',
    description: 'Forest moss with foliage',
    baseColor: '#3f6212',
    rimColor: '#1a2e05',
    roughness: 0.92,
    metalness: 0.02,
  },
};

export const SURFACE_LIST: SurfaceDefinition[] = Object.values(SURFACES);
