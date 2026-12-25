import type { PieceEffectId, WinEffectId } from '../types/game';

export interface PieceEffectDefinition {
  id: PieceEffectId;
  label: string;
  description: string;
}

export interface WinEffectDefinition {
  id: WinEffectId;
  label: string;
  description: string;
}

export const PIECE_EFFECTS: Record<PieceEffectId, PieceEffectDefinition> = {
  none: { id: 'none', label: 'None', description: 'Clean drop' },
  sparks: { id: 'sparks', label: 'Sparks', description: 'Ember burst & glints' },
  electricity: { id: 'electricity', label: 'Electric', description: 'Flickering static arcs' },
  'volcanic-lava': { id: 'volcanic-lava', label: 'Lava', description: 'Pulsing magma pool' },
  earthquake: { id: 'earthquake', label: 'Quake', description: 'Shockwave & shake' },
  lightning: { id: 'lightning', label: 'Lightning', description: 'Sky bolt flash' },
  rain: { id: 'rain', label: 'Rain', description: 'Falling cell droplets' },
};

export const PIECE_EFFECT_LIST: PieceEffectDefinition[] = Object.values(PIECE_EFFECTS);

export const WIN_EFFECTS: Record<WinEffectId, WinEffectDefinition> = {
  firewall: { id: 'firewall', label: 'Firewall', description: 'Sweeping flame wall' },
  'ice-wall': { id: 'ice-wall', label: 'Ice Wall', description: 'Rising crystal prisms' },
  'earth-splitter': { id: 'earth-splitter', label: 'Earth Split', description: 'Glowing ground fissure' },
  'gunfire-laser': { id: 'gunfire-laser', label: 'Laser Beam', description: 'Rapid tracer slice' },
  tornado: { id: 'tornado', label: 'Tornado', description: 'Swirling funnel vortex' },
};

export const WIN_EFFECT_LIST: WinEffectDefinition[] = Object.values(WIN_EFFECTS);
