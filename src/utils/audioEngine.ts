// Lightweight browser audio engine supporting both local uploaded audio files
// and gentle ambient synth harmonic playback for built-in catalog tracks.

class ResonanceAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private isMuted = false;
  private activeSourceType: 'none' | 'file' | 'synth' = 'none';
  private currentFileUrl: string | null = null;

  private ensureAudioEl(): HTMLAudioElement {
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'metadata';
    }
    return this.audioEl;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public startTrack(options: {
    audioObjectUrl?: string;
    baseFreq: number;
    seekSeconds?: number;
    shouldPlay: boolean;
  }) {
    this.stopSynth();

    if (options.audioObjectUrl) {
      const el = this.ensureAudioEl();
      if (this.currentFileUrl !== options.audioObjectUrl) {
        el.src = options.audioObjectUrl;
        this.currentFileUrl = options.audioObjectUrl;
      }
      if (typeof options.seekSeconds === 'number' && !Number.isNaN(options.seekSeconds)) {
        el.currentTime = options.seekSeconds;
      }
      el.muted = this.isMuted;
      this.activeSourceType = 'file';
      if (options.shouldPlay) {
        el.play().catch(() => {});
      } else {
        el.pause();
      }
      return;
    }

    // Stop any previous file audio
    if (this.audioEl) {
      this.audioEl.pause();
      this.currentFileUrl = null;
    }

    this.activeSourceType = 'synth';
    if (options.shouldPlay && !this.isMuted) {
      this.startSynth(options.baseFreq);
    }
  }

  private startSynth(baseFreq: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      this.stopSynth();

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.6);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, ctx.currentTime);
      filter.Q.setValueAtTime(2.5, ctx.currentTime);

      const osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(baseFreq / 2, ctx.currentTime);

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime((baseFreq / 2) * 1.498, ctx.currentTime); // warm fifth

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.22, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(140, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(master);
      master.connect(ctx.destination);

      osc1.start();
      osc2.start();
      lfo.start();

      this.masterGain = master;
      this.filter = filter;
      this.osc1 = osc1;
      this.osc2 = osc2;
      this.lfo = lfo;
    } catch {
      // Ignore Web Audio errors when blocked before user gesture
    }
  }

  private stopSynth() {
    try {
      if (this.masterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      }
      const osc1 = this.osc1;
      const osc2 = this.osc2;
      const lfo = this.lfo;
      setTimeout(() => {
        try {
          osc1?.stop();
          osc2?.stop();
          lfo?.stop();
          osc1?.disconnect();
          osc2?.disconnect();
          lfo?.disconnect();
        } catch {
          // already stopped
        }
      }, 170);
    } catch {
      // ignore
    }
    this.osc1 = null;
    this.osc2 = null;
    this.lfo = null;
    this.filter = null;
    this.masterGain = null;
  }

  public setPlaying(shouldPlay: boolean, baseFreq: number, audioObjectUrl?: string) {
    if (audioObjectUrl) {
      const el = this.ensureAudioEl();
      if (this.currentFileUrl !== audioObjectUrl) {
        el.src = audioObjectUrl;
        this.currentFileUrl = audioObjectUrl;
      }
      if (shouldPlay) {
        el.play().catch(() => {});
      } else {
        el.pause();
      }
      return;
    }

    if (shouldPlay && !this.isMuted) {
      this.startSynth(baseFreq);
    } else {
      this.stopSynth();
    }
  }

  public seek(seconds: number) {
    if (this.activeSourceType === 'file' && this.audioEl) {
      this.audioEl.currentTime = seconds;
    }
  }

  public setMuted(muted: boolean, isPlaying: boolean, baseFreq: number, audioObjectUrl?: string) {
    this.isMuted = muted;
    if (this.audioEl) {
      this.audioEl.muted = muted;
    }
    if (!audioObjectUrl) {
      if (muted || !isPlaying) {
        this.stopSynth();
      } else {
        this.startSynth(baseFreq);
      }
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }
}

export const audioEngine = new ResonanceAudioEngine();
