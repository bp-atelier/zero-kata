import type { CellValue, GridSize, PlayerId, WinLength, WinResult } from '../types/game';

/**
 * Generates all contiguous winning lines of length `winLength` on a `gridSize x gridSize` board.
 */
export function getWinningLines(gridSize: GridSize, winLength: WinLength): number[][] {
  const lines: number[][] = [];
  const k = Math.min(winLength, gridSize);

  const directions: Array<[number, number]> = [
    [0, 1],  // horizontal
    [1, 0],  // vertical
    [1, 1],  // diagonal down-right
    [1, -1], // diagonal down-left
  ];

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      for (const [dr, dc] of directions) {
        const endR = r + dr * (k - 1);
        const endC = c + dc * (k - 1);
        if (endR < 0 || endR >= gridSize || endC < 0 || endC >= gridSize) {
          continue;
        }
        const line: number[] = [];
        for (let i = 0; i < k; i++) {
          line.push((r + dr * i) * gridSize + (c + dc * i));
        }
        lines.push(line);
      }
    }
  }

  return lines;
}

const lineCache = new Map<string, number[][]>();

export function getCachedWinningLines(gridSize: GridSize, winLength: WinLength): number[][] {
  const key = `${gridSize}x${winLength}`;
  let lines = lineCache.get(key);
  if (!lines) {
    lines = getWinningLines(gridSize, winLength);
    lineCache.set(key, lines);
  }
  return lines;
}

/**
 * Evaluates the current board state.
 * Returns `{ winner, line }` if a player won, `'draw'` if the board is full with no winner,
 * or `null` if the game is still in progress.
 */
export function checkWinner(
  board: CellValue[],
  gridSize: GridSize,
  winLength: WinLength,
): WinResult | 'draw' | null {
  const lines = getCachedWinningLines(gridSize, winLength);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const first = board[line[0]];
    if (!first) continue;

    let allMatch = true;
    for (let j = 1; j < line.length; j++) {
      if (board[line[j]] !== first) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) {
      return { winner: first as PlayerId, line };
    }
  }

  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) return null;
  }

  return 'draw';
}

export function getEmptyCells(board: CellValue[]): number[] {
  const empty: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) empty.push(i);
  }
  return empty;
}

export function getOpponent(player: PlayerId): PlayerId {
  return player === 1 ? 2 : 1;
}

export function createEmptyBoard(gridSize: GridSize): CellValue[] {
  return Array<CellValue>(gridSize * gridSize).fill(null);
}
