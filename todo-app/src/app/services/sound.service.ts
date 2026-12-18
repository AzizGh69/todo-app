import { Service, signal } from '@angular/core';

const MUTED_KEY = 'muted';

/** Two quiet UI sounds made with the Web Audio API (no audio files). */
@Service()
export class SoundService {
  private context: AudioContext | null = null;
  private lastHover = 0;

  muted = signal(localStorage.getItem(MUTED_KEY) === 'true');

  toggleMute(): void {
    this.muted.update((muted) => !muted);
    localStorage.setItem(MUTED_KEY, String(this.muted()));
  }

  /** Short, soft click for buttons and links. */
  click(): void {
    const ctx = this.audio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(700, now + 0.04);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Very light whoosh when the mouse goes over a task. */
  hover(): void {
    const ctx = this.audio();
    if (!ctx || performance.now() - this.lastHover < 120) return;
    this.lastHover = performance.now();
    const now = ctx.currentTime;
    const duration = 0.16;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(700, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
  }

  /** null when muted or when the browser has no Web Audio (tests). */
  private audio(): AudioContext | null {
    if (this.muted() || typeof AudioContext === 'undefined') {
      return null;
    }
    this.context ??= new AudioContext();
    if (this.context.state === 'suspended') {
      void this.context.resume();
    }
    return this.context;
  }
}
