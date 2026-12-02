/**
 * Anatomical and movement checks for full-body choreography.
 *
 * These checks support human visual review; they do not replace it, and they
 * say nothing about whether the dance instruction is correct. Tolerances are
 * deliberate: human motion is not a rigid-body puzzle.
 */
import type { PatternDefinition, Role } from '../engine/types';
import { armReach, PROTRACT, type Skeleton } from './skeleton';
import { bodyAt, isHandPart, type BodyFrame } from './solve';
import type { BodyTrack, Side } from './types';
import { angleAt, cross3, dist3, distPointSeg, dot3, lerp3, sub3, yawDir, yawLeft } from './vec3';

export interface BodyIssue {
  patternId: string;
  severity: 'error' | 'warning';
  code: string;
  beat: number;
  message: string;
}

const ROLES: Role[] = ['leader', 'follower'];
const SIDES: Side[] = ['L', 'R'];
export const SAMPLE_STEP = 0.05;

function segLengths(s: Skeleton): Record<string, number> {
  const out: Record<string, number> = {};
  for (const k of SIDES) {
    out[`thigh${k}`] = dist3(s.hip[k], s.knee[k]);
    out[`shank${k}`] = dist3(s.knee[k], s.ankle[k]);
    out[`upper${k}`] = dist3(s.shoulder[k], s.elbow[k]);
    out[`fore${k}`] = dist3(s.elbow[k], s.hand[k]);
    out[`shoulderHalf${k}`] = dist3(s.chest, s.shoulder[k]);
  }
  out.spine = dist3(s.pelvis, s.chest);
  return out;
}

function expected(s: Skeleton): Record<string, number> {
  const P = s.P;
  const out: Record<string, number> = {};
  for (const k of SIDES) {
    out[`thigh${k}`] = P.thigh;
    out[`shank${k}`] = P.shank;
    out[`upper${k}`] = P.upperArm;
    out[`fore${k}`] = P.forearm + P.hand;
    out[`shoulderHalf${k}`] = P.shoulderHalf;
  }
  out.spine = P.spine;
  return out;
}

/** Hands a link binds at a beat (for double-booking checks). */
function boundHands(f: BodyFrame): Map<string, string> {
  const m = new Map<string, string>();
  for (const a of f.links) {
    if (a.weight <= 0) continue;
    if (isHandPart(a.link.leader)) m.set(`leader-${a.link.leader}`, (m.has(`leader-${a.link.leader}`) ? m.get(`leader-${a.link.leader}`) + '+' : '') + a.link.id);
    if (isHandPart(a.link.follower)) m.set(`follower-${a.link.follower}`, (m.has(`follower-${a.link.follower}`) ? m.get(`follower-${a.link.follower}`) + '+' : '') + a.link.id);
  }
  return m;
}

export function sampleBeats(total: number, step = SAMPLE_STEP): number[] {
  const out: number[] = [];
  for (let b = 0; b <= total + 1e-9; b += step) out.push(Math.round(b * 1000) / 1000);
  return out;
}

