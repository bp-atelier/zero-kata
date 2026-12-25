import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  BestOfTarget,
  BoardConfig,
  CellMove,
  CellValue,
  PlayerConfig,
  PlayerId,
  RoundStatus,
  WinResult,
} from '../types/game';
import { checkWinner, createEmptyBoard, getOpponent } from '../engine/boardLogic';

export interface GameState {
  boardConfig: BoardConfig;
  players: Record<PlayerId, PlayerConfig>;
  bestOf: BestOfTarget;
  scores: Record<PlayerId, number>;
  board: CellValue[];
  currentPlayer: PlayerId;
  moveHistory: CellMove[];
  roundStatus: RoundStatus;
  winResult: WinResult | null;
  matchWinner: PlayerId | null;
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  screenShakeTrigger: number;

  // Actions
  placePiece: (index: number) => boolean;
  undoMove: () => void;
  resetRound: () => void;
  resetMatch: () => void;
  setBoardConfig: (partial: Partial<BoardConfig>) => void;
  setPlayerConfig: (id: PlayerId, partial: Partial<PlayerConfig>) => void;
  setBestOf: (target: BestOfTarget) => void;
  toggleBgm: () => void;
  toggleSfx: () => void;
  triggerScreenShake: () => void;
}

const DEFAULT_BOARD_CONFIG: BoardConfig = {
  gridSize: 3,
  winLength: 3,
  surface: 'matte-slate',
  backdrop: 'dark-minimal',
  divider: 'neon-bar',
};

const DEFAULT_PLAYERS: Record<PlayerId, PlayerConfig> = {
  1: {
    id: 1,
    name: 'Player 1',
    mesh: 'x',
    material: 'neon-glow',
    color: '#38bdf8', // sky-400
    effect: 'sparks',
    winEffect: 'gunfire-laser',
  },
  2: {
    id: 2,
    name: 'Player 2',
    mesh: 'o',
    material: 'neon-glow',
    color: '#f43f5e', // rose-500
    effect: 'electricity',
    winEffect: 'firewall',
    isBot: false,
    botDifficulty: 'medium',
  },
};

