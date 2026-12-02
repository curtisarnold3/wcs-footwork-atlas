/**
 * bodyAt(): the full-body equivalent of poseAt(). A pure function of
 * (pattern, track, beat) — so scrubbing, step mode, every camera, contact
 * sheets and printouts all agree with the animation.
 *
 * Order of solving:
 *  1. Footwork pose for each role (existing engine, authoritative).
 *  2. Torso keys → pelvis, spine, shoulders, head (skeleton.ts).
 *  3. Active partner links → contact points; joined hands are placed at one
 *     shared point that both arms can reach.
 *  4. Free hands → rest targets. Arms solved with two-bone IK.
 */
import { clamp, easeInOut } from '../engine/geometry';
import { poseAt } from '../engine/sampler';
import type { PatternDefinition, Role } from '../engine/types';
import { armReach, DEFAULT_HEIGHT, PROTRACT, levelZ, proportions, solveArm, solveBase, type Skeleton, type TorsoSample } from './skeleton';
import type { BodyTrack, ContactPart, FreeKey, HandLink, LinkKey, Side, TorsoKey } from './types';
import { add3, dist3, frame3, lerp3, mul3, norm3, sub3, v3, yawDir, yawLeft, type V3 } from './vec3';

export interface ActiveLink {
  link: HandLink;
  /** Shared contact point (world). */
  point: V3;
  /** 0 = hands at rest, 1 = in contact. Between = establishing / releasing. */
  weight: number;
  connected: boolean;
  /** Metres the ideal contact point had to move so both arms could reach it. */
  strain: number;
  phase: 'approach' | 'connected' | 'depart';
}

export interface BodyFrame {
  beat: number;
  leader: Skeleton;
  follower: Skeleton;
  links: ActiveLink[];
}

const ROLES: Role[] = ['leader', 'follower'];
const SIDES: Side[] = ['L', 'R'];

// ---------------------------------------------------------------- sampling

function sampleNum<K extends string>(keys: Partial<Record<K, number>>[] & { beat: number }[], prop: K, beat: number, dflt: number): number {
  const ks = (keys as ({ beat: number } & Partial<Record<K, number>>)[]).filter((k) => k[prop] !== undefined);
  if (!ks.length) return dflt;
  if (beat <= ks[0].beat) return ks[0][prop] as number;
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i];
    const b = ks[i + 1];
    if (beat >= a.beat && beat <= b.beat) {
      const t = b.beat > a.beat ? (beat - a.beat) / (b.beat - a.beat) : 1;
      return (a[prop] as number) + ((b[prop] as number) - (a[prop] as number)) * easeInOut(t);
    }
  }
  return ks[ks.length - 1][prop] as number;
}

export function sampleTorso(keys: TorsoKey[], beat: number): TorsoSample {
  return {
    shoulders: sampleNum(keys, 'shoulders', beat, 0),
    pelvis: sampleNum(keys, 'pelvis', beat, 0),
    head: sampleNum(keys, 'head', beat, 0),
    lean: sampleNum(keys, 'lean', beat, 0),
    flex: sampleNum(keys, 'flex', beat, 0.25),
  };
}

/** In-flight fraction of each moving foot (for the lift arc). */
function footProgress(p: PatternDefinition, role: Role, beat: number): Record<Side, number> {
  const out: Record<Side, number> = { L: 0, R: 0 };
  const evs = role === 'leader' ? p.leader : p.follower;
  for (const e of evs) {
    if (beat > e.startBeat && beat < e.beat) out[e.foot] = (beat - e.startBeat) / Math.max(1e-6, e.beat - e.startBeat);
  }
  return out;
}

/**
 * Body centre that travels smoothly across a whole step. The footwork engine
 * shifts weight late in each step (right for footprints); a pelvis has mass
 * and travels through the full movement window instead.
 */
function bodyCentre(p: PatternDefinition, role: Role, t: number, fallback: { x: number; y: number }) {
  const evs = role === 'leader' ? p.leader : p.follower;
  const e = evs.find((x) => t > x.startBeat && t < x.beat && (x.action === 'step' || x.action === 'replace'));
  if (!e) return fallback;
  const a = poseAt(p, role, e.startBeat).center;
  const b = poseAt(p, role, e.beat).center;
  const k = (1 - Math.cos(Math.PI * ((t - e.startBeat) / Math.max(1e-6, e.beat - e.startBeat)))) / 2;
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}

// ---------------------------------------------------------------- contacts

function partSide(part: ContactPart): Side {
  return part[0] as Side;
}

export function isHandPart(part: ContactPart): boolean {
  return part.endsWith('-hand');
}

