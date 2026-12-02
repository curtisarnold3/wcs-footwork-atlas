/**
 * Articulated stick-figure skeleton: proportions and the lower-body/torso
 * solve. Arms are solved in solve.ts once partner contacts are known.
 *
 * Proportions are fractions of standing height H (standard anthropometric
 * segment ratios, rounded). Both roles use the same default height: colours
 * and figures represent dance ROLES, not gender or body type.
 */
import type { DancerPose } from '../engine/sampler';
import type { Role } from '../engine/types';
import { add3, frame3, mul3, twoBoneIK, UP, v3, yawDir, yawLeft, type V3 } from './vec3';
import type { HeightLevel, Side } from './types';

export interface Proportions {
  H: number;
  ankle: number; // ankle height
  thigh: number;
  shank: number;
  pelvisUp: number; // pelvis centre above the hip joints
  hipHalf: number; // half distance between hip joints
  spine: number; // pelvis centre → shoulder centre
  neck: number; // shoulder centre → base of the skull
  headR: number; // head radius
  headUp: number; // shoulder centre → head centre
  shoulderHalf: number;
  upperArm: number;
  forearm: number; // elbow → wrist
  hand: number; // wrist → grip point
  footBack: number; // ankle → heel (along the foot)
  footFwd: number; // ankle → toe
  ankleBack: number; // footprint origin → ankle (along the foot)
}

export function proportions(H = 1.72): Proportions {
  return {
    H,
    ankle: 0.039 * H,
    thigh: 0.245 * H,
    shank: 0.246 * H,
    pelvisUp: 0.02 * H,
    hipHalf: 0.05 * H,
    spine: 0.268 * H,
    neck: 0.045 * H,
    headR: 0.064 * H,
    headUp: 0.118 * H,
    shoulderHalf: 0.105 * H,
    upperArm: 0.186 * H,
    forearm: 0.146 * H,
    hand: 0.06 * H, // wrist → centre of the grip
    footBack: 0.04 * H,
    footFwd: 0.11 * H,
    ankleBack: 0.035 * H,
  };
}

export const DEFAULT_HEIGHT: Record<Role, number> = { leader: 1.72, follower: 1.72 };

/** Height (z, metres) of a named hand level for a dancer of height H. */
export function levelZ(level: HeightLevel, H: number, followerH = H): number {
  switch (level) {
    case 'low':
      return 0.5 * H;
    case 'waist':
      return 0.6 * H;
    case 'mid':
      return 0.655 * H;
    case 'chest':
      return 0.71 * H;
    case 'shoulder':
      return 0.8 * H;
    case 'raised':
      return 0.94 * followerH;
    case 'overhead':
      return followerH + 0.1;
  }
}

export interface Skeleton {
  role: Role;
  P: Proportions;
  /** Yaw angles (degrees, unwrapped) of each body part. */
  yaw: { body: number; shoulders: number; pelvis: number; head: number };
  lean: number;
  pelvis: V3;
  chest: V3; // shoulder centre
  neck: V3;
  head: V3;
  hip: Record<Side, V3>;
  knee: Record<Side, V3>;
  ankle: Record<Side, V3>;
  heel: Record<Side, V3>;
  toe: Record<Side, V3>;
  shoulder: Record<Side, V3>;
  elbow: Record<Side, V3>;
  wrist: Record<Side, V3>;
  hand: Record<Side, V3>;
  /** Foot that carries (most of) the weight. */
  support: Side | 'both';
  weightR: number;
  /** Desired vs reached hand target distance (metres), for validation. */
  handMiss: Record<Side, number>;
}

export interface TorsoSample {
  shoulders: number;
  pelvis: number;
  head: number;
  lean: number;
  flex: number;
}

const SIDES: Side[] = ['L', 'R'];

/**
 * Lower body + torso from the footwork pose. Arms are placed at rest; solve.ts
 * replaces them with IK toward hand targets.
 * `progress` gives the in-flight fraction of a moving foot (0..1) for the lift arc.
 */
