import { wrap180 } from '../engine/geometry';
import { connectionAt } from '../engine/sampler';
import type { Foot, PatternDefinition, Role, StepEvent, TravelDir } from '../engine/types';

export const footName = (f: Foot) => (f === 'L' ? 'Left' : 'Right');
export const roleName = (r: Role) => (r === 'leader' ? 'Leader' : 'Follower');

/** Facing in words, relative to the slot (screen-independent). */
export function facingText(angle: number): string {
  const a = wrap180(angle);
  const near = (t: number, tol = 20) => Math.abs(wrap180(a - t)) <= tol;
  if (near(0)) return 'Along the slot → follower’s start end';
  if (near(180) || near(-180)) return 'Along the slot → leader’s start end';
  if (near(90)) return 'Across the slot (leader’s start-left side)';
  if (near(-90)) return 'Across the slot (leader’s start-right side)';
  if (a > 0 && a < 90) return 'Diagonal: follower’s end / leader’s left side';
  if (a >= 90) return 'Diagonal: leader’s end / leader’s left side';
  if (a < 0 && a > -90) return 'Diagonal: follower’s end / leader’s right side';
  return 'Diagonal: leader’s end / leader’s right side';
}

export function rotationText(e: StepEvent): string {
  const bodyD = e.bodyAngleTo - e.bodyAngleFrom;
  const footD = e.footAngleTo - e.footAngleFrom;
  if (e.rotation === 'none' || (Math.abs(bodyD) < 1 && Math.abs(footD) < 1)) return '—';
  const dirText = (d: number) => (d < 0 ? 'clockwise (CW)' : 'counter-clockwise (CCW)');
  if (Math.abs(bodyD) < 1) {
    // Foot-only change: a turnout or a swivel of the toes, not a body turn.
    const deg = Math.round(Math.abs(footD));
    if (deg <= 30) return `Toes angle ~${deg}° (turnout) — body does not turn`;
    return `Foot swivels ${deg}° ${dirText(footD)} — body does not turn`;
  }
  const deg = Math.round(Math.abs(bodyD));
  const frac = deg === 90 ? '¼ turn' : deg === 180 ? '½ turn' : deg === 270 ? '¾ turn' : deg === 360 ? 'full turn' : `${deg}°`;
  return `${frac} ${dirText(bodyD)}`;
}

export const DIR_TEXT: Record<TravelDir, string> = {
  forward: 'Forward',
  back: 'Back',
  'side-left': 'Side, to own left',
  'side-right': 'Side, to own right',
  'in-place': 'In place',
  'forward-diagonal-left': 'Forward-diagonal left',
  'forward-diagonal-right': 'Forward-diagonal right',
  'back-diagonal-left': 'Back-diagonal left',
  'back-diagonal-right': 'Back-diagonal right',
  cross: 'Crosses in front',
  turning: 'Turning',
};

export function weightText(e: StepEvent): string {
  if (e.action === 'hold') return `Hold — weight stays on ${footName(e.foot).toLowerCase()}`;
  if (e.action === 'pivot') return `Pivot on ${footName(e.foot).toLowerCase()} (weighted)`;
  if (e.action === 'touch' || e.action === 'tap') return 'Touch only — no weight';
  if (e.weight === 'partial') return 'Partial weight';
  return `Full weight → ${footName(e.foot).toLowerCase()}`;
}

export function supportingFoot(e: StepEvent): string {
  if (e.action === 'pivot' || e.action === 'hold') return footName(e.foot);
  return footName(e.foot === 'L' ? 'R' : 'L');
}

export interface CountRow {
  e: StepEvent;
  count: string;
  moving: string;
  supporting: string;
  direction: string;
  placement: string;
  weight: string;
  facing: string;
  rotation: string;
  connection: string;
  instruction: string;
}

export function countRows(p: PatternDefinition, role: Role): CountRow[] {
  const events = role === 'leader' ? p.leader : p.follower;
  return events.map((e) => {
    const c = connectionAt(p, e.beat - 0.01);
    return {
      e,
      count: e.count,
      moving: e.action === 'hold' || e.action === 'pivot' ? '—' : footName(e.foot),
      supporting: supportingFoot(e),
      direction: DIR_TEXT[e.direction],
      placement: e.placement,
      weight: weightText(e),
      facing: facingText(e.bodyAngleTo),
      rotation: rotationText(e),
      connection: [c ? `${c.kind === 'neutral' ? 'connected' : c.kind} (${c.hold})` : '', e.cue ?? ''].filter(Boolean).join(' · '),
      instruction: e.instruction,
    };
  });
}

/** Net rotation of a role over the whole pattern. */
export function netRotation(p: PatternDefinition, role: Role): number {
  const st = role === 'leader' ? p.start.leader : p.start.follower;
  const en = role === 'leader' ? p.end.leader : p.end.follower;
  return en.body - st.body;
}

export function netRotationText(p: PatternDefinition, role: Role): string {
  const d = netRotation(p, role);
  if (Math.abs(d) < 1) return 'No rotation';
  return `${Math.round(Math.abs(d))}° ${d > 0 ? 'CCW' : 'CW'}`;
}

export function endsText(p: PatternDefinition): string {
  const ls = p.start.leader;
  const le = p.end.leader;
  const cx = (d: typeof ls) => (d.L.pos.x + d.R.pos.x) / 2;
  if (Math.abs(cx(le) - cx(ls)) < 0.4) return 'Same ends (each dancer finishes at their own end)';
  return 'Ends swapped (dancers finish at the opposite ends)';
}
