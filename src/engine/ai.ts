import type { CellValue, Difficulty, GridSize, PlayerId, WinLength } from '../types/game';
import { checkWinner, getCachedWinningLines, getEmptyCells, getOpponent } from './boardLogic';

const WIN_SCORE = 100000;
const TIME_BUDGET_MS = 120; // keep well under 150ms for 4x4 and 5x5

function findImmediateWin(
  board: CellValue[],
  player: PlayerId,
  gridSize: GridSize,
  winLength: WinLength,
): number | null {
  const empty = getEmptyCells(board);
  for (const idx of empty) {
    board[idx] = player;
    const res = checkWinner(board, gridSize, winLength);
    board[idx] = null;
    if (res && res !== 'draw' && res.winner === player) {
      return idx;
    }
  }
  return null;
}

function getPreferredPositionScore(idx: number, gridSize: GridSize): number {
  const r = Math.floor(idx / gridSize);
  const c = idx % gridSize;
  const center = (gridSize - 1) / 2;
  const dist = Math.abs(r - center) + Math.abs(c - center);
  const isCorner =
    (r === 0 || r === gridSize - 1) && (c === 0 || c === gridSize - 1);
  return (isCorner ? 2 : 0) + (gridSize - dist);
}

function evaluateBoard(
  board: CellValue[],
  aiPlayer: PlayerId,
  gridSize: GridSize,
  winLength: WinLength,
): number {
  const opponent = getOpponent(aiPlayer);
  const lines = getCachedWinningLines(gridSize, winLength);
  let score = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let aiCount = 0;
    let oppCount = 0;

    for (let j = 0; j < line.length; j++) {
      const cell = board[line[j]];
      if (cell === aiPlayer) aiCount++;
      else if (cell === opponent) oppCount++;
    }

    if (aiCount > 0 && oppCount > 0) continue; // blocked line
    if (aiCount > 0) {
      score += Math.pow(10, aiCount);
    } else if (oppCount > 0) {
      score -= Math.pow(10, oppCount) * 1.1; // slightly prioritize blocking
    }
  }

  return score;
}

function minimax(
  board: CellValue[],
  depth: number,
  maxDepth: number,
  isMaximizing: boolean,
  alpha: number,
  beta: number,
  aiPlayer: PlayerId,
  gridSize: GridSize,
  winLength: WinLength,
  deadline: number,
): number {
  const res = checkWinner(board, gridSize, winLength);
  if (res !== null) {
    if (res === 'draw') return 0;
    return res.winner === aiPlayer ? WIN_SCORE - depth : -WIN_SCORE + depth;
  }

  if (depth >= maxDepth || Date.now() >= deadline) {
    return evaluateBoard(board, aiPlayer, gridSize, winLength);
  }

  const currentPlayer = isMaximizing ? aiPlayer : getOpponent(aiPlayer);
  const empty = getEmptyCells(board);

  // Move ordering: center/corners first for better alpha-beta pruning
  empty.sort(
    (a, b) =>
      getPreferredPositionScore(b, gridSize) -
      getPreferredPositionScore(a, gridSize),
  );

  if (isMaximizing) {
    let best = -Infinity;
    for (const idx of empty) {
      board[idx] = currentPlayer;
      const val = minimax(
        board,
        depth + 1,
        maxDepth,
        false,
        alpha,
        beta,
        aiPlayer,
        gridSize,
        winLength,
        deadline,
      );
      board[idx] = null;
      if (val > best) best = val;
      if (val > alpha) alpha = val;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const idx of empty) {
      board[idx] = currentPlayer;
      const val = minimax(
        board,
        depth + 1,
        maxDepth,
        true,
        alpha,
        beta,
        aiPlayer,
        gridSize,
        winLength,
        deadline,
      );
      board[idx] = null;
      if (val < best) best = val;
      if (val < beta) beta = val;
      if (beta <= alpha) break;
    }
    return best;
  }
}

export function getBestMove(
  boardInput: CellValue[],
  aiPlayer: PlayerId,
  difficulty: Difficulty,
  gridSize: GridSize,
  winLength: WinLength,
): number {
  const board = [...boardInput];
  const empty = getEmptyCells(board);
  if (empty.length === 0) return -1;
  if (empty.length === 1) return empty[0];

  // Easy: random empty cell
  if (difficulty === 'easy') {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  const opponent = getOpponent(aiPlayer);

  // Immediate win check (used by both medium and hard)
  const winningMove = findImmediateWin(board, aiPlayer, gridSize, winLength);
  if (winningMove !== null) return winningMove;

  // Immediate block check (used by both medium and hard)
  const blockingMove = findImmediateWin(board, opponent, gridSize, winLength);
  if (blockingMove !== null) return blockingMove;

  // Medium: prefer center/corners with slight randomness
  if (difficulty === 'medium') {
    empty.sort(
      (a, b) =>
        getPreferredPositionScore(b, gridSize) -
        getPreferredPositionScore(a, gridSize),
    );
    const topSlice = Math.min(3, empty.length);
    return empty[Math.floor(Math.random() * topSlice)];
  }

  // Hard: exact minimax on 3x3; depth-limited alpha-beta heuristic on 4x4 & 5x5
  const maxDepth = gridSize === 3 ? 9 : gridSize === 4 ? 4 : 3;
  const deadline =
    gridSize === 3 ? Number.POSITIVE_INFINITY : Date.now() + TIME_BUDGET_MS;

  // Fast opening on empty 4x4 or 5x5 board
  if (empty.length === gridSize * gridSize) {
    const centerIdx = Math.floor(gridSize / 2) * gridSize + Math.floor(gridSize / 2);
    return centerIdx;
  }

  empty.sort(
    (a, b) =>
      getPreferredPositionScore(b, gridSize) -
      getPreferredPositionScore(a, gridSize),
  );

  let bestMove = empty[0];
  let bestScore = -Infinity;

  for (const idx of empty) {
    board[idx] = aiPlayer;
    const score = minimax(
      board,
      1,
      maxDepth,
      false,
      -Infinity,
      Infinity,
      aiPlayer,
      gridSize,
      winLength,
      deadline,
    );
    board[idx] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMove = idx;
    }
    if (Date.now() >= deadline) break;
  }

  return bestMove;
}
