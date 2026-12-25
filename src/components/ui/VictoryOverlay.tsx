import { RotateCcw, Trophy } from 'lucide-react';
import type { PlayerConfig, PlayerId, RoundStatus } from '../../types/game';
import { soundManager } from '../../audio/soundManager';

interface VictoryOverlayProps {
  visible: boolean;
  roundStatus: RoundStatus;
  winner: PlayerConfig | null;
  matchWinner: PlayerId | null;
  onNextRound: () => void;
  onRematch: () => void;
}

export function VictoryOverlay({
  visible,
  roundStatus,
  winner,
  matchWinner,
  onNextRound,
  onRematch,
}: VictoryOverlayProps) {
  if (!visible || roundStatus === 'playing') return null;

  const isDraw = roundStatus === 'draw';
  const isMatchEnd = matchWinner !== null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center p-4">
      <div className="pointer-events-auto w-full max-w-xs rounded-3xl border border-white/15 bg-zinc-950/85 p-5 text-center shadow-2xl backdrop-blur-xl">
        {!isDraw && (
          <div
            className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{ backgroundColor: `${winner?.color ?? '#38bdf8'}26` }}
          >
            <Trophy
              className="h-6 w-6"
              style={{ color: winner?.color ?? '#38bdf8' }}
            />
          </div>
        )}

        <h2 className="text-xl font-bold tracking-tight text-white">
          {isDraw
            ? 'Draw!'
            : isMatchEnd
              ? `Match Winner: ${winner?.name ?? 'Player'}!`
              : `${winner?.name ?? 'Player'} Wins!`}
        </h2>

        <p className="mt-1 text-xs text-zinc-400">
          {isDraw
            ? 'Stalemate on the board.'
            : isMatchEnd
              ? 'Series complete. Start a fresh rematch?'
              : 'Ready for the next round?'}
        </p>

        <div className="mt-5 flex gap-2">
          {!isMatchEnd && (
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onNextRound();
              }}
              className="flex-1 rounded-2xl bg-white py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-zinc-200"
            >
              Next Round
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onRematch();
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold transition ${
              isMatchEnd
                ? 'flex-1 bg-white text-zinc-950 hover:bg-zinc-200'
                : 'border border-white/15 bg-white/5 px-4 text-zinc-200 hover:bg-white/10'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Rematch
          </button>
        </div>
      </div>
    </div>
  );
}
