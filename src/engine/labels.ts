/**
 * Label placement for the numbered footprint trail. Real footprint positions
 * are never moved; when several prints share a spot (a triple in place, an
 * anchor) their count labels are pushed outward and joined to the print with a
 * thin leader line.
 */
import type { Vec } from './types';

export interface LabelRequest {
  id: string;
  anchor: Vec; // screen coords of the print centre
  text: string;
}

export interface PlacedLabel extends LabelRequest {
  pos: Vec;
  leader: boolean;
}

const ANGLES = Array.from({ length: 16 }, (_, i) => (i * Math.PI * 2) / 16);

export function placeLabels(reqs: LabelRequest[], obstacles: Vec[], opts: { r: number; minGap: number; base: number; preferAngle?: number }): PlacedLabel[] {
  const placed: PlacedLabel[] = [];
  const blocked = (p: Vec) =>
    placed.some((q) => Math.hypot(q.pos.x - p.x, q.pos.y - p.y) < opts.minGap) ||
    obstacles.some((o) => Math.hypot(o.x - p.x, o.y - p.y) < opts.r);
  const pref = opts.preferAngle ?? -Math.PI / 4;
  const ordered = [...ANGLES].sort((a, b) => angDist(a, pref) - angDist(b, pref));
  for (const req of reqs) {
    let chosen: Vec | null = null;
    let ring = 0;
    for (ring = 0; ring < 6 && !chosen; ring++) {
      const rad = opts.base + ring * opts.minGap * 0.8;
      for (const a of ordered) {
        const p = { x: req.anchor.x + Math.cos(a) * rad, y: req.anchor.y + Math.sin(a) * rad };
        if (!blocked(p)) {
          chosen = p;
          break;
        }
      }
    }
    const pos = chosen ?? { x: req.anchor.x + opts.base, y: req.anchor.y - opts.base };
    placed.push({ ...req, pos, leader: ring > 1 || !chosen });
  }
  return placed;
}

function angDist(a: number, b: number) {
  const d = Math.abs(a - b) % (Math.PI * 2);
  return d > Math.PI ? Math.PI * 2 - d : d;
}
