/**
 * Deterministic sampler: given a pattern and a beat, return the exact pose of
 * both dancers. Pure functions only — the same input always yields the same
 * pose, which is what makes step mode, scrubbing, contact sheets and print
 * agree with the animation.
 */
import { arcPoint, clamp, easeInOut, easeOut, lerp, lerpVec } from './geometry';
import type { ConnectionEvent, DancerState, Foot, PatternDefinition, Role, StepEvent, Vec } from './types';

export interface FootPose {
  pos: Vec;
  angle: number;
  /** 0..1 share of the dancer's weight on this foot. */
  weight: number;
  moving: boolean;
  /** The event currently moving this foot, if any. */
  event?: StepEvent;
}

export interface DancerPose {
  role: Role;
  L: FootPose;
  R: FootPose;
  body: number;
  center: Vec;
  weightR: number;
  /** Most recent landed event (for labels), or undefined at the start. */
  lastEvent?: StepEvent;
  /** Event in progress or the next one to land. */
  activeEvent?: StepEvent;
}

function ease(t: number, kind: StepEvent['interpolation']): number {
  switch (kind) {
    case 'linear':
      return t;
    case 'ease-out':
      return easeOut(t);
    default:
      return easeInOut(t);
  }
}

function startStateOf(p: PatternDefinition, role: Role): DancerState {
  return role === 'leader' ? p.start.leader : p.start.follower;
}

export function eventsOf(p: PatternDefinition, role: Role): StepEvent[] {
  return role === 'leader' ? p.leader : p.follower;
}

/** Weight-on-right before event i, replayed from the start state. Memoised per pattern. */
const weightCache = new WeakMap<StepEvent[], number[]>();
function weightsBefore(events: StepEvent[], start: number): number[] {
  const hit = weightCache.get(events);
  if (hit) return hit;
  const out: number[] = [];
  let w = start;
  for (const e of events) {
    out.push(w);
    if (e.action === 'step' || e.action === 'replace') {
      if (e.weight === 'full') w = e.foot === 'R' ? 1 : 0;
      else if (e.weight === 'partial') w = 0.5;
    }
  }
  out.push(w);
  weightCache.set(events, out);
  return out;
}

export function poseAt(p: PatternDefinition, role: Role, beat: number): DancerPose {
  const start = startStateOf(p, role);
  const events = eventsOf(p, role);
  const t = clamp(beat, 0, p.totalBeats);
  const wb = weightsBefore(events, start.weightR);

  const feet: Record<Foot, FootPose> = {
    L: { pos: start.L.pos, angle: start.L.angle, weight: 1 - start.weightR, moving: false },
    R: { pos: start.R.pos, angle: start.R.angle, weight: start.weightR, moving: false },
  };
  let body = start.body;
  let weightR = start.weightR;
  let lastEvent: StepEvent | undefined;
  let activeEvent: StepEvent | undefined;

  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (t >= e.beat) {
      // landed
      feet[e.foot] = { pos: e.to, angle: e.footAngleTo, weight: 0, moving: false };
      body = e.bodyAngleTo;
      weightR = wb[i + 1];
      lastEvent = e;
      continue;
    }
    if (t > e.startBeat && t < e.beat) {
      const span = e.beat - e.startBeat;
      const raw = span > 0 ? (t - e.startBeat) / span : 1;
      const k = ease(raw, e.interpolation);
      let pos: Vec;
      if (e.interpolation === 'arc-left') pos = arcPoint(e.from, e.to, k, 1);
      else if (e.interpolation === 'arc-right') pos = arcPoint(e.from, e.to, k, -1);
      else pos = lerpVec(e.from, e.to, k);
      feet[e.foot] = { pos, angle: lerp(e.footAngleFrom, e.footAngleTo, k), weight: 0, moving: e.action !== 'hold', event: e };
      body = lerp(e.bodyAngleFrom, e.bodyAngleTo, k);
      // Weight shifts during the final 45% of the movement window, ending at transferBeat.
      const tb = Math.min(e.transferBeat, e.beat);
      const ws = e.startBeat + (tb - e.startBeat) * 0.55;
      const wk = tb > ws ? clamp((t - ws) / (tb - ws), 0, 1) : t >= tb ? 1 : 0;
      weightR = lerp(wb[i], wb[i + 1], easeInOut(wk));
      activeEvent = e;
    } else if (!activeEvent) {
      activeEvent = e;
    }
    break;
  }
  feet.R.weight = weightR;
  feet.L.weight = 1 - weightR;
  const center = lerpVec(feet.L.pos, feet.R.pos, 0.5 + (weightR - 0.5) * 0.6);
  return { role, L: feet.L, R: feet.R, body, center, weightR, lastEvent, activeEvent };
}

export function connectionAt(p: PatternDefinition, beat: number): ConnectionEvent | undefined {
  let found: ConnectionEvent | undefined;
  for (const c of p.connection) {
    if (beat >= c.beat && beat < c.until) found = c;
  }
  if (!found && p.connection.length) {
    // at the very end, keep the last phase
    const last = p.connection[p.connection.length - 1];
    if (beat >= last.beat) found = last;
  }
  return found;
}

/** Discrete step-mode stops: the start state plus every rhythm slot. */
export function stopsOf(p: PatternDefinition): { label: string; beat: number }[] {
  return [{ label: 'Start', beat: 0 }, ...p.rhythm.map((r) => ({ label: r.label, beat: r.beat }))];
}

/** Index of the stop at or before `beat`. */
export function stopIndexAt(p: PatternDefinition, beat: number): number {
  const stops = stopsOf(p);
  let idx = 0;
  for (let i = 0; i < stops.length; i++) if (beat + 1e-6 >= stops[i].beat) idx = i;
  return idx;
}

/** The event (for one role) that lands exactly on a rhythm beat. */
export function eventAtBeat(p: PatternDefinition, role: Role, beat: number): StepEvent | undefined {
  return eventsOf(p, role).find((e) => Math.abs(e.beat - beat) < 1e-6);
}

/** All landing points up to `beat` (for the numbered trail). */
export function trailUntil(p: PatternDefinition, role: Role, beat: number): StepEvent[] {
  return eventsOf(p, role).filter((e) => e.beat <= beat + 1e-6 && e.action !== 'hold');
}

/** Upcoming landing points after `beat`, limited to `n`. */
export function upcoming(p: PatternDefinition, role: Role, beat: number, n = 2): StepEvent[] {
  return eventsOf(p, role)
    .filter((e) => e.beat > beat + 1e-6 && e.action !== 'hold' && e.action !== 'pivot')
    .slice(0, n);
}

/** All points visited by any foot of either role (for fit-to-view). */
export function allPoints(p: PatternDefinition): Vec[] {
  const pts: Vec[] = [];
  for (const s of [p.start.leader, p.start.follower, p.end.leader, p.end.follower]) pts.push(s.L.pos, s.R.pos);
  for (const e of [...p.leader, ...p.follower]) {
    pts.push(e.from, e.to);
    if (e.interpolation === 'arc-left' || e.interpolation === 'arc-right') {
      pts.push(arcPoint(e.from, e.to, 0.5, e.interpolation === 'arc-left' ? 1 : -1));
    }
  }
  return pts;
}