/** World position of a body contact point (not a hand) on a skeleton. */
function bodyPoint(sk: Skeleton, part: ContactPart): V3 {
  const s = partSide(part);
  const sign = s === 'L' ? 1 : -1;
  const yaw = sk.yaw.shoulders;
  if (part.endsWith('scapula')) {
    // On the back, over the shoulder blade, a little below the shoulder line.
    return add3(sk.chest, frame3(yaw, -0.11, 0.075 * sign, -0.07 * sk.P.H));
  }
  // front/top of the shoulder / upper arm
  return add3(sk.shoulder[s], frame3(yaw, 0.03, 0.02 * sign, -0.05));
}

/** Contact point for one link key evaluated against the current skeletons. */
function keyPoint(key: LinkKey, link: HandLink, L: Skeleton, F: Skeleton): V3 {
  const Hm = (L.P.H + F.P.H) / 2;
  const z = levelZ(key.height, Hm, F.P.H);
  const ls = L.shoulder[partSide(link.leader)];
  const fs = F.shoulder[partSide(link.follower)];
  let p: V3;
  switch (key.anchor ?? 'between') {
    case 'follower-head':
      p = v3(F.head.x, F.head.y, z);
      break;
    case 'leader-front':
      p = add3(v3(L.chest.x, L.chest.y, z), frame3(L.yaw.shoulders, 0.32, 0, 0));
      break;
    case 'follower-front':
      p = add3(v3(F.chest.x, F.chest.y, z), frame3(F.yaw.shoulders, 0.32, 0, 0));
      break;
    default: {
      const b = key.bias ?? 0.5;
      const m = lerp3(ls, fs, b);
      p = v3(m.x, m.y, z);
    }
  }
  if (key.offset) p = add3(p, frame3(L.yaw.shoulders, key.offset[0], key.offset[1], 0));
  return p;
}

function linkIdeal(link: HandLink, beat: number, L: Skeleton, F: Skeleton): V3 {
  const ks = link.keys;
  if (beat <= ks[0].beat || ks.length === 1) return keyPoint(ks[0], link, L, F);
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i];
    const b = ks[i + 1];
    if (beat >= a.beat && beat <= b.beat) {
      const t = b.beat > a.beat ? (beat - a.beat) / (b.beat - a.beat) : 1;
      return lerp3(keyPoint(a, link, L, F), keyPoint(b, link, L, F), easeInOut(t));
    }
  }
  return keyPoint(ks[ks.length - 1], link, L, F);
}

/** Pull a point inside the reach spheres of the given shoulders. */
function reachable(p: V3, shoulders: { s: V3; r: number }[]): V3 {
  let q = p;
  for (let it = 0; it < 6; it++) {
    for (const { s, r } of shoulders) {
      const d = dist3(q, s);
      if (d > r) q = add3(s, mul3(norm3(sub3(q, s)), r));
    }
  }
  return q;
}

function linkWeight(link: HandLink, beat: number, total: number): { w: number; phase: ActiveLink['phase'] } {
  const ap = link.approach ?? 0.35;
  const dp = link.depart ?? 0.4;
  if (beat < link.from) {
    if (link.from <= 0) return { w: 1, phase: 'connected' };
    const w = clamp((beat - (link.from - ap)) / ap, 0, 1);
    return { w, phase: 'approach' };
  }
  if (beat <= link.until || link.until >= total) return { w: 1, phase: 'connected' };
  return { w: clamp(1 - (beat - link.until) / dp, 0, 1), phase: 'depart' };
}

function freeTarget(sk: Skeleton, s: Side, keys: FreeKey[] | undefined, beat: number, yawRate = 0): V3 {
  // Fast turns pull free arms in toward the body (degrees per beat → 0..1).
  const tuck = Math.min(1, Math.abs(yawRate) / 320);
  const sign = (s === 'L' ? 1 : -1) * (1 - 0.6 * tuck);
  const at = (k: FreeKey) => add3(v3(sk.pelvis.x, sk.pelvis.y, levelZ(k.height, sk.P.H)), frame3(sk.yaw.shoulders, k.at[0], k.at[1] * sign, 0));
  if (!keys || !keys.length) {
    // Relaxed default: beside and a little in front of the hip.
    return add3(v3(sk.pelvis.x, sk.pelvis.y, levelZ('low', sk.P.H)), frame3(sk.yaw.shoulders, 0.1, 0.25 * sign, 0));
  }
  if (beat <= keys[0].beat) return at(keys[0]);
  for (let i = 0; i < keys.length - 1; i++) {
    if (beat >= keys[i].beat && beat <= keys[i + 1].beat) {
      const t = (beat - keys[i].beat) / Math.max(1e-6, keys[i + 1].beat - keys[i].beat);
      return lerp3(at(keys[i]), at(keys[i + 1]), easeInOut(t));
    }
  }
  return at(keys[keys.length - 1]);
}

