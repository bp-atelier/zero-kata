import { Music, Volume2, VolumeX } from 'lucide-react';
import { soundManager } from '../../audio/soundManager';

interface SoundPopoverProps {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  onToggleBgm: () => void;
  onToggleSfx: () => void;
}

export function SoundPopover({
  bgmEnabled,
  sfxEnabled,
  onToggleBgm,
  onToggleSfx,
}: SoundPopoverProps) {
  return (
    <div className="absolute bottom-full left-0 mb-2.5 w-36 rounded-2xl border border-white/10 bg-zinc-950/90 p-2 shadow-2xl backdrop-blur-xl">
      <button
        type="button"
        onClick={() => {
          soundManager.unlock();
          onToggleBgm();
        }}
        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium text-zinc-100 transition hover:bg-white/10"
      >
        <span className="flex items-center gap-2">
          <Music className="h-3.5 w-3.5 text-sky-400" />
          BGM
        </span>
        <span
          className={`h-2 w-2 rounded-full ${
            bgmEnabled ? 'bg-emerald-400' : 'bg-zinc-600'
          }`}
        />
      </button>
      <button
        type="button"
        onClick={() => {
          soundManager.unlock();
          onToggleSfx();
        }}
        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium text-zinc-100 transition hover:bg-white/10"
      >
        <span className="flex items-center gap-2">
          {sfxEnabled ? (
            <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-zinc-500" />
          )}
          SFX
        </span>
        <span
          className={`h-2 w-2 rounded-full ${
            sfxEnabled ? 'bg-emerald-400' : 'bg-zinc-600'
          }`}
        />
      </button>
    </div>
  );
}
