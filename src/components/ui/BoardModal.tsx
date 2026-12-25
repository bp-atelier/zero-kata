import { useState } from 'react';
import { X } from 'lucide-react';
import type { BoardConfig, GridSize, WinLength } from '../../types/game';
import { SURFACE_LIST } from '../../registries/surfaces';
import { BACKDROP_LIST } from '../../registries/backdrops';
import { DIVIDER_LIST } from '../../registries/dividers';
import { soundManager } from '../../audio/soundManager';

interface BoardModalProps {
  open: boolean;
  config: BoardConfig;
  onChange: (partial: Partial<BoardConfig>) => void;
  onClose: () => void;
}

type TabId = 'grid' | 'surface' | 'backdrop' | 'divider';

export function BoardModal({ open, config, onChange, onClose }: BoardModalProps) {
  const [tab, setTab] = useState<TabId>('grid');

  if (!open) return null;

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: 'grid', label: 'Grid' },
    { id: 'surface', label: 'Surface' },
    { id: 'backdrop', label: 'Backdrop' },
    { id: 'divider', label: 'Divider' },
  ];

  const grids: Array<{ size: GridSize; desc: string }> = [
    { size: 3, desc: 'Classic · 3 in a row' },
    { size: 4, desc: 'Extended · 4 in a row' },
    { size: 5, desc: 'Arena · 4 or 5 in a row' },
  ];

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center p-3 sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-zinc-950/90 p-4 text-zinc-100 shadow-2xl backdrop-blur-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wide text-white">
            Board Setup
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-3 grid grid-cols-4 gap-1 rounded-2xl bg-white/5 p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundManager.playClick();
                setTab(t.id);
              }}
              className={`rounded-xl py-1.5 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-white text-zinc-950 shadow'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="max-h-64 overflow-y-auto pr-0.5">
          {tab === 'grid' && (
            <div className="space-y-2.5">
              {grids.map((g) => {
                const selected = config.gridSize === g.size;
                return (
                  <button
                    key={g.size}
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      onChange({ gridSize: g.size });
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-3 text-left transition ${
                      selected
                        ? 'border-sky-400/70 bg-sky-500/15 text-white'
                        : 'border-white/10 bg-white/5 text-zinc-200 hover:bg-white/10'
                    }`}
                  >
                    <span className="text-sm font-bold">
                      {g.size} × {g.size}
                    </span>
                    <span className="text-xs text-zinc-400">{g.desc}</span>
                  </button>
                );
              })}

              {config.gridSize === 5 && (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <p className="mb-2 text-[11px] font-medium text-zinc-400">
                    5×5 Win Length
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {([4, 5] as WinLength[]).map((len) => (
                      <button
                        key={len}
                        type="button"
                        onClick={() => {
                          soundManager.playClick();
                          onChange({ winLength: len });
                        }}
                        className={`rounded-xl py-2 text-xs font-semibold transition ${
                          config.winLength === len
                            ? 'bg-sky-400 text-zinc-950'
                            : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                        }`}
                      >
                        {len} in a row
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'surface' && (
            <div className="grid grid-cols-2 gap-2">
              {SURFACE_LIST.map((s) => {
                const selected = config.surface === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      onChange({ surface: s.id });
                    }}
                    className={`flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition ${
                      selected
                        ? 'border-sky-400/70 bg-sky-500/15'
                        : 'border-white/10 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <span
                      className="h-8 w-8 shrink-0 rounded-xl border border-white/15"
                      style={{ backgroundColor: s.swatch }}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-white">
                        {s.label}
                      </span>
                      <span className="block truncate text-[10px] text-zinc-400">
                        {s.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'backdrop' && (
            <div className="grid grid-cols-2 gap-2">
              {BACKDROP_LIST.map((b) => {
                const selected = config.backdrop === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      onChange({ backdrop: b.id });
                    }}
                    className={`flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition ${
                      selected
                        ? 'border-sky-400/70 bg-sky-500/15'
                        : 'border-white/10 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <span
                      className="h-8 w-8 shrink-0 rounded-xl border border-white/15"
                      style={{ background: b.swatch }}
                    />
                    <span className="truncate text-xs font-semibold text-white">
                      {b.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'divider' && (
            <div className="grid grid-cols-2 gap-2">
              {DIVIDER_LIST.map((d) => {
                const selected = config.divider === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      onChange({ divider: d.id });
                    }}
                    className={`flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition ${
                      selected
                        ? 'border-sky-400/70 bg-sky-500/15'
                        : 'border-white/10 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <span
                      className="h-8 w-8 shrink-0 rounded-xl border border-white/15"
                      style={{ background: d.swatch }}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-white">
                        {d.label}
                      </span>
                      <span className="block truncate text-[10px] text-zinc-400">
                        {d.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