// ---------------------------------------------------------------- main

export function bodyAt(p: PatternDefinition, track: BodyTrack, beat: number, heights = DEFAULT_HEIGHT): BodyFrame {
  const t = clamp(beat, 0, p.totalBeats);
  const sk = {} as Record<Role, Skeleton>;
  for (const r of ROLES) {
    const pose = poseAt(p, r, t);
    sk[r] = solveBase(pose, sampleTorso(track.torso[r] ?? [], t), proportions(heights[r]), footProgress(p, r, t), bodyCentre(p, r, t, pose.center));
  }
  const L = sk.leader;
  const F = sk.follower;

  // Hand targets start at rest.
  const rate = (r: Role) => {
    const a = Math.max(0, t - 0.1);
    const b = Math.min(p.totalBeats, t + 0.1);
    return b > a ? (poseAt(p, r, b).body - poseAt(p, r, a).body) / (b - a) : 0;
  };
  const rl = rate('leader');
  const rf = rate('follower');
  const targets: Record<Role, Record<Side, V3>> = {
    leader: { L: freeTarget(L, 'L', track.free.leader?.L, t, rl), R: freeTarget(L, 'R', track.free.leader?.R, t, rl) },
    follower: { L: freeTarget(F, 'L', track.free.follower?.L, t, rf), R: freeTarget(F, 'R', track.free.follower?.R, t, rf) },
  };

  const links: ActiveLink[] = [];
  for (const link of track.links) {
    const ap = link.approach ?? 0.35;
    const dp = link.depart ?? 0.4;
    if (t < link.from - ap || (t > link.until + dp && link.until < p.totalBeats)) continue;
    const { w, phase } = linkWeight(link, t, p.totalBeats);
    const lh = isHandPart(link.leader);
    const fh = isHandPart(link.follower);
    let point: V3;
    let strain = 0;
    // While releasing, hands leave from where the contact was at the release
    // beat (they don't chase a partner who is already travelling away).
    let RL = L;
    let RF = F;
    if (phase === 'depart') {
      const tb = link.until;
      RL = solveBase(poseAt(p, 'leader', tb), sampleTorso(track.torso.leader ?? [], tb), L.P, footProgress(p, 'leader', tb), bodyCentre(p, 'leader', tb, poseAt(p, 'leader', tb).center));
      RF = solveBase(poseAt(p, 'follower', tb), sampleTorso(track.torso.follower ?? [], tb), F.P, footProgress(p, 'follower', tb), bodyCentre(p, 'follower', tb, poseAt(p, 'follower', tb).center));
    }
    if (lh && fh) {
      const ideal = linkIdeal(link, phase === 'depart' ? link.until : t, RL, RF);
      point = reachable(ideal, [
        { s: RL.shoulder[partSide(link.leader)], r: armReach(L.P) + PROTRACT },
        { s: RF.shoulder[partSide(link.follower)], r: armReach(F.P) + PROTRACT },
      ]);
      strain = dist3(ideal, point);
    } else if (lh) {
      point = bodyPoint(RF, link.follower);
    } else {
      point = bodyPoint(RL, link.leader);
    }
    const e = easeInOut(w);
    if (lh) {
      const s = partSide(link.leader);
      // grip points sit ~2 cm apart so both hands remain visible
      const own = fh ? add3(point, mul3(norm3(sub3(L.shoulder[s], point)), 0.02)) : point;
      targets.leader[s] = lerp3(targets.leader[s], own, e);
    }
    if (fh) {
      const s = partSide(link.follower);
      const own = lh ? add3(point, mul3(norm3(sub3(F.shoulder[s], point)), 0.02)) : point;
      targets.follower[s] = lerp3(targets.follower[s], own, e);
    }
    links.push({ link, point, weight: w, connected: w >= 1 && t >= link.from - 1e-6, strain, phase });
  }

  for (const r of ROLES) for (const s of SIDES) solveArm(sk[r], s, targets[r][s]);
  return { beat: t, leader: L, follower: F, links };
}

// ---------------------------------------------------------------- helpers for UI

/** Body-centre horizontal position (for trails / follow cameras). */
export function centreOf(s: Skeleton): V3 {
  return v3(s.pelvis.x, s.pelvis.y, 0);
}

/** Forward unit vector of the shoulder line. */
export function shoulderForward(s: Skeleton): V3 {
  return yawDir(s.yaw.shoulders);
}

export function shoulderLeft(s: Skeleton): V3 {
  return yawLeft(s.yaw.shoulders);
}
