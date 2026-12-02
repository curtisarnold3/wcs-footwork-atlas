/**
 * Minimal 3D vector maths for the full-body engine.
 *
 * WORLD FRAME (extends the existing 2D floor frame, never mirrored):
 *  - x: along the slot (+x toward the follower's home end)  — same as the floor
 *  - y: across the slot (+y = left of a dancer facing +x)   — same as the floor
 *  - z: height above the floor (+z up)                       — new
 * Units are metres. Yaw angles are the existing floor angles (degrees, 0 = +x,
 * CCW positive seen from above). See docs/full-body-architecture.md for the
 * mapping to the (X lateral, Y up, Z slot) convention used by most 3D tools.
 */
export interface V3 {
  x: number;
  y: number;
  z: number;
}

export const v3 = (x: number, y: number, z: number): V3 => ({ x, y, z });
export const add3 = (a: V3, b: V3): V3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
export const sub3 = (a: V3, b: V3): V3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
export const mul3 = (a: V3, k: number): V3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });
export const dot3 = (a: V3, b: V3): number => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross3 = (a: V3, b: V3): V3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
export const len3 = (a: V3): number => Math.hypot(a.x, a.y, a.z);
export const dist3 = (a: V3, b: V3): number => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
export const lerp3 = (a: V3, b: V3, t: number): V3 => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });
export function norm3(a: V3): V3 {
  const l = len3(a);
  return l < 1e-9 ? { x: 0, y: 0, z: 0 } : mul3(a, 1 / l);
}
export const UP: V3 = { x: 0, y: 0, z: 1 };

const DEG = Math.PI / 180;

/** Horizontal unit vector for a floor yaw (degrees). */
export function yawDir(deg: number): V3 {
  return { x: Math.cos(deg * DEG), y: Math.sin(deg * DEG), z: 0 };
}

/** Unit vector to the LEFT of a yaw (degrees). */
export function yawLeft(deg: number): V3 {
  return yawDir(deg + 90);
}

/** Dancer-frame offset (forward, left, up) → world displacement. */
export function frame3(yaw: number, fwd: number, left: number, up: number): V3 {
  const f = yawDir(yaw);
  const l = yawLeft(yaw);
  return { x: f.x * fwd + l.x * left, y: f.y * fwd + l.y * left, z: up };
}

/** Distance from point p to segment ab. */
export function distPointSeg(p: V3, a: V3, b: V3): number {
  const ab = sub3(b, a);
  const L2 = dot3(ab, ab);
  const t = L2 < 1e-12 ? 0 : Math.max(0, Math.min(1, dot3(sub3(p, a), ab) / L2));
  return dist3(p, add3(a, mul3(ab, t)));
}

/** Closest distance between two segments (sampled; adequate for validation tolerances). */
export function distSegSeg(a0: V3, a1: V3, b0: V3, b1: V3, n = 12): number {
  let best = Infinity;
  for (let i = 0; i <= n; i++) {
    const p = lerp3(a0, a1, i / n);
    const d = distPointSeg(p, b0, b1);
    if (d < best) best = d;
  }
  return best;
}

/** Angle in degrees at vertex b of the triangle a-b-c. */
export function angleAt(a: V3, b: V3, c: V3): number {
  const u = norm3(sub3(a, b));
  const w = norm3(sub3(c, b));
  return Math.acos(Math.max(-1, Math.min(1, dot3(u, w)))) / DEG;
}

/**
 * Two-bone inverse kinematics (analytic). Returns the middle joint (elbow or
 * knee) and the end effector (clamped to reach). `pole` is a world direction
 * the middle joint should bend toward.
 */
export function twoBoneIK(root: V3, target: V3, l1: number, l2: number, pole: V3): { mid: V3; end: V3; clamped: boolean } {
  const toT = sub3(target, root);
  let d = len3(toT);
  const maxR = (l1 + l2) * 0.9995;
  const minR = Math.abs(l1 - l2) * 1.05 + 1e-4;
  let clamped = false;
  if (d > maxR) {
    d = maxR;
    clamped = true;
  } else if (d < minR) {
    d = minR;
    clamped = true;
  }
  const dir = len3(toT) < 1e-9 ? norm3(pole) : norm3(toT);
  const end = add3(root, mul3(dir, d));
  // distance from root along dir to the foot of the middle joint, and its height
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  // pole component perpendicular to dir
  let p = sub3(pole, mul3(dir, dot3(pole, dir)));
  if (len3(p) < 1e-6) {
    // pole parallel to the limb: pick any perpendicular
    p = cross3(dir, Math.abs(dir.z) < 0.9 ? UP : { x: 1, y: 0, z: 0 });
  }
  p = norm3(p);
  const mid = add3(add3(root, mul3(dir, a)), mul3(p, h));
  return { mid, end, clamped };
}
