import { AlertTriangle, Bot, User, X } from 'lucide-react';
import type { Difficulty, PlayerConfig, PlayerId } from '../../types/game';
import {
  COLOR_PRESETS,
  PIECE_MATERIAL_LIST,
  PIECE_MESH_LIST,
} from '../../registries/pieces';
import { PIECE_EFFECT_LIST, WIN_EFFECT_LIST } from '../../registries/effects';
import { soundManager } from '../../audio/soundManager';

interface PlayerDrawerProps {
  openPlayerId: PlayerId | null;
  players: Record<PlayerId, PlayerConfig>;
  onChange: (id: PlayerId, partial: Partial<PlayerConfig>) => void;
  onClose: () => void;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [128, 128, 128];
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function areColorsNearIdentical(c1: string, c2: string): boolean {
  const [r1, g1, b1] = hexToRgb(c1);
  const [r2, g2, b2] = hexToRgb(c2);
  const dist = Math.hypot(r1 - r2, g1 - g2, b1 - b2);
  return dist < 55;
}

export function PlayerDrawer({
  openPlayerId,
  players,
  onChange,
  onClose,
}: PlayerDrawerProps) {
  if (!openPlayerId) return null;

  const player = players[openPlayerId];
  const other = players[openPlayerId === 1 ? 2 : 1];
  const hasConflict =
    player.mesh === other.mesh &&
    areColorsNearIdentical(player.color, other.color);

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center sm:items-center sm:justify-end sm:p-4">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside className="relative z-10 flex max-h-[82vh] w-full max-w-sm flex-col rounded-t-3xl border border-white/10 bg-zinc-950/92 p-4 text-zinc-100 shadow-2xl backdrop-blur-xl sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="h-3.5 w-3.5 rounded-full ring-2 ring-white/30"
              style={{ backgroundColor: player.color }}
            />
            <h2 className="text-sm font-semibold text-white">
              Player {player.id} Setup
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {hasConflict && (
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-2 text-[11px] font-medium text-amber-200">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            Same piece &amp; similar color as Player {other.id}.
          </div>
        )}

        <div className="space-y-4 overflow-y-auto pr-1 text-xs">
          {/* Name */}
          <div>
            <label className="mb-1.5 block font-medium text-zinc-400">
              Name (max 8 chars)
            </label>
            <input
              type="text"
              maxLength={8}
              value={player.name}
              onChange={(e) =>
                onChange(player.id, { name: e.target.value.slice(0, 8) })
              }
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
            />
          </div>

          {/* Player 2 Human / AI toggle */}
          {player.id === 2 && (
            <div>
              <label className="mb-1.5 block font-medium text-zinc-400">
                Opponent Mode
              </label>
              <div className="mb-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onChange(2, { isBot: false });
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 font-semibold transition ${
                    !player.isBot
                      ? 'border-sky-400/70 bg-sky-500/15 text-white'
                      : 'border-white/10 bg-white/5 text-zinc-300'
                  }`}
                >
                  <User className="h-3.5 w-3.5" />
                  Human
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onChange(2, { isBot: true });
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 font-semibold transition ${
                    player.isBot
                      ? 'border-sky-400/70 bg-sky-500/15 text-white'
                      : 'border-white/10 bg-white/5 text-zinc-300'
                  }`}
                >
                  <Bot className="h-3.5 w-3.5" />
                  AI Bot
                </button>
              </div>
              {player.isBot && (
                <div className="grid grid-cols-3 gap-1.5">
                  {(['easy', 'medium', 'hard'] as Difficulty[]).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        onChange(2, { botDifficulty: diff });
                      }}
                      className={`rounded-xl py-1.5 text-[11px] font-semibold capitalize transition ${
                        (player.botDifficulty ?? 'medium') === diff
                          ? 'bg-sky-400 text-zinc-950'
                          : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Color */}
          <div>
            <label className="mb-1.5 block font-medium text-zinc-400">
              Color
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_PRESETS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Color ${c}`}
                  onClick={() => {
                    soundManager.playClick();
                    onChange(player.id, { color: c });
                  }}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    player.color.toLowerCase() === c.toLowerCase()
                      ? 'scale-110 border-white'
                      : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <input
                type="color"
                aria-label="Custom color"
                value={player.color}
                onChange={(e) => onChange(player.id, { color: e.target.value })}
                className="h-7 w-7 cursor-pointer overflow-hidden rounded-full border border-white/20 bg-transparent p-0"
              />
            </div>
          </div>

          {/* Piece Mesh */}
          <div>
            <label className="mb-1.5 block font-medium text-zinc-400">
              Piece Shape
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {PIECE_MESH_LIST.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  title={m.label}
                  onClick={() => {
                    soundManager.playClick();
                    onChange(player.id, { mesh: m.id });
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border py-2 transition ${
                    player.mesh === m.id
                      ? 'border-sky-400/70 bg-sky-500/15 text-white'
                      : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <span className="text-base leading-none">{m.glyph}</span>
                  <span className="mt-1 text-[9px] text-zinc-400">
                    {m.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Piece Material */}
          <div>
            <label className="mb-1.5 block font-medium text-zinc-400">
              Material
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {PIECE_MATERIAL_LIST.map((mat) => (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onChange(player.id, { material: mat.id });
                  }}
                  className={`rounded-xl border px-2.5 py-2 text-left transition ${
                    player.material === mat.id
                      ? 'border-sky-400/70 bg-sky-500/15 text-white'
                      : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <span className="block font-semibold">{mat.label}</span>
                  <span className="block text-[10px] text-zinc-400">
                    {mat.description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Placement Effect */}
          <div>
            <label className="mb-1.5 block font-medium text-zinc-400">
              Placement FX
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {PIECE_EFFECT_LIST.map((fx) => (
                <button
                  key={fx.id}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onChange(player.id, { effect: fx.id });
                  }}
                  className={`rounded-xl border px-2 py-2 text-center font-semibold transition ${
                    player.effect === fx.id
                      ? 'border-sky-400/70 bg-sky-500/15 text-white'
                      : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  {fx.label}
                </button>
              ))}
            </div>
          </div>

          {/* Win Finisher */}
          <div>
            <label className="mb-1.5 block font-medium text-zinc-400">
              Win Finisher
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {WIN_EFFECT_LIST.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onChange(player.id, { winEffect: w.id });
                  }}
                  className={`rounded-xl border px-2.5 py-2 text-left transition ${
                    player.winEffect === w.id
                      ? 'border-sky-400/70 bg-sky-500/15 text-white'
                      : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <span className="block font-semibold">{w.label}</span>
                  <span className="block text-[10px] text-zinc-400">
                    {w.description}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
