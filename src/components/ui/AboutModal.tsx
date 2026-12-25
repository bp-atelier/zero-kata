import { Download, ExternalLink, Heart, X } from 'lucide-react';
import { ABOUT_CONFIG } from '../../config/about';
import { soundManager } from '../../audio/soundManager';

interface AboutModalProps {
  open: boolean;
  canInstall: boolean;
  isInstalled: boolean;
  onInstall: () => void;
  onClose: () => void;
}

export function AboutModal({
  open,
  canInstall,
  isInstalled,
  onInstall,
  onClose,
}: AboutModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center p-3 sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-sm rounded-3xl border border-white/10 bg-zinc-950/92 p-5 text-zinc-100 shadow-2xl backdrop-blur-xl">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">
              {ABOUT_CONFIG.appName}
            </h2>
            <p className="text-[11px] text-zinc-400">
              v{ABOUT_CONFIG.version} · by {ABOUT_CONFIG.developer}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-4 text-xs leading-relaxed text-zinc-300">
          {ABOUT_CONFIG.tagline}
        </p>

        {/* PWA Install */}
        {canInstall && (
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onInstall();
            }}
            className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-400 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-sky-300"
          >
            <Download className="h-4 w-4" />
            Install App (Offline PWA)
          </button>
        )}
        {isInstalled && (
          <div className="mb-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 py-2 text-center text-[11px] font-medium text-emerald-300">
            Installed for offline play
          </div>
        )}

        {/* Tip / Support QR */}
        <div className="mb-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
          <img
            src={ABOUT_CONFIG.tipQrPath}
            alt="Support Tip QR"
            className="h-16 w-16 shrink-0 rounded-xl bg-white p-1"
          />
          <div className="min-w-0 text-xs">
            <p className="flex items-center gap-1 font-semibold text-white">
              <Heart className="h-3.5 w-3.5 text-rose-400" />
              Support / Tip
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              Scan offline QR or visit the link below.
            </p>
            <a
              href={ABOUT_CONFIG.tipUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-sky-400 hover:text-sky-300"
            >
              Tip Link <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Links */}
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <a
            href={ABOUT_CONFIG.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-white"
          >
            GitHub <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={`mailto:${ABOUT_CONFIG.contactEmail}`}
            className="hover:text-white"
          >
            {ABOUT_CONFIG.contactEmail}
          </a>
        </div>
      </div>
    </div>
  );
}
