import type { GridSize } from '../types/game';

/**
 * Shared layout math so BoardBase, BoardDividers, BoardCells, Piece3D,
 * PieceEffects, and WinFinisher always stay 100% aligned across 3x3, 4x4, 5x5.
 */
export function getBoardMetrics(gridSize: GridSize) {
  const cellSize = gridSize === 3 ? 1.45 : gridSize === 4 ? 1.25 : 1.08;
  const boardSpan = cellSize * gridSize;
  const padding = 0.28;
  const totalSize = boardSpan + padding * 2;
  const boardThickness = 0.34;
  const surfaceY = 0;

  return {
    cellSize,
    boardSpan,
    padding,
    totalSize,
    boardThickness,
    surfaceY,
  };
}

export function getCellWorldPosition(
  index: number,
  gridSize: GridSize,
): [number, number, number] {
  const { cellSize, boardSpan, surfaceY } = getBoardMetrics(gridSize);
  const row = Math.floor(index / gridSize);
  const col = index % gridSize;
  const start = -boardSpan / 2 + cellSize / 2;
  const x = start + col * cellSize;
  const z = start + row * cellSize;
  return [x, surfaceY, z];
}

export function getCameraDistance(gridSize: GridSize): number {
  if (gridSize === 3) return 7.4;
  if (gridSize === 4) return 8.6;
  return 9.6;
}
