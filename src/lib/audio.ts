/**
 * Web Audio metronome. All sounds are synthesised here (no samples), so they
 * are original. Scheduling uses a short look-ahead against the shared
 * Transport, so clicks land exactly on the beats the floor is showing.
 */
import type { Transport } from '../engine/transport';
import type { RhythmSlot } from '../engine/types';

export interface MetronomeOptions {
  enabled: boolean;
  subdivisions: boolean;
  speak: boolean;
  volume: number; // 0..1
  muted: boolean;
}

const LOOKAHEAD_S = 0.15;
const TICK_MS = 25;

export class Metronome {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private timer: number | null = null;
  private lastGrid = -Infinity;
  private unsub: (() => void) | null = null;
  private lastAnchorKey = '';
  rhythm: RhythmSlot[] = [];
  opts: MetronomeOptions = { enabled: true, subdivisions: false, speak: false, volume: 0.6, muted: false };

  constructor(private transport: Transport) {}

  /** Must be called from a user gesture the first time (autoplay policy). */
  ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx) {
      this.ctx = new AC();
      this.gain = this.ctx.createGain();
      this.gain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    this.applyVolume();
    return this.ctx;
  }

  setOptions(o: Partial<MetronomeOptions>) {
    this.opts = { ...this.opts, ...o };
    this.applyVolume();
  }

  private applyVolume() {
    if (this.gain && this.ctx) this.gain.gain.setTargetAtTime(this.opts.muted ? 0 : this.opts.volume, this.ctx.currentTime, 0.01);
  }

  start() {
    if (this.timer != null) return;
    this.unsub = this.transport.subscribe((s) => {
      // Any re-anchor (seek, tempo change) resets the grid cursor.
      const key = `${s.bpm}|${s.speed}|${s.playing}|${s.loop}|${s.range?.start}|${s.range?.end}`;
      if (key !== this.lastAnchorKey) {
        this.lastAnchorKey = key;
        this.lastGrid = -Infinity;
      }
    });
    this.timer = window.setInterval(() => this.schedule(), TICK_MS);
  }

  stop() {
    if (this.timer != null) window.clearInterval(this.timer);
    this.timer = null;
    this.unsub?.();
    this.unsub = null;
  }

  /** Reset the grid cursor after a seek. */
  resync() {
    this.lastGrid = -Infinity;
  }

  labelFor(linear: number): { label: string; accent: boolean; half: boolean } {
    const t = this.transport;
    if (linear < 0) {
      const n = Math.round(linear);
      const label = String(9 + n); // -4 -> 5 ... -1 -> 8
      return { label, accent: n === -4, half: !Number.isInteger(linear) };
    }
    let d = t.wrap(linear);
    const { start, end } = t.bounds();
    if (t.state.loop && linear >= end - 1e-6 && Math.abs(d - start) < 1e-6 && start === 0) d = end;
    const slot = this.rhythm.find((r) => Math.abs(r.beat - d) < 1e-6);
    const half = !Number.isInteger(Math.round(d * 2) / 2) || Math.abs(d - Math.round(d)) > 1e-6;
    if (slot) return { label: slot.label, accent: Math.abs(d - 1) < 1e-6, half };
    if (half) return { label: '&', accent: false, half: true };
    return { label: String(Math.round(d)), accent: Math.abs(d - 1) < 1e-6, half: false };
  }

  private schedule() {
    const t = this.transport;
    if (!t.state.playing || !this.ctx || !this.opts.enabled) return;
    const rate = t.rate;
    const Lnow = t.linearNow();
    const Lend = Lnow + LOOKAHEAD_S * rate;
    const step = 0.5;
    let g = Math.max(this.lastGrid + step, Math.ceil((Lnow - 1e-3) / step) * step);
    const perfNow = performance.now() / 1000;
    const offset = this.ctx.currentTime - perfNow;
    while (g <= Lend) {
      const isHalf = Math.abs(g - Math.round(g)) > 1e-6;
      const info = this.labelFor(g);
      const when = t.timeOfLinear(g) + offset;
      if (!t.state.loop && g > t.state.duration + 1e-6) break;
      if (Math.abs(g) > 1e-6) {
        if (!isHalf) this.click(when, info.accent ? 'accent' : 'beat');
        else if (this.opts.subdivisions || info.label === '&') this.click(when, this.opts.subdivisions ? 'half' : 'and');
        if (this.opts.speak && (!isHalf || this.opts.subdivisions)) this.say(info.label, when - this.ctx.currentTime);
      }
      this.lastGrid = g;
      g += step;
    }
  }

  private click(when: number, kind: 'accent' | 'beat' | 'half' | 'and') {
    if (!this.ctx || !this.gain) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const freq = { accent: 1568, beat: 1046, half: 784, and: 784 }[kind];
    const peak = { accent: 0.9, beat: 0.6, half: 0.25, and: 0.18 }[kind];
    osc.type = kind === 'accent' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, when);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.7, when + 0.06);
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(peak, when + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, when + 0.08);
    osc.connect(env).connect(this.gain);
    osc.start(when);
    osc.stop(when + 0.1);
  }

  private say(label: string, delayS: number) {
    if (typeof speechSynthesis === 'undefined') return;
    const text = label === '&' ? 'and' : label;
    window.setTimeout(() => {
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 1.6;
        u.volume = this.opts.muted ? 0 : this.opts.volume;
        speechSynthesis.speak(u);
      } catch {
        /* speech unavailable */
      }
    }, Math.max(0, delayS * 1000 - 60));
  }

  /** One-off announcement (Practice Studio transitions). */
  announce(text: string) {
    if (typeof speechSynthesis === 'undefined' || this.opts.muted) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.volume = this.opts.volume;
      speechSynthesis.speak(u);
    } catch {
      /* ignore */
    }
  }
}
