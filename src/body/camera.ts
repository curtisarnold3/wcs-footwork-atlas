/**
 * Lightweight camera for the stick-figure views. Every view — overhead,
 * front, side, orbiting 3D — is a projection of the SAME world coordinates,
 * so all perspectives always show the same pose. No reflection is ever
 * applied: handedness is preserved in every view.
 */
import { add3, cross3, dot3, mul3, norm3, sub3, v3, type V3 } from './vec3';

export const PX = 100; // SVG units per metre (matches the footprint floor)

export interface Camera {
  kind: 'ortho' | 'persp';
  /** World yaw (degrees) of the viewing direction (where the camera looks). */
  az: number;
  /** Elevation (degrees): 0 = horizontal, 90 = straight down. */
  pitch: number;
  /** Distance from target (perspective only), metres. */
  dist: number;
  target: V3;
}

export interface Basis {
  r: V3; // screen right
  u: V3; // screen up
  f: V3; // into the screen
  eye: V3;
}

const DEG = Math.PI / 180;

export function basisOf(c: Camera): Basis {
  const p = Math.min(89.9, Math.max(-30, c.pitch)) * DEG;
  const a = c.az * DEG;
  const f = v3(Math.cos(p) * Math.cos(a), Math.cos(p) * Math.sin(a), -Math.sin(p));
  const r = v3(Math.sin(a), -Math.cos(a), 0);
  const u = norm3(cross3(r, f));
  const eye = sub3(c.target, mul3(f, c.dist));
  return { r, u, f, eye };
}

export interface Projected {
  x: number;
  y: number;
  /** Larger = farther from the viewer. */
  depth: number;
  /** Perspective scale at this point (1 for ortho). */
  s: number;
}

export function project(c: Camera, b: Basis, p: V3): Projected {
  if (c.kind === 'ortho') {
    const d = sub3(p, c.target);
    return { x: dot3(d, b.r) * PX, y: -dot3(d, b.u) * PX, depth: dot3(d, b.f), s: 1 };
  }
  const d = sub3(p, b.eye);
  const z = Math.max(0.15, dot3(d, b.f));
  const s = c.dist / z;
  return { x: dot3(d, b.r) * s * PX, y: -dot3(d, b.u) * s * PX, depth: z, s };
}

/**
 * Affine SVG matrix that maps a footprint drawn in its local centimetre frame
 * (+x toes, +y = the foot's right side in SVG y-down) onto the floor at
 * `pos` with yaw `angle`, under the camera. Exact for orthographic cameras,
 * a local linearisation for perspective.
 */
export function floorMatrix(c: Camera, b: Basis, pos: V3, angleDeg: number): string {
  const dir = v3(Math.cos(angleDeg * DEG), Math.sin(angleDeg * DEG), 0);
  const right = v3(Math.sin(angleDeg * DEG), -Math.cos(angleDeg * DEG), 0);
  const o = project(c, b, pos);
  const pu = project(c, b, add3(pos, mul3(dir, 0.01)));
  const pv = project(c, b, add3(pos, mul3(right, 0.01)));
  return `matrix(${(pu.x - o.x).toFixed(4)} ${(pu.y - o.y).toFixed(4)} ${(pv.x - o.x).toFixed(4)} ${(pv.y - o.y).toFixed(4)} ${o.x.toFixed(2)} ${o.y.toFixed(2)})`;
}

export type ViewId = 'footprints' | 'overhead' | 'front' | 'side' | '3d' | 'combined' | 'hands';

export type CameraPreset =
  | 'overhead'
  | 'front'
  | 'rear'
  | 'left'
  | 'right'
  | 'three-quarter-front'
  | 'three-quarter-rear'
  | 'leader-pov'
  | 'follower-pov';

export const PRESET_LABEL: Record<CameraPreset, string> = {
  overhead: 'Directly overhead',
  front: 'Front (from the follower’s end)',
  rear: 'Rear (from the leader’s end)',
  left: 'Leader’s left side',
  right: 'Leader’s right side (audience)',
  'three-quarter-front': 'Three-quarter front',
  'three-quarter-rear': 'Three-quarter rear',
  'leader-pov': 'Leader practice view (behind the leader)',
  'follower-pov': 'Follower practice view (behind the follower)',
};

/** Azimuth/pitch for a preset, relative to the slot (leader starts at −x facing +x). `rot` matches the floor orientation rotation. */
export function presetAngles(p: CameraPreset, rot = 0): { az: number; pitch: number } {
  const base = 90 - rot;
  switch (p) {
    case 'overhead':
      return { az: base, pitch: 89.9 };
    case 'front':
      return { az: 180, pitch: 6 };
    case 'rear':
      return { az: 0, pitch: 6 };
    case 'left':
      return { az: -90, pitch: 6 };
    case 'right':
      return { az: 90, pitch: 6 };
    case 'three-quarter-front':
      return { az: 135, pitch: 22 };
    case 'three-quarter-rear':
      return { az: 45, pitch: 22 };
    case 'leader-pov':
      return { az: 0, pitch: 12 };
    case 'follower-pov':
      return { az: 180, pitch: 12 };
  }
}