export function validateBody(p: PatternDefinition, track: BodyTrack): BodyIssue[] {
  const issues: BodyIssue[] = [];
  const add = (severity: BodyIssue['severity'], code: string, beat: number, message: string) => {
    // collapse repeats of the same code+message into the first occurrence
    if (issues.some((i) => i.code === code && i.message === message)) return;
    issues.push({ patternId: p.id, severity, code, beat, message });
  };

  if (track.patternId !== p.id) add('error', 'track-id', 0, `Track is for ${track.patternId}, not ${p.id}`);
  for (const l of track.links) {
    if (!l.keys.length) add('error', 'link-keys', l.from, `Link ${l.id} has no keys`);
    if (l.until < l.from) add('error', 'link-range', l.from, `Link ${l.id} ends before it starts`);
    for (let i = 1; i < l.keys.length; i++) if (l.keys[i].beat < l.keys[i - 1].beat) add('error', 'link-order', l.keys[i].beat, `Link ${l.id} keys out of order`);
    if (!isHandPart(l.leader) && !isHandPart(l.follower)) add('error', 'link-no-hand', l.from, `Link ${l.id} joins no hand`);
    if (!l.sourceIds.length) add('warning', 'link-unsourced', l.from, `Link ${l.id} cites no source`);
  }
  for (const r of ROLES) {
    const ks = track.torso[r] ?? [];
    for (let i = 1; i < ks.length; i++) if (ks[i].beat < ks[i - 1].beat) add('error', 'torso-order', ks[i].beat, `${r} torso keys out of order`);
  }
  const statusValues = Object.values(track.status) as string[];
  if (statusValues.some((s) => /instructor/i.test(s))) add('error', 'status', 0, 'Body layers may not claim instructor review');

  const beats = sampleBeats(p.totalBeats);
  let prev: BodyFrame | undefined;
  const yawPrev: Record<Role, number | undefined> = { leader: undefined, follower: undefined };
  for (const b of beats) {
    const f = bodyAt(p, track, b);
    for (const r of ROLES) {
      if (p.soloRoles && !p.soloRoles.includes(r)) continue;
      const s = f[r];
      const pp = prev?.[r];
      // 1. limb lengths
      const got = segLengths(s);
      const want = expected(s);
      for (const k of SIDES) {
        const sh = got[`shoulderHalf${k}`];
        if (sh < s.P.shoulderHalf - 0.002 || sh > Math.hypot(s.P.shoulderHalf, PROTRACT) + 0.01) add('error', 'limb-length', b, `${r} ${k} shoulder girdle ${sh.toFixed(3)} outside protraction range`);
      }
      for (const k of Object.keys(want)) if (!k.startsWith('shoulderHalf') && Math.abs(got[k] - want[k]) > 0.002) add('error', 'limb-length', b, `${r} ${k} length ${got[k].toFixed(3)} ≠ ${want[k].toFixed(3)}`);
      // 2. anatomical left/right: left shoulder is on the dancer's left
      const lr = sub3(s.shoulder.L, s.shoulder.R);
      if (dot3(cross3(yawDir(s.yaw.shoulders), lr), { x: 0, y: 0, z: 1 }) <= 0) add('error', 'left-right', b, `${r} shoulders swapped left/right`);
      if (dot3(sub3(s.hip.L, s.hip.R), yawLeft(s.yaw.pelvis)) <= 0) add('error', 'left-right', b, `${r} hips swapped left/right`);
      // 3. joints
      for (const k of SIDES) {
        const el = angleAt(s.shoulder[k], s.elbow[k], s.hand[k]);
        if (el < 25) add('error', 'elbow-angle', b, `${r} ${k} elbow folded too far (${el.toFixed(0)}°)`);
        const kn = angleAt(s.hip[k], s.knee[k], s.ankle[k]);
        if (kn < 95) add('error', 'knee-angle', b, `${r} ${k} knee bent unrealistically (${kn.toFixed(0)}°)`);
        // knee must bend forward (in front of the hip–ankle line, relative to the pelvis)
        const mid = lerp3(s.hip[k], s.ankle[k], 0.5);
        const kneeFwd = dot3(sub3(s.knee[k], mid), yawDir(s.yaw.pelvis));
        if (kneeFwd < -0.02) add('error', 'knee-backward', b, `${r} ${k} knee bends backward`);
        // 4. reach
        const reach = dist3(s.shoulder[k], s.hand[k]);
        if (reach > armReach(s.P) / 0.985 + 0.001) add('error', 'over-extension', b, `${r} ${k} arm longer than its segments`);
        if (s.handMiss[k] > 0.03) add('warning', 'hand-target', b, `${r} ${k} hand ${Math.round(s.handMiss[k] * 100)} cm short of its target`);
        // 5. hands through own head / own torso
        const headD = dist3(s.hand[k], s.head);
        if (headD < s.P.headR + 0.02) add('error', 'hand-head', b, `${r} ${k} hand passes through own head`);
        const torsoD = distPointSeg(s.elbow[k], s.pelvis, s.chest);
        if (torsoD < 0.07) add('error', 'arm-torso', b, `${r} ${k} elbow inside own torso`);
        const handTorso = distPointSeg(s.hand[k], s.pelvis, s.chest);
        if (handTorso < 0.08) add('error', 'arm-torso', b, `${r} ${k} hand inside own torso`);
      }
      // 6. feet attached / planted foot does not slide
      if (pp) {
        for (const k of SIDES) {
          const planted = s.ankle[k].z < s.P.ankle + 1e-4 && pp.ankle[k].z < s.P.ankle + 1e-4;
          const moved = dist3(s.ankle[k], pp.ankle[k]);
          const yawChange = Math.abs((s.toe[k].x - s.heel[k].x) * (pp.toe[k].y - pp.heel[k].y) - (s.toe[k].y - s.heel[k].y) * (pp.toe[k].x - pp.heel[k].x));
          if (planted && moved > 0.012 && yawChange < 1e-4) add('error', 'foot-slide', b, `${r} ${k} planted foot slides ${Math.round(moved * 100)} cm`);
        }
        // 7. teleport
        const jump = dist3(s.pelvis, pp.pelvis);
        if (jump > 0.15) add('error', 'teleport', b, `${r} body jumps ${Math.round(jump * 100)} cm in ${SAMPLE_STEP} beats`);
        for (const k of SIDES) {
          const hj = dist3(s.hand[k], pp.hand[k]);
          if (hj > 0.16) add('error', 'hand-jump', b, `${r} ${k} hand jumps ${Math.round(hj * 100)} cm in ${SAMPLE_STEP} beats`);
        }
      }
      // 8. rotation direction: shoulder yaw must not run against an authored rotation
      const ev = (r === 'leader' ? p.leader : p.follower).find((e) => b > e.startBeat && b <= e.beat && e.rotation !== 'none');
      const y = s.yaw.shoulders;
      if (ev && yawPrev[r] !== undefined) {
        const d = y - (yawPrev[r] as number);
        if (ev.rotation === 'cw' && d > 2.5) add('error', 'rotation-reversal', b, `${r} shoulders turn CCW during a CW turn (count ${ev.count})`);
        if (ev.rotation === 'ccw' && d < -2.5) add('error', 'rotation-reversal', b, `${r} shoulders turn CW during a CCW turn (count ${ev.count})`);
      }
      yawPrev[r] = y;
    }

    // 9. partner checks (two-dancer patterns only)
    if (!p.soloRoles) {
      const L = f.leader;
      const F = f.follower;
      const torsoGap = Math.min(distPointSeg(L.chest, F.pelvis, F.chest), distPointSeg(F.chest, L.pelvis, L.chest));
      if (torsoGap < 0.16) add('error', 'clip-bodies', b, `Torsos overlap (${Math.round(torsoGap * 100)} cm apart)`);
      else if (torsoGap < 0.22) add('warning', 'close-bodies', b, `Torsos very close (${Math.round(torsoGap * 100)} cm)`);
      const headGap = dist3(L.head, F.head);
      if (headGap < L.P.headR + F.P.headR) add('error', 'clip-heads', b, 'Heads overlap');
      for (const [a, other] of [
        [L, F],
        [F, L],
      ] as const) {
        for (const k of SIDES) {
          if (dist3(a.hand[k], other.head) < other.P.headR + 0.015) add('error', 'hand-partner-head', b, `${a.role} ${k} hand passes through the ${other.role}'s head`);
          if (distPointSeg(other.head, a.elbow[k], a.hand[k]) < other.P.headR - 0.01) add('error', 'arm-partner-head', b, `${a.role} ${k} forearm passes through the ${other.role}'s head`);
        }
      }
      // 10. connections
      const bound = boundHands(f);
      for (const [hand, ids] of bound) if (ids.includes('+')) add('error', 'hand-double-booked', b, `${hand} is in two connections at once (${ids})`);
      for (const a of f.links) {
        if (!a.connected) continue;
        const lh = isHandPart(a.link.leader);
        const fh = isHandPart(a.link.follower);
        if (lh && fh) {
          const ls = a.link.leader[0] as Side;
          const fs = a.link.follower[0] as Side;
          const gap = dist3(L.hand[ls], F.hand[fs]);
          if (gap > 0.07) add('error', 'detached-hands', b, `Connected hands ${a.link.id} are ${Math.round(gap * 100)} cm apart`);
          if (a.strain > 0.18) add('warning', 'connection-reach', b, `${a.link.id}: dancers are farther apart than the arms reach comfortably (${Math.round(a.strain * 100)} cm)`);
        } else {
          const who = lh ? L : F;
          const side = (lh ? a.link.leader : a.link.follower)[0] as Side;
          const gap = dist3(who.hand[side], a.point);
          if (gap > 0.06) add('error', 'detached-contact', b, `${who.role} ${side} hand is ${Math.round(gap * 100)} cm from its contact (${a.link.id})`);
        }
        if (prev) {
          const pa = prev.links.find((x) => x.link.id === a.link.id && x.connected);
          if (pa && dist3(pa.point, a.point) > 0.15) add('error', 'connection-jump', b, `Connection ${a.link.id} jumps ${Math.round(dist3(pa.point, a.point) * 100)} cm`);
        }
      }
    }
    prev = f;
  }
  return issues;
}
