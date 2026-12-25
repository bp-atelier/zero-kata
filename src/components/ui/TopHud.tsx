import { Bot } from 'lucide-react';
import type { BestOfTarget, PlayerConfig, PlayerId } from '../../types/game';
import { soundManager } from '../../audio/soundManager';

interface TopHudProps {
  players: Record<PlayerId, PlayerConfig>;
  scores: Record<PlayerId, number>;
  currentPlayer: PlayerId;
  bestOf: BestOfTarget;
  roundPlaying: boolean;
  onSelectPlayer: (id: PlayerId) => void;
  onCycleBestOf: () => void;
}

export function TopHud({
  players,
  scores,
  currentPlayer,
  bestOf,
  roundPlaying,
  onSelectPlayer,
  onCycleBestOf,
}: TopHudProps) {
  const p1 = players[1];
  const p2 = players[2];
  const p1Active = roundPlaying && currentPlayer === 1;
  const p2Active = roundPlaying && currentPlayer === 2;

  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex items-start justify-center px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-2 rounded-2xl border border-white/10 bg-zinc-950/65 p-1.5 shadow-xl backdrop-blur-md">
        {/* Player 1 Chip */}
        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            onSelectPlayer(1);
          }}
          className={`flex min-w-0 flex-1 items-center gap-2 rounded-xl px-2.5 py-2 text-left transition ${
            p1Active
              ? 'bg-white/10 ring-2 ring-white/50'
              : 'hover:bg-white/5'
          }`}
          style={
            p1Active ? { boxShadow: `0 0 16px -4px ${p1.color}` } : undefined
          }
        >
          <span
            className="h-3 w-3 shrink-0 rounded-full ring-2 ring-white/30"
            style={{ backgroundColor: p1.color }}
          />
          <span className="truncate text-xs font-semibold text-zinc-100 sm:text-sm">
            {p1.name || 'P1'}
          </span>
        </button>

        {/* Scoreboard + Best-Of Stepper */}
        <div className="flex shrink-0 items-center gap-1.5 rounded-xl bg-white/5 px-2.5 py-1.5">
          <span className="w-4 text-center text-sm font-bold tabular-nums text-white sm:text-base">
            {scores[1]}
          </span>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onCycleBestOf();
            }}
            title="Cycle Best-Of target"
            className="rounded-lg border border-white/10 bg-zinc-900/80 px-2 py-0.5 text-[11px] font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
          >
            {bestOf === 0 ? 'Bo∞' : `Bo${bestOf}`}
          </button>
          <span className="w-4 text-center text-sm font-bold tabular-nums text-white sm:text-base">
            {scores[2]}
          </span>
        </div>

        {/* Player 2 Chip */}
        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            onSelectPlayer(2);
          }}
          className={`flex min-w-0 flex-1 items-center justify-end gap-1.5 rounded-xl px-2.5 py-2 text-right transition ${
            p2Active
              ? 'bg-white/10 ring-2 ring-white/50'
              : 'hover:bg-white/5'
          }`}
          style={
            p2Active ? { boxShadow: `0 0 16px -4px ${p2.color}` } : undefined
          }
        >
          {p2.isBot && (
            <span className="inline-flex shrink-0 items-center rounded bg-sky-500/20 p-0.5 text-sky-300">
              <Bot className="h-3 w-3" />
            </span>
          )}
          <span className="truncate text-xs font-semibold text-zinc-100 sm:text-sm">
            {p2.name || 'P2'}
          </span>
          <span
            className="h-3 w-3 shrink-0 rounded-full ring-2 ring-white/30"
            style={{ backgroundColor: p2.color }}
          />
        </button>
      </div>
    </header>
  );
}
