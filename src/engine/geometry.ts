import type { Vec } from './types';

export const DEG = Math.PI / 180;

export const v = (x: number, y: number): Vec => ({ x, y });
export const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: Vec, b: Vec): Vec => ({ x: a.x - b.x, y: a.y - b.y });
export const scale = (a: Vec, k: number): Vec => ({ x: a.x * k, y: a.y * k });
export const len = (a: Vec): number => Math.hypot(a.x, a.y);
export const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const lerpVec = (a: Vec, b: Vec, t: number): Vec => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
export const round = (n: number, p = 4): number => Math.round(n * 10 ** p) / 10 ** p;
export const roundVec = (a: Vec): Vec => ({ x: round(a.x), y: round(a.y) });

/** Rotate a vector CCW by `deg` degrees (seen from above, y = left). */
export function rotate(a: Vec, deg: number): Vec {
  const c = Math.cos(deg * DEG);
  const s = Math.sin(deg * DEG);
  return { x: a.x * c - a.y * s, y: a.x * s + a.y * c };
}

/** Convert a dancer-frame offset (fwd along facing, left = to the dancer's left) to floor coordinates. */
export function frameToFloor(facingDeg: number, fwd: number, left: number): Vec {
  return rotate({ x: fwd, y: left }, facingDeg);
}

/** Convert a floor displacement into the dancer frame (fwd, left). */
export function floorToFrame(facingDeg: number, d: Vec): { fwd: number; left: number } {
  const r = rotate(d, -facingDeg);
  return { fwd: r.x, left: r.y };
}

/** Normalise any angle into (-180, 180]. */
export function wrap180(deg: number): number {
  let a = ((deg + 180) % 360 + 360) % 360 - 180;
  if (a === -180) a = 180;
  return a;
}

/** Normalise into [0, 360). */
export function wrap360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 2);
}

export function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

/** Quadratic bezier between a and b, bulging to the left (+1) or right (-1) of travel. */
export function arcPoint(a: Vec, b: Vec, t: number, side: 1 | -1, bulge = 0.35): Vec {
  const mid = lerpVec(a, b, 0.5);
  const d = sub(b, a);
  const L = len(d);
  if (L < 1e-6) return a;
  const n = { x: (-d.y / L) * side, y: (d.x / L) * side };
  const ctrl = add(mid, scale(n, L * bulge));
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * ctrl.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * ctrl.y + t * t * b.y,
  };
}

export interface Box {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function boxOf(points: Vec[], pad = 0): Box {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  if (!isFinite(minX)) return { minX: -1, minY: -1, maxX: 1, maxY: 1 };
  return { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad };
}
