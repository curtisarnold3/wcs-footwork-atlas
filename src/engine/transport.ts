/**
 * The single timing engine. Everything that moves — the floor animation, the
 * count readout, the metronome, spoken counts — reads its position from one
 * Transport, so audio and visuals can never drift apart.
 *
 * Model: while playing, a monotonic "linear beat" L advances at
 * rate = bpm × speed / 60 beats per second of clock time. The beat that is
 * displayed is wrap(L): clamped to the pattern, or folded into the loop range.
 * Seeking, changing tempo or toggling play re-anchors L at the current
 * displayed beat, which keeps the half-beat grid aligned.
 */

export interface LoopRange {
  start: number;
  end: number;
}

export interface TransportState {
  beat: number; // displayed beat, 0..duration
  linear: number; // monotonic beat since anchor (can be negative during count-in)
  playing: boolean;
  bpm: number;
  speed: number;
  duration: number;
  loop: boolean;
  range: LoopRange | null;
  countIn: number; // beats remaining in count-in (>0 while counting in)
}

export type Clock = () => number; // seconds

export const MIN_BPM = 40;
export const MAX_BPM = 140;
export const SPEEDS = [0.25, 0.5, 0.75, 1] as const;

export class Transport {
  private anchorTime = 0;
  private anchorLinear = 0;
  private listeners = new Set<(s: TransportState) => void>();
  state: TransportState;
  constructor(
    private clock: Clock,
    init: Partial<TransportState> = {},
  ) {
    this.state = {
      beat: 0,
      linear: 0,
      playing: false,
      bpm: 96,
      speed: 1,
      duration: 6,
      loop: true,
      range: null,
      countIn: 0,
      ...init,
    };
  }

  get rate(): number {
    return (this.state.bpm * this.state.speed) / 60;
  }

  subscribe(fn: (s: TransportState) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    const s = { ...this.state };
    this.listeners.forEach((l) => l(s));
  }

  /** Loop bounds currently in force. */
  bounds(): LoopRange {
    return this.state.range ?? { start: 0, end: this.state.duration };
  }

  /** Displayed beat for a linear beat value. */
  wrap(linear: number): number {
    if (linear < 0) return 0;
    const { start, end } = this.bounds();
    const d = this.state.duration;
    if (this.state.loop) {
      if (linear < end) return Math.max(linear, 0);
      const span = end - start;
      if (span <= 0) return start;
      return start + ((linear - start) % span);
    }
    return Math.min(linear, d);
  }

  /** Clock time (s) at which a given linear beat occurs, for audio scheduling. */
  timeOfLinear(linear: number): number {
    return this.anchorTime + (linear - this.anchorLinear) / this.rate;
  }

  linearNow(): number {
    if (!this.state.playing) return this.anchorLinear;
    return this.anchorLinear + (this.clock() - this.anchorTime) * this.rate;
  }

  /** Recompute state from the clock. Call once per animation frame. */
  tick(): TransportState {
    if (!this.state.playing) return this.state;
    const L = this.linearNow();
    let beat = this.wrap(L);
    let playing = true;
    if (!this.state.loop && L >= this.state.duration) {
      beat = this.state.duration;
      playing = false;
      this.anchorLinear = this.state.duration;
    }
    const countIn = L < 0 ? Math.ceil(-L) : 0;
    this.state = { ...this.state, beat, linear: L, playing, countIn };
    this.emit();
    return this.state;
  }

  private reanchor(linear: number) {
    this.anchorTime = this.clock();
    this.anchorLinear = linear;
  }

  play(countInBeats = 0) {
    if (this.state.playing) return;
    let from = this.state.beat;
    const { start, end } = this.bounds();
    if (from >= this.state.duration - 1e-6 || (this.state.loop && (from < start || from >= end))) from = this.state.loop ? start : 0;
    this.reanchor(from - countInBeats);
    this.state = { ...this.state, playing: true, beat: from, linear: from - countInBeats, countIn: countInBeats };
    this.emit();
  }

  pause() {
    if (!this.state.playing) return;
    const b = this.wrap(this.linearNow());
    this.reanchor(b);
    this.state = { ...this.state, playing: false, beat: b, linear: b, countIn: 0 };
    this.emit();
  }

  toggle() {
    if (this.state.playing) {
      this.pause();
    } else {
      this.play();
    }
  }

  seek(beat: number) {
    const b = Math.min(Math.max(beat, 0), this.state.duration);
    this.reanchor(b);
    this.state = { ...this.state, beat: b, linear: b, countIn: 0 };
    this.emit();
  }

  restart() {
    this.seek(this.state.range && this.state.loop ? this.state.range.start : 0);
  }

  setBpm(bpm: number) {
    const L = this.linearNow();
    this.state = { ...this.state, bpm: Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm))) };
    this.reanchor(L);
    this.emit();
  }

  setSpeed(speed: number) {
    const L = this.linearNow();
    this.state = { ...this.state, speed };
    this.reanchor(L);
    this.emit();
  }

  setDuration(d: number) {
    this.state = { ...this.state, duration: d, range: null };
    this.seek(Math.min(this.state.beat, d));
  }

  setLoop(loop: boolean) {
    const b = this.wrap(this.linearNow());
    this.state = { ...this.state, loop };
    this.reanchor(b);
    this.emit();
  }

  setRange(range: LoopRange | null) {
    this.state = { ...this.state, range };
    if (range && (this.state.beat < range.start || this.state.beat > range.end)) this.seek(range.start);
    else this.emit();
  }
}
