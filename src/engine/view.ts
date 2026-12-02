/**
 * View transforms: world (metres, y = left, CCW angles) → SVG screen units.
 * Only rotation, uniform scale and translation are ever applied — never a
 * reflection — so the choreography is never mirrored, whichever way the floor
 * is turned.
 */
import { boxOf, rotate, type Box } from './geometry';
import type { Vec } from './types';

export const PX_PER_M = 100;

export type Orientation = 'audience' | 'audience-180' | 'leader' | 'follower';

export const ORIENTATION_LABEL: Record<Orientation, string> = {
  audience: 'Side view (leader’s end on the left)',
  'audience-180': 'Side view rotated 180°',
  leader: 'Leader-oriented (leader faces up)',
  follower: 'Follower-oriented (follower faces up)',
};

/** Degrees the world is rotated (CCW) before drawing. */
export function viewRotation(o: Orientation): number {
  switch (o) {
    case 'audience':
      return 0;
    case 'audience-180':
      return 180;
    case 'leader':
      return 90; // leader's start facing (+x) points to screen-up
    case 'follower':
      return -90; // follower's start facing (180°) points to screen-up
  }
}

export function toScreen(p: Vec, rot: number): Vec {
  const r = rotate(p, rot);
  return { x: r.x * PX_PER_M, y: -r.y * PX_PER_M };
}

/** SVG rotate() angle (clockwise, y-down) for a world angle under view rotation. */
export function screenAngle(worldDeg: number, rot: number): number {
  return -(worldDeg + rot);
}

/** Screen-space bounding box of world points under a view rotation. */
export function fitBox(points: Vec[], rot: number, padM = 0.45): Box {
  const pts = points.map((p) => toScreen(p, rot));
  return boxOf(pts, padM * PX_PER_M);
}

export interface ViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Expand a box to match an aspect ratio (w/h) so nothing is clipped. */
export function fitToAspect(b: Box, aspect: number, minW = 260): ViewBox {
  let w = Math.max(b.maxX - b.minX, minW * 0.6);
  let h = Math.max(b.maxY - b.minY, (minW * 0.6) / Math.max(aspect, 0.2));
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  if (w / h > aspect) h = w / aspect;
  else w = h * aspect;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

export function applyZoomPan(vb: ViewBox, zoom: number, pan: Vec): ViewBox {
  const w = vb.w / zoom;
  const h = vb.h / zoom;
  return { x: vb.x + (vb.w - w) / 2 + pan.x, y: vb.y + (vb.h - h) / 2 + pan.y, w, h };
}
