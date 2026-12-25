export type GridSize = 3 | 4 | 5;
export type WinLength = 3 | 4 | 5;
export type BestOfTarget = 1 | 3 | 5 | 7 | 0; // 0 = Endless (∞)
export type PlayerId = 1 | 2;
export type Difficulty = 'easy' | 'medium' | 'hard';

export type SurfaceId =
  | 'matte-slate'
  | 'wood'
  | 'frosted-glass'
  | 'water'
  | 'drought-land'
  | 'floating-sky'
  | 'moss-leaf';

export type BackdropId =
  | 'dark-minimal'
  | 'golden-glow'
  | 'tron-grid'
  | 'mist-cloud'
  | 'breathing-rainbow'
  | 'dance-floor'
  | 'gothic-purple';

export type DividerId =
  | 'minimal-line'
  | 'neon-bar'
  | 'road-divider'
  | 'police-tape'
  | 'temple-ropes'
  | 'marching-ants';

export type PieceMeshId =
  | 'x'
  | 'o'
  | 'checker'
  | 'chess-pawn'
  | 'chess-rook'
  | 'chess-crown'
  | 'emoji-star'
  | 'emoji-fire'
  | 'emoji-skull'
  | 'emoji-heart';

export type PieceMaterialId =
  | 'solid-matte'
  | 'neon-glow'
  | 'molten-flame'
  | 'mossy-stone'
  | 'disco-metallic';

export type PieceEffectId =
  | 'none'
  | 'sparks'
  | 'electricity'
  | 'volcanic-lava'
  | 'earthquake'
  | 'lightning'
  | 'rain';

export type WinEffectId =
  | 'firewall'
  | 'ice-wall'
  | 'earth-splitter'
  | 'gunfire-laser'
  | 'tornado';

export interface PlayerConfig {
  id: PlayerId;
  name: string;               // max 8 chars, default "Player 1" / "Player 2"
  mesh: PieceMeshId;
  material: PieceMaterialId;
  color: string;              // hex string
  effect: PieceEffectId;
  winEffect: WinEffectId;
  isBot?: boolean;            // only used on Player 2
  botDifficulty?: Difficulty;
}

export interface BoardConfig {
  gridSize: GridSize;
  winLength: WinLength;       // 3 for 3x3, 4 for 4x4, 4 or 5 for 5x5
  surface: SurfaceId;
  backdrop: BackdropId;
  divider: DividerId;
}

export interface CellMove {
  index: number;
  player: PlayerId;
  placedAt: number;
}

export interface WinResult {
  winner: PlayerId;
  line: number[];             // ordered cell indices from start to end
}

export type RoundStatus = 'playing' | 'won' | 'draw';
export type CellValue = PlayerId | null;
