import { useEffect, useRef, useState } from 'react';
import {
  Info,
  LayoutGrid,
  RotateCcw,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SoundPopover } from './SoundPopover';
import { soundManager } from '../../audio/soundManager';

interface BottomHudProps {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  canUndo: boolean;
  onToggleBgm: () => void;
  onToggleSfx: () => void;
  onOpenBoard: () => void;
  onUndo: () => void;
  onReset: () => void;
  onOpenAbout: () => void;
}

export function BottomHud({
  bgmEnabled,
  sfxEnabled,
  canUndo,
  onToggleBgm,
  onToggleSfx,
  onOpenBoard,
  onUndo,
  onReset,
  onOpenAbout,
}: BottomHudProps) {
  const [soundOpen, setSoundOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!soundOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setSoundOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [soundOpen]);

  const anySoundOn = bgmEnabled || sfxEnabled;

  return (
    <nav className="pointer-events-none fixed bottom-0 left-0 right-0 z-20 flex items-end justify-center px-3 pb-4 sm:pb-5">
      <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/10 bg-zinc-950/70 p-1.5 shadow-2xl backdrop-blur-md">
        <div ref={popoverRef} className="relative">
          {soundOpen && (
            <SoundPopover
              bgmEnabled={bgmEnabled}
              sfxEnabled={sfxEnabled}
              onToggleBgm={onToggleBgm}
              onToggleSfx={onToggleSfx}
            />
          )}
          <button
            type="button"
            aria-label="Sound settings"
            onClick={() => {
              soundManager.playClick();
              setSoundOpen((v) => !v);
            }}
            className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-200 transition hover:bg-white/10 hover:text-white active:scale-95"
          >
            {anySoundOn ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 text-zinc-500" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            onOpenBoard();
          }}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/10 px-4 text-xs font-semibold text-white transition hover:bg-white/15 active:scale-95"
        >
          <LayoutGrid className="h-4 w-4" />
          Board
        </button>

        <button
          type="button"
          aria-label="Undo last move"
          disabled={!canUndo}
          onClick={() => {
            soundManager.playClick();
            onUndo();
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-200 transition hover:bg-white/10 hover:text-white active:scale-95 disabled:opacity-35 disabled:hover:bg-transparent"
        >
          <Undo2 className="h-4 w-4" />
        </button>

        <button
          type="button"
          aria-label="Reset round"
          onClick={() => {
            soundManager.playClick();
            onReset();
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-200 transition hover:bg-white/10 hover:text-white active:scale-95"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <button
          type="button"
          aria-label="About and Install"
          onClick={() => {
            soundManager.playClick();
            onOpenAbout();
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-200 transition hover:bg-white/10 hover:text-white active:scale-95"
        >
          <Info className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
