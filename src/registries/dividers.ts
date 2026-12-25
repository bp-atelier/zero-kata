import type { DividerId } from '../types/game';

export interface DividerDefinition {
  id: DividerId;
  label: string;
  swatch: string;
  description: string;
}

export const DIVIDERS: Record<DividerId, DividerDefinition> = {
  'minimal-line': {
    id: 'minimal-line',
    label: 'Minimal Line',
    swatch: '#94a3b8',
    description: 'Crisp recessed bars',
  },
  'neon-bar': {
    id: 'neon-bar',
    label: 'Neon Bar',
    swatch: '#38bdf8',
    description: 'Glowing electric rails',
  },
  'road-divider': {
    id: 'road-divider',
    label: 'Road Divider',
    swatch: '#facc15',
    description: 'Scrolling dashed asphalt',
  },
  'police-tape': {
    id: 'police-tape',
    label: 'Police Tape',
    swatch: 'repeating-linear-gradient(45deg, #facc15 0 6px, #09090b 6px 12px)',
    description: 'Caution hazard ribbons',
  },
  'temple-ropes': {
    id: 'temple-ropes',
    label: 'Temple Ropes',
    swatch: '#b45309',
    description: 'Braided golden cord',
  },
  'marching-ants': {
    id: 'marching-ants',
    label: 'Marching Ants',
    swatch: '#e2e8f0',
    description: 'Animated crawling ants',
  },
};

export const DIVIDER_LIST: DividerDefinition[] = Object.values(DIVIDERS);
