/**
 * Choreography validators. These catch DATA mistakes (teleporting feet,
 * stepping onto a foot that already carries weight, missing counts, rotation
 * that jumps). They cannot tell whether the dance instruction itself is
 * correct — that needs a qualified human instructor.
 */
import { dist } from './geometry';
import type { DancerState, Foot, PatternBoundary, PatternDefinition, Role, StepEvent, ValidationIssue } from './types';

const EPS = 1e-3;
/** A single foot never travels further than this in one count (a travelling walk moves the foot ~2× the stride). */
export const MAX_STEP = 1.1;
/** Feet of one dancer never end further apart than this. */
export const MAX_STANCE = 0.85;

function same(a: number, b: number, eps = EPS) {
  return Math.abs(a - b) <= eps;
}

function startOf(p: PatternDefinition, role: Role): DancerState {
  return role === 'leader' ? p.start.leader : p.start.follower;
}
function endOf(p: PatternDefinition, role: Role): DancerState {
  return role === 'leader' ? p.end.leader : p.end.follower;
}

export function validatePattern(p: PatternDefinition): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const err = (code: string, message: string) => issues.push({ patternId: p.id, severity: 'error', code, message });
  const warn = (code: string, message: string) => issues.push({ patternId: p.id, severity: 'warning', code, message });

  // Rhythm sanity
  const beats = p.rhythm.map((r) => r.beat);
  for (let i = 1; i < beats.length; i++) if (beats[i] <= beats[i - 1]) err('rhythm-order', `Rhythm slot ${p.rhythm[i].label} is not after ${p.rhythm[i - 1].label}`);
  if (beats.length && !same(beats[beats.length - 1], p.totalBeats)) err('rhythm-end', `Rhythm ends at ${beats[beats.length - 1]} but pattern is ${p.totalBeats} beats`);

  const roles: Role[] = p.soloRoles ?? ['leader', 'follower'];
  for (const role of roles) {
    const events = role === 'leader' ? p.leader : p.follower;
    const start = startOf(p, role);
    const state = structuredClone(start);
    let prevBeat = 0;
    if (!events.length) err('empty', `${role} has no events`);

    events.forEach((e: StepEvent, i) => {
      const tag = `${role} count ${e.count} (beat ${e.beat})`;
      if (e.role !== role) err('role', `${tag}: event is tagged ${e.role}`);
      if (e.beat <= 0 || e.beat > p.totalBeats + EPS) err('duration', `${tag}: outside pattern duration 0–${p.totalBeats}`);
      if (e.startBeat < prevBeat - EPS) err('overlap', `${tag}: starts before the previous count lands`);
      if (e.startBeat > e.beat + EPS) err('timing', `${tag}: starts after it lands`);
      if (e.transferBeat > e.beat + EPS || e.transferBeat < e.startBeat - EPS) err('transfer', `${tag}: weight transfer outside its movement window`);
      if (i > 0 && e.beat <= events[i - 1].beat) err('order', `${tag}: not after previous event`);

      // Foot identity / continuity (no teleporting)
      const cur = state[e.foot as Foot];
      if (dist(cur.pos, e.from) > EPS) err('teleport', `${tag}: ${e.foot} foot starts at (${e.from.x},${e.from.y}) but was at (${cur.pos.x},${cur.pos.y})`);
      if (!same(cur.angle, e.footAngleFrom, 0.05)) err('foot-angle-jump', `${tag}: ${e.foot} foot angle jumps from ${cur.angle} to ${e.footAngleFrom}`);
      if (!same(state.body, e.bodyAngleFrom, 0.05)) err('body-angle-jump', `${tag}: torso angle jumps from ${state.body} to ${e.bodyAngleFrom}`);
      const travel = dist(e.from, e.to);
      if (travel > MAX_STEP) err('step-too-long', `${tag}: foot travels ${travel.toFixed(2)} m in one count`);

      // Supporting-foot logic
      const weightOnMoving = e.foot === 'R' ? state.weightR : 1 - state.weightR;
      if ((e.action === 'step' || e.action === 'touch' || e.action === 'tap') && weightOnMoving > 0.75) {
        err('weighted-foot-moves', `${tag}: ${e.foot} foot moves while carrying ${(weightOnMoving * 100).toFixed(0)}% of the weight`);
      }
      if ((e.action === 'pivot' || e.action === 'hold') && travel > EPS) err('pivot-moves', `${tag}: ${e.action} should not change position`);
      if (e.action === 'pivot' && weightOnMoving < 0.25) warn('pivot-unweighted', `${tag}: pivot on a foot with little weight`);

      // Rotation continuity
      const dBody = e.bodyAngleTo - e.bodyAngleFrom;
      const dFoot = e.footAngleTo - e.footAngleFrom;
      for (const [d, what] of [
        [dBody, 'torso'],
        [dFoot, 'foot'],
      ] as const) {
        if (Math.abs(d) < 0.01) continue;
        if (e.rotation === 'none') err('rotation-missing', `${tag}: ${what} rotates ${d.toFixed(0)}° but rotation is 'none'`);
        if (e.rotation === 'ccw' && d < -0.01 && what === 'torso') err('rotation-direction', `${tag}: torso marked CCW but turns CW`);
        if (e.rotation === 'cw' && d > 0.01 && what === 'torso') err('rotation-direction', `${tag}: torso marked CW but turns CCW`);
        const span = Math.max(e.beat - e.startBeat, 0.25);
        if (Math.abs(d) / span > (what === 'torso' ? 400 : 720)) err('rotation-too-fast', `${tag}: ${what} rotates ${Math.abs(d).toFixed(0)}° in ${span} beats`);
      }

      // advance
      state[e.foot] = { pos: e.to, angle: e.footAngleTo };
      state.body = e.bodyAngleTo;
      if (e.action === 'step' || e.action === 'replace') {
        if (e.weight === 'full') state.weightR = e.foot === 'R' ? 1 : 0;
        else if (e.weight === 'partial') state.weightR = 0.5;
      }
      if (dist(state.L.pos, state.R.pos) > MAX_STANCE) warn('wide-stance', `${tag}: feet ${dist(state.L.pos, state.R.pos).toFixed(2)} m apart`);
      prevBeat = e.beat;
    });

    // Every subdivision present
    for (const slot of p.rhythm) {
      if (!events.some((e) => same(e.beat, slot.beat))) err('missing-count', `${role} has nothing on count ${slot.label} (beat ${slot.beat})`);
      const e = events.find((ev) => same(ev.beat, slot.beat));
      if (e && e.count !== slot.label) err('count-label', `${role} beat ${slot.beat} labelled "${e.count}" but rhythm says "${slot.label}"`);
    }
    for (const e of events) if (e.action !== 'pivot' && !p.rhythm.some((r) => same(r.beat, e.beat))) err('off-rhythm', `${role} count ${e.count} at beat ${e.beat} is not a rhythm slot`);

    // End state matches the declared end
    const end = endOf(p, role);
    for (const f of ['L', 'R'] as Foot[]) {
      if (dist(state[f].pos, end[f].pos) > 0.01) err('end-mismatch', `${role} ${f} foot ends at (${state[f].pos.x},${state[f].pos.y}) but end state says (${end[f].pos.x},${end[f].pos.y})`);
    }
    if (!same(state.weightR, end.weightR, 0.01)) err('end-weight', `${role} ends with weightR ${state.weightR} but end state says ${end.weightR}`);
  }

  // Both roles in sync (same rhythm, same duration)
  if (!p.soloRoles) {
    const lb = p.leader.map((e) => e.beat).join(',');
    const fb = p.follower.map((e) => e.beat).join(',');
    if (lb !== fb) warn('role-sync', `Leader beats [${lb}] differ from follower beats [${fb}]`);
  }

  // Connection timeline inside duration
  for (const c of p.connection) {
    if (c.beat < 0 || c.until > p.totalBeats + EPS || c.until <= c.beat) err('connection-range', `Connection ${c.kind} ${c.beat}–${c.until} outside pattern`);
  }

  // Status honesty
  if (p.status === 'Instructor-reviewed') err('status', 'No human instructor has reviewed this pattern; status must not be Instructor-reviewed.');
  if (p.level >= 2 && p.sources.length < 2) warn('sources', 'Core pattern has fewer than two sources');

  return issues;
}

export interface Compatibility {
  ok: boolean;
  problems: string[];
  notes: string[];
}

/**
 * Can pattern `b` follow pattern `a`? Checks free feet, hand hold and the
 * follower's position once `b` is transformed onto `a`'s ending leader frame.
 */
export function compatible(aEnd: PatternBoundary, bStart: PatternBoundary): Compatibility {
  const problems: string[] = [];
  const notes: string[] = [];
  if (aEnd.leaderFree !== bStart.leaderFree) problems.push(`Leader ends free on ${aEnd.leaderFree} but next pattern starts with ${bStart.leaderFree}`);
  if (aEnd.followerFree !== bStart.followerFree) problems.push(`Follower ends free on ${aEnd.followerFree} but next pattern starts with ${bStart.followerFree}`);
  if (aEnd.relation !== bStart.relation) problems.push(`Ends in ${aEnd.relation} position but next starts in ${bStart.relation}`);
  if (aEnd.hold !== bStart.hold) notes.push(`Hand hold changes ${aEnd.hold} → ${bStart.hold}; make the hand change during the anchor.`);
  return { ok: problems.length === 0, problems, notes };
}