export function getWinsNeeded(bestOf: BestOfTarget): number {
  if (bestOf === 0) return Infinity;
  return Math.ceil(bestOf / 2);
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      boardConfig: DEFAULT_BOARD_CONFIG,
      players: DEFAULT_PLAYERS,
      bestOf: 3,
      scores: { 1: 0, 2: 0 },
      board: createEmptyBoard(DEFAULT_BOARD_CONFIG.gridSize),
      currentPlayer: 1,
      moveHistory: [],
      roundStatus: 'playing',
      winResult: null,
      matchWinner: null,
      bgmEnabled: true,
      sfxEnabled: true,
      screenShakeTrigger: 0,

      placePiece: (index: number) => {
        const state = get();
        if (state.roundStatus !== 'playing' || state.matchWinner !== null) {
          return false;
        }
        if (index < 0 || index >= state.board.length || state.board[index] !== null) {
          return false;
        }

        const player = state.currentPlayer;
        const nextBoard = [...state.board];
        nextBoard[index] = player;

        const move: CellMove = {
          index,
          player,
          placedAt: Date.now(),
        };
        const nextHistory = [...state.moveHistory, move];
        const result = checkWinner(
          nextBoard,
          state.boardConfig.gridSize,
          state.boardConfig.winLength,
        );

        const activeEffect = state.players[player].effect;
        const shouldShake =
          activeEffect === 'earthquake' ||
          activeEffect === 'lightning' ||
          (result !== null && result !== 'draw');

        if (result === 'draw') {
          set({
            board: nextBoard,
            moveHistory: nextHistory,
            roundStatus: 'draw',
            winResult: null,
            screenShakeTrigger: shouldShake
              ? state.screenShakeTrigger + 1
              : state.screenShakeTrigger,
          });
          return true;
        }

        if (result !== null) {
          const nextScores = {
            ...state.scores,
            [result.winner]: state.scores[result.winner] + 1,
          };
          const winsNeeded = getWinsNeeded(state.bestOf);
          const matchWinner =
            nextScores[result.winner] >= winsNeeded ? result.winner : null;

          set({
            board: nextBoard,
            moveHistory: nextHistory,
            scores: nextScores,
            roundStatus: 'won',
            winResult: result,
            matchWinner,
            screenShakeTrigger: state.screenShakeTrigger + 1,
          });
          return true;
        }

        set({
          board: nextBoard,
          moveHistory: nextHistory,
          currentPlayer: getOpponent(player),
          screenShakeTrigger: shouldShake
            ? state.screenShakeTrigger + 1
            : state.screenShakeTrigger,
        });
        return true;
      },

      undoMove: () => {
        const state = get();
        if (state.moveHistory.length === 0) return;
        // Prevent undoing a completed round to avoid score desync
        if (state.roundStatus !== 'playing') return;

        const lastMove = state.moveHistory[state.moveHistory.length - 1];
        const nextBoard = [...state.board];
        nextBoard[lastMove.index] = null;

        set({
          board: nextBoard,
          moveHistory: state.moveHistory.slice(0, -1),
          currentPlayer: lastMove.player,
        });
      },

      resetRound: () => {
        const { boardConfig } = get();
        set({
          board: createEmptyBoard(boardConfig.gridSize),
          currentPlayer: 1,
          moveHistory: [],
          roundStatus: 'playing',
          winResult: null,
        });
      },

      resetMatch: () => {
        const { boardConfig } = get();
        set({
          board: createEmptyBoard(boardConfig.gridSize),
          currentPlayer: 1,
          moveHistory: [],
          scores: { 1: 0, 2: 0 },
          roundStatus: 'playing',
          winResult: null,
          matchWinner: null,
        });
      },

      setBoardConfig: (partial) => {
        const state = get();
        const nextConfig: BoardConfig = { ...state.boardConfig, ...partial };
        const gridChanged =
          partial.gridSize !== undefined &&
          partial.gridSize !== state.boardConfig.gridSize;

        if (partial.gridSize !== undefined) {
          if (partial.gridSize === 3) nextConfig.winLength = 3;
          else if (partial.gridSize === 4) nextConfig.winLength = 4;
          else if (partial.gridSize === 5 && nextConfig.winLength < 4) {
            nextConfig.winLength = 5;
          }
        }

        const winLengthChanged =
          partial.winLength !== undefined &&
          partial.winLength !== state.boardConfig.winLength;

        set({
          boardConfig: nextConfig,
          ...(gridChanged || winLengthChanged
            ? {
                board: createEmptyBoard(nextConfig.gridSize),
                currentPlayer: 1,
                moveHistory: [],
                roundStatus: 'playing' as RoundStatus,
                winResult: null,
              }
            : {}),
        });
      },

      setPlayerConfig: (id, partial) => {
        const state = get();
        const sanitized = { ...partial };
        if (typeof sanitized.name === 'string') {
          sanitized.name = sanitized.name.slice(0, 8);
        }
        set({
          players: {
            ...state.players,
            [id]: {
              ...state.players[id],
              ...sanitized,
              id,
            },
          },
        });
      },

      setBestOf: (target) => {
        const state = get();
        const winsNeeded = getWinsNeeded(target);
        let matchWinner: PlayerId | null = null;
        if (state.scores[1] >= winsNeeded) matchWinner = 1;
        else if (state.scores[2] >= winsNeeded) matchWinner = 2;

        set({ bestOf: target, matchWinner });
      },

      toggleBgm: () => set((s) => ({ bgmEnabled: !s.bgmEnabled })),
      toggleSfx: () => set((s) => ({ sfxEnabled: !s.sfxEnabled })),
      triggerScreenShake: () =>
        set((s) => ({ screenShakeTrigger: s.screenShakeTrigger + 1 })),
    }),
    {
      name: 'zero-kata-storage',
      partialize: (state) => ({
        boardConfig: state.boardConfig,
        players: state.players,
        bestOf: state.bestOf,
        scores: state.scores,
        bgmEnabled: state.bgmEnabled,
        sfxEnabled: state.sfxEnabled,
      }),
    },
  ),
);
