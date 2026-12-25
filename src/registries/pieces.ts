import type { PieceMaterialId, PieceMeshId } from '../types/game';

export interface PieceMeshDefinition {
  id: PieceMeshId;
  label: string;
  glyph: string;
}

export interface PieceMaterialDefinition {
  id: PieceMaterialId;
  label: string;
  description: string;
}

export const PIECE_MESHES: Record<PieceMeshId, PieceMeshDefinition> = {
  x: { id: 'x', label: 'X', glyph: '✕' },
  o: { id: 'o', label: 'O', glyph: '◯' },
  checker: { id: 'checker', label: 'Checker', glyph: '◉' },
  'chess-pawn': { id: 'chess-pawn', label: 'Pawn', glyph: '♟' },
  'chess-rook': { id: 'chess-rook', label: 'Rook', glyph: '♜' },
  'chess-crown': { id: 'chess-crown', label: 'Crown', glyph: '♛' },
  'emoji-star': { id: 'emoji-star', label: 'Star', glyph: '★' },
  'emoji-fire': { id: 'emoji-fire', label: 'Flame', glyph: '🔥' },
  'emoji-skull': { id: 'emoji-skull', label: 'Skull', glyph: '☠' },
  'emoji-heart': { id: 'emoji-heart', label: 'Heart', glyph: '♥' },
};

export const PIECE_MESH_LIST: PieceMeshDefinition[] = Object.values(PIECE_MESHES);

export const PIECE_MATERIALS: Record<PieceMaterialId, PieceMaterialDefinition> = {
  'solid-matte': { id: 'solid-matte', label: 'Solid Matte', description: 'Crisp painted finish' },
  'neon-glow': { id: 'neon-glow', label: 'Neon Glow', description: 'Emissive halo sheen' },
  'molten-flame': { id: 'molten-flame', label: 'Molten Flame', description: 'Animated magma veins' },
  'mossy-stone': { id: 'mossy-stone', label: 'Mossy Stone', description: 'Earthy carved rock' },
  'disco-metallic': { id: 'disco-metallic', label: 'Disco Metal', description: 'Chrome hue shimmer' },
};

export const PIECE_MATERIAL_LIST: PieceMaterialDefinition[] = Object.values(PIECE_MATERIALS);

export const COLOR_PRESETS: string[] = [
  '#38bdf8', // sky
  '#f43f5e', // rose
  '#a855f7', // purple
  '#22c55e', // green
  '#f59e0b', // amber
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#f8fafc', // white
];
