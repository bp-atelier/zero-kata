import type { BackdropId, PieceEffectId, WinEffectId } from '../types/game';

/**
 * Dual-channel procedural Web Audio API synthesizer.
 * Zero external dependencies — works 100% offline.
 * Unlocks AudioContext on first user gesture.
 */
class SoundManager {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmEnabled = true;
  private sfxEnabled = true;
  private currentBackdrop: BackdropId = 'dark-minimal';
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private activeBgmNodes: Set<AudioNode> = new Set();
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.bgmEnabled ? 0.14 : 0;
      this.bgmGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.45 : 0;
      this.sfxGain.connect(this.ctx.destination);

      this.createNoiseBuffer();
    }
    return this.ctx;
  }

  private createNoiseBuffer() {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 1.5;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  public unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        // Ignore autoplay rejections until next gesture
      });
    }
    if (this.bgmEnabled && this.bgmTimer === null) {
      this.startBgmLoop();
    }
  }

  public setBgmEnabled(enabled: boolean) {
    this.bgmEnabled = enabled;
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(enabled ? 0.14 : 0, this.ctx.currentTime, 0.08);
    }
    if (enabled && this.ctx && this.ctx.state === 'running' && this.bgmTimer === null) {
      this.startBgmLoop();
    } else if (!enabled) {
      this.stopBgmLoop();
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? 0.45 : 0, this.ctx.currentTime, 0.03);
    }
  }

  public setBackdrop(backdrop: BackdropId) {
    if (this.currentBackdrop === backdrop) return;
    this.currentBackdrop = backdrop;
    if (this.bgmTimer !== null) {
      this.stopBgmLoop();
      if (this.bgmEnabled && this.ctx && this.ctx.state === 'running') {
        this.startBgmLoop();
      }
    }
  }

  private stopBgmLoop() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    for (const node of this.activeBgmNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Already stopped
      }
    }
    this.activeBgmNodes.clear();
  }

  private startBgmLoop() {
    this.stopBgmLoop();
    const backdrop = this.currentBackdrop;
    this.bgmStep = 0;

    // Interval & scale vary by backdrop mood
    const intervalMap: Record<BackdropId, number> = {
      'dark-minimal': 1200,
      'golden-glow': 1000,
      'tron-grid': 220,
      'mist-cloud': 1800,
      'breathing-rainbow': 650,
      'dance-floor': 260,
      'gothic-purple': 1400,
    };

    const tick = () => {
      if (!this.bgmEnabled || !this.ctx || !this.bgmGain || this.ctx.state !== 'running') {
        return;
      }
      const now = this.ctx.currentTime;
      const step = this.bgmStep++;

      switch (backdrop) {
        case 'tron-grid': {
          const notes = [110, 130.81, 146.83, 164.81, 220, 164.81, 146.83, 130.81];
          const freq = notes[step % notes.length];
          this.playBgmNote(freq, 'sawtooth', now, 0.16, 0.12, 650);
          break;
        }
        case 'dance-floor': {
          const bass = [82.41, 82.41, 98.0, 110.0];
          const freq = bass[Math.floor(step / 2) % bass.length];
          if (step % 2 === 0) {
            this.playBgmNote(freq, 'triangle', now, 0.18, 0.3, 400);
          } else {
            this.playBgmNote(freq * 4, 'sine', now, 0.08, 0.07, 1800);
          }
          break;
        }
        case 'golden-glow': {
          const notes = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63];
          this.playBgmNote(notes[step % notes.length], 'sine', now, 0.9, 0.16, 1200);
          break;
        }
        case 'mist-cloud': {
          const chord = step % 2 === 0 ? [174.61, 220.0, 261.63] : [196.0, 246.94, 293.66];
          chord.forEach((f) => this.playBgmNote(f, 'sine', now, 1.9, 0.07, 600));
          break;
        }
        case 'breathing-rainbow': {
          const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
          this.playBgmNote(notes[step % notes.length], 'sine', now, 0.55, 0.12, 1600);
          break;
        }
        case 'gothic-purple': {
          const drones = [65.41, 77.78, 73.42, 65.41];
          const f = drones[step % drones.length];
          this.playBgmNote(f, 'sawtooth', now, 1.5, 0.1, 260);
          this.playBgmNote(f * 1.5, 'triangle', now, 1.5, 0.06, 400);
          break;
        }
        case 'dark-minimal':
        default: {
          const notes = [110, 130.81, 164.81, 146.83];
          this.playBgmNote(notes[step % notes.length], 'sine', now, 1.15, 0.11, 500);
          break;
        }
      }
    };

    tick();
    this.bgmTimer = window.setInterval(tick, intervalMap[backdrop] ?? 1000);
  }

  private playBgmNote(
    freq: number,
    type: OscillatorType,
    startTime: number,
    duration: number,
    peak: number,
    filterFreq: number,
  ) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peak, startTime + Math.min(0.06, duration * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.bgmGain);

    this.activeBgmNodes.add(osc);
    osc.onended = () => {
      this.activeBgmNodes.delete(osc);
      osc.disconnect();
      filter.disconnect();
      env.disconnect();
    };

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playNoiseBurst(
    duration: number,
    filterType: BiquadFilterType,
    startFreq: number,
    endFreq: number,
    peak: number,
  ) {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.sfxGain);

    src.start(now);
    src.stop(now + duration + 0.02);
  }

  private playTone(
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    peak: number,
    delay = 0,
  ) {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), now + duration);
    }

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.unlock();
    if (!this.sfxEnabled) return;
    this.playTone(620, 420, 0.06, 'triangle', 0.25);
  }

  public playPlace(effectId: PieceEffectId) {
    this.unlock();
    if (!this.sfxEnabled) return;

    // Subtle crisp landing click
    this.playTone(220, 95, 0.12, 'triangle', 0.35);

    switch (effectId) {
      case 'sparks':
        this.playNoiseBurst(0.22, 'highpass', 3200, 1400, 0.32);
        this.playTone(900, 1800, 0.09, 'sine', 0.18, 0.03);
        break;
      case 'electricity':
        this.playTone(880, 180, 0.14, 'sawtooth', 0.28);
        this.playNoiseBurst(0.16, 'bandpass', 2400, 600, 0.26);
        break;
      case 'volcanic-lava':
        this.playTone(130, 48, 0.38, 'sawtooth', 0.35);
        this.playNoiseBurst(0.35, 'lowpass', 420, 120, 0.35);
        break;
      case 'earthquake':
        this.playTone(90, 32, 0.48, 'sine', 0.55);
        this.playNoiseBurst(0.45, 'lowpass', 220, 65, 0.45);
        break;
      case 'lightning':
        this.playNoiseBurst(0.42, 'highpass', 1800, 220, 0.55);
        this.playTone(120, 40, 0.35, 'sawtooth', 0.32, 0.05);
        break;
      case 'rain':
        this.playNoiseBurst(0.32, 'bandpass', 1600, 900, 0.25);
        this.playTone(540, 860, 0.09, 'sine', 0.15, 0.04);
        break;
      case 'none':
      default:
        break;
    }
  }

  public playWin(winEffectId: WinEffectId) {
    this.unlock();
    if (!this.sfxEnabled) return;

    // Fanfare triad
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, i) => {
      this.playTone(f, f, 0.45, 'triangle', 0.24, i * 0.07);
    });

    switch (winEffectId) {
      case 'firewall':
        this.playNoiseBurst(0.85, 'lowpass', 900, 260, 0.45);
        break;
      case 'ice-wall':
        this.playTone(1480, 2200, 0.35, 'sine', 0.25);
        this.playTone(1975, 2637, 0.38, 'triangle', 0.18, 0.08);
        break;
      case 'earth-splitter':
        this.playTone(85, 28, 0.85, 'sawtooth', 0.42);
        this.playNoiseBurst(0.75, 'lowpass', 300, 70, 0.5);
        break;
      case 'gunfire-laser':
        for (let i = 0; i < 4; i++) {
          this.playTone(1400, 180, 0.12, 'sawtooth', 0.28, i * 0.09);
        }
        break;
      case 'tornado':
        this.playNoiseBurst(0.95, 'bandpass', 320, 1200, 0.4);
        break;
    }
  }

  public playDraw() {
    this.unlock();
    if (!this.sfxEnabled) return;
    this.playTone(329.63, 293.66, 0.22, 'sine', 0.22, 0);
    this.playTone(261.63, 220.0, 0.35, 'sine', 0.22, 0.16);
  }

  public playMatchWin() {
    this.unlock();
    if (!this.sfxEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this.playTone(f, f, 0.65, 'triangle', 0.26, i * 0.09);
    });
  }
}

export const soundManager = new SoundManager();
