import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Coffee,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Heart,
  Smartphone,
  X,
} from 'lucide-react';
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
  const [view, setView] = useState<'about' | 'tip'>('about');
  const [copied, setCopied] = useState(false);

  const handleClose = () => {
    setView('about');
    setCopied(false);
    onClose();
  };

  if (!open) return null;

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(ABOUT_CONFIG.upiId);
      setCopied(true);
      soundManager.playClick();
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const el = document.createElement('textarea');
      el.value = ABOUT_CONFIG.upiId;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      soundManager.playClick();
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  if (view === 'tip') {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center p-3">
        <div
          className="absolute inset-0 bg-black/55 backdrop-blur-[3px]"
          onClick={handleClose}
        />
        <div className="relative z-10 max-h-[calc(100dvh-24px)] w-full max-w-sm rounded-3xl border border-white/10 bg-zinc-950/95 p-4 text-zinc-100 shadow-2xl backdrop-blur-xl">
          {/* Header */}
          <div className="mb-2.5 flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <button
                type="button"
                aria-label="Back to About"
                onClick={() => {
                  soundManager.playClick();
                  setView('about');
                }}
                className="mt-0.5 rounded-full p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-rose-400">
                  With Gratitude
                </p>
                <h2 className="text-base font-bold leading-tight text-white">
                  Send a Tip
                </h2>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={handleClose}
              className="rounded-full p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mb-3 text-center text-[11px] leading-snug text-zinc-400">
            Zero Kata is free, offline, and ad-free. If you enjoyed playing, a small tip helps keep indie apps going.
          </p>

          {/* QR Card */}
          <div className="mb-3 flex flex-col items-center rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5">
            <div className="rounded-xl bg-white p-1.5 shadow-inner">
              <img
                src={ABOUT_CONFIG.tipQrPath}
                alt="UPI QR Code for Bishal Poonia"
                className="block rounded-lg object-contain"
                style={{
                  width: 'clamp(128px, 22vh, 164px)',
                  height: 'clamp(128px, 22vh, 164px)',
                }}
              />
            </div>
            <p className="mt-1.5 text-[10px] font-medium tracking-wide text-zinc-400">
              {ABOUT_CONFIG.supportedApps}
            </p>
          </div>

          {/* 3-row Details Card */}
          <div className="mb-3 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5 text-[11px]">
            <div className="flex items-center justify-between gap-2 px-3 py-1.5">
              <span className="text-zinc-400">Payee Name</span>
              <span className="font-semibold text-white">
                {ABOUT_CONFIG.payeeName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 px-3 py-1.5">
              <span className="text-zinc-400">UPI ID</span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[11px] font-semibold text-sky-300">
                  {ABOUT_CONFIG.upiId}
                </span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-semibold transition ${
                    copied
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-white/10 text-zinc-200 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 px-3 py-1.5">
              <span className="text-zinc-400">Note</span>
              <span className="truncate font-medium text-zinc-200">
                {ABOUT_CONFIG.paymentNote}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
            <a
              href={ABOUT_CONFIG.upiDeepLink}
              onClick={() => soundManager.playClick()}
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-sky-400 px-3 py-2 text-xs font-bold text-zinc-950 transition hover:bg-sky-300 active:scale-[0.98]"
            >
              <Smartphone className="h-3.5 w-3.5" />
              Open UPI App
            </a>
            <a
              href={ABOUT_CONFIG.buyMeACoffeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundManager.playClick()}
              className="flex items-center justify-center gap-1.5 rounded-2xl border border-amber-400/35 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-500/25 active:scale-[0.98]"
            >
              <Coffee className="h-3.5 w-3.5" />
              Buy Me a Coffee
            </a>
          </div>

          {/* Closing Gratitude Note */}
          <p className="mt-2.5 text-center text-[10px] leading-snug text-zinc-500">
            Thank you sincerely for your kindness and support.
          </p>

          {/* Copied Toast */}
          {copied && (
            <div className="pointer-events-none fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-full border border-emerald-400/30 bg-zinc-900/95 px-3.5 py-1.5 text-[11px] font-semibold text-emerald-300 shadow-lg backdrop-blur-md">
              UPI ID copied
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center p-3 sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={handleClose}
      />
      <div className="relative z-10 max-h-[calc(100dvh-24px)] w-full max-w-sm rounded-3xl border border-white/10 bg-zinc-950/92 p-5 text-zinc-100 shadow-2xl backdrop-blur-xl">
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
            aria-label="Close"
            onClick={handleClose}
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
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-400 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-sky-300"
          >
            <Download className="h-4 w-4" />
            Install App (Offline PWA)
          </button>
        )}
        {isInstalled && (
          <div className="mb-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 py-2 text-center text-[11px] font-medium text-emerald-300">
            Installed for offline play
          </div>
        )}

        {/* BP Atelier Actions: My Website & Send a Tip */}
        <div className="mb-4 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
          <a
            href={ABOUT_CONFIG.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundManager.playClick()}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-zinc-100 transition hover:bg-white/10 hover:text-white active:scale-[0.98]"
          >
            <Globe className="h-3.5 w-3.5 text-sky-400" />
            My Website
          </a>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setView('tip');
            }}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-rose-400/30 bg-rose-500/15 px-3 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25 active:scale-[0.98]"
          >
            <Heart className="h-3.5 w-3.5 text-rose-400" />
            Send a Tip
          </button>
        </div>

        {/* Footer Link */}
        <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-zinc-400">
          <a
            href={ABOUT_CONFIG.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition hover:text-white"
          >
            GitHub <ExternalLink className="h-3 w-3" />
          </a>
          <span>100% Offline · No Ads</span>
        </div>
      </div>
    </div>
  );
}