export function solveBase(pose: DancerPose, torso: TorsoSample, P: Proportions, progress: Record<Side, number>, centre = pose.center): Skeleton {
  const yawBody = pose.body;
  const yawSh = yawBody + torso.shoulders;
  const yawPel = yawBody + torso.pelvis;
  const yawHead = yawSh + torso.head;

  // Feet: ankle sits behind the footprint origin along the foot direction.
  const ankle = {} as Record<Side, V3>;
  const heel = {} as Record<Side, V3>;
  const toe = {} as Record<Side, V3>;
  for (const s of SIDES) {
    const f = pose[s];
    const d = yawDir(f.angle);
    const lift = f.moving && f.event && f.event.action !== 'pivot' && f.event.action !== 'hold' ? 0.045 * Math.sin(Math.PI * progress[s]) : 0;
    const base = v3(f.pos.x - d.x * P.ankleBack, f.pos.y - d.y * P.ankleBack, P.ankle + lift);
    ankle[s] = base;
    heel[s] = add3(base, add3(mul3(d, -P.footBack), v3(0, 0, -P.ankle + lift * 0.4)));
    toe[s] = add3(base, add3(mul3(d, P.footFwd), v3(0, 0, -P.ankle + lift * 0.2)));
  }

  // Pelvis: horizontally at the weighted centre; height limited by leg reach.
  const legLen = P.thigh + P.shank;
  const leftP = yawLeft(yawPel);
  let hipZ = P.ankle + legLen * (0.985 - 0.06 * torso.flex);
  const c = centre;
  for (const s of SIDES) {
    const hj = { x: c.x + leftP.x * P.hipHalf * (s === 'L' ? 1 : -1), y: c.y + leftP.y * P.hipHalf * (s === 'L' ? 1 : -1) };
    const dh = Math.hypot(ankle[s].x - hj.x, ankle[s].y - hj.y);
    const maxDz = Math.sqrt(Math.max(0, (legLen * 0.992) ** 2 - dh * dh));
    hipZ = Math.min(hipZ, ankle[s].z + maxDz);
  }
  const hip = {} as Record<Side, V3>;
  for (const s of SIDES) {
    hip[s] = v3(c.x + leftP.x * P.hipHalf * (s === 'L' ? 1 : -1), c.y + leftP.y * P.hipHalf * (s === 'L' ? 1 : -1), hipZ);
  }
  const pelvis = v3(c.x, c.y, hipZ + P.pelvisUp);

  // Knees: two-bone IK, bending toward the toes (and very slightly outward).
  const knee = {} as Record<Side, V3>;
  for (const s of SIDES) {
    const fd = yawDir(pose[s].angle);
    const pd = yawDir(yawPel);
    const pole = add3(add3(fd, pd), mul3(yawLeft(yawPel), s === 'L' ? 0.15 : -0.15));
    const r = twoBoneIK(hip[s], ankle[s], P.thigh, P.shank, pole);
    knee[s] = r.mid;
    ankle[s] = r.end;
  }

  // Torso: spine leans about the shoulder-line's lateral axis.
  const leanRad = (torso.lean * Math.PI) / 180;
  const fwdSh = yawDir(yawSh);
  const spineDir = add3(mul3(UP, Math.cos(leanRad)), mul3(fwdSh, Math.sin(leanRad)));
  const chest = add3(pelvis, mul3(spineDir, P.spine));
  const neck = add3(chest, mul3(spineDir, P.neck));
  const head = add3(chest, mul3(spineDir, P.headUp));
  const leftSh = yawLeft(yawSh);
  const shoulder = {
    L: add3(chest, mul3(leftSh, P.shoulderHalf)),
    R: add3(chest, mul3(leftSh, -P.shoulderHalf)),
  };

  // Rest arms (replaced by solve.ts)
  const elbow = {} as Record<Side, V3>;
  const wrist = {} as Record<Side, V3>;
  const hand = {} as Record<Side, V3>;
  for (const s of SIDES) {
    const sign = s === 'L' ? 1 : -1;
    elbow[s] = add3(shoulder[s], frame3(yawSh, 0.02, 0.03 * sign, -P.upperArm));
    wrist[s] = add3(elbow[s], frame3(yawSh, 0.08, 0.01 * sign, -P.forearm * 0.95));
    hand[s] = add3(wrist[s], frame3(yawSh, 0.02, 0, -P.hand));
  }

  return {
    role: pose.role,
    P,
    yaw: { body: yawBody, shoulders: yawSh, pelvis: yawPel, head: yawHead },
    lean: torso.lean,
    pelvis,
    chest,
    neck,
    head,
    hip,
    knee,
    ankle,
    heel,
    toe,
    shoulder,
    elbow,
    wrist,
    hand,
    support: pose.weightR > 0.8 ? 'R' : pose.weightR < 0.2 ? 'L' : 'both',
    weightR: pose.weightR,
    handMiss: { L: 0, R: 0 },
  };
}

/** Elbow pole: down and out for low hands, out and back for raised hands. */
function elbowPole(sk: Skeleton, s: Side, target: V3): V3 {
  const sign = s === 'L' ? 1 : -1;
  const out = mul3(yawLeft(sk.yaw.shoulders), sign);
  const back = mul3(yawDir(sk.yaw.shoulders), -1);
  const rise = Math.max(0, Math.min(1, (target.z - sk.shoulder[s].z + 0.05) / 0.35));
  const down = v3(0, 0, -1);
  return add3(add3(mul3(down, 1 - 0.8 * rise), mul3(out, 0.55 + 0.45 * rise)), mul3(back, 0.25 + 0.1 * rise));
}

/** Place one arm so the grip point reaches `target` (clamped to reach). */
export function solveArm(sk: Skeleton, s: Side, target: V3): void {
  const P = sk.P;
  const fore = P.forearm + P.hand;
  // Shoulder protraction: when reaching beyond the arm, the shoulder girdle
  // slides up to PROTRACT metres toward the target (as real shoulders do).
  const d = Math.hypot(target.x - sk.shoulder[s].x, target.y - sk.shoulder[s].y, target.z - sk.shoulder[s].z);
  const extra = Math.max(0, Math.min(PROTRACT, d - armReach(P)));
  if (extra > 0) {
    // forward-only slide (scapular protraction), never inward across the chest
    const fwd = yawDir(sk.yaw.shoulders);
    const toward = (target.x - sk.shoulder[s].x) * fwd.x + (target.y - sk.shoulder[s].y) * fwd.y;
    if (toward > 0) sk.shoulder[s] = add3(sk.shoulder[s], mul3(fwd, extra * Math.min(1, toward / d)));
  }
  const r = twoBoneIK(sk.shoulder[s], target, P.upperArm, fore, elbowPole(sk, s, target));
  sk.elbow[s] = r.mid;
  sk.hand[s] = r.end;
  const k = P.forearm / fore;
  sk.wrist[s] = add3(r.mid, mul3({ x: r.end.x - r.mid.x, y: r.end.y - r.mid.y, z: r.end.z - r.mid.z }, k));
  sk.handMiss[s] = Math.hypot(target.x - r.end.x, target.y - r.end.y, target.z - r.end.z);
}

/** Maximum shoulder-girdle protraction toward a reaching hand (metres). */
export const PROTRACT = 0.05;

/** Maximum comfortable reach from shoulder to grip point. */
export function armReach(P: Proportions): number {
  return (P.upperArm + P.forearm + P.hand) * 0.985;
}
