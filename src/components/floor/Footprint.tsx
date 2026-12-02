import { memo } from 'react';
import type { Foot, Role } from '../../engine/types';
import { PX_PER_M } from '../../engine/view';

/**
 * Anatomical footprint outline for a RIGHT foot, drawn in SVG-local units
 * (1 unit = 1 cm, so it matches PX_PER_M = 100). +x points to the toes, +y
 * (down in SVG) is the lateral (little-toe) side, -y the medial (big-toe,
 * arch) side. The LEFT foot is the same outline reflected across the foot's
 * long axis — only the SHAPE is reflected, never positions on the floor.
 */
const SOLE_R =
  'M-12.5,0 C-12.5,2.4 -10.8,3.4 -8.5,3.5 C-4.5,3.7 0.5,3.9 4.5,4.4 C7,4.6 8.8,3.8 9.6,2.2 C10.3,0.6 10.3,-2.6 9.4,-3.9 C8.4,-5.2 5.6,-5.4 3.6,-4.8 C1.2,-4.1 -0.6,-2 -3.2,-2 C-6,-2 -8.6,-3 -10.6,-2.7 C-12,-2.4 -12.5,-1.4 -12.5,0 Z';

// [cx, cy, rx, ry] for the RIGHT foot; big toe is medial (negative y).
const TOES_R: [number, number, number, number][] = [
  [12.0, -3.0, 2.0, 1.75],
  [12.3, -0.55, 1.15, 1.05],
  [11.8, 1.15, 1.05, 0.95],
  [11.05, 2.6, 0.95, 0.88],
  [10.05, 3.75, 0.85, 0.8],
];

function mirrorPath(d: string): string {
  // Negate every y value (the second number of each coordinate pair).
  return d.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (_m, x: string, y: string) => `${x},${(-parseFloat(y)).toString()}`);
}

export const FOOT_PATH: Record<Foot, string> = { R: SOLE_R, L: mirrorPath(SOLE_R) };
export const TOES: Record<Foot, [number, number, number, number][]> = {
  R: TOES_R,
  L: TOES_R.map(([x, y, rx, ry]) => [x, -y, rx, ry]),
};
void PX_PER_M;

export type PrintState = 'weighted' | 'unweighted' | 'partial' | 'history' | 'upcoming' | 'ghost';

export interface FootprintProps {
  foot: Foot;
  role: Role;
  x: number;
  y: number;
  angle: number; // SVG degrees
  state: PrintState;
  glow?: boolean;
  showLabel?: boolean;
  labelUpright?: number; // counter-rotation so the L/R label stays readable
  title?: string;
  weight?: number;
}

export const Footprint = memo(function Footprint({ foot, role, x, y, angle, state, glow, showLabel, labelUpright = 0, title, weight = 0 }: FootprintProps) {
  const cls = `fp fp-${role} fp-${state}${glow ? ' fp-glow' : ''}`;
  const filled = state === 'weighted' || state === 'partial' || state === 'history';
  return (
    <g className={cls} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)})`} data-foot={foot} data-role={role} data-state={state}>
      {title && <title>{title}</title>}
      <path className="fp-sole" d={FOOT_PATH[foot]} />
      {filled && role === 'leader' && <path className="fp-texture" d={FOOT_PATH[foot]} fill="url(#hatch-leader)" />}
      {filled && role === 'follower' && <path className="fp-texture" d={FOOT_PATH[foot]} fill="url(#dots-follower)" />}
      {state === 'partial' && <path className="fp-partial" d={FOOT_PATH[foot]} style={{ opacity: 1 - weight }} />}
      {state !== 'upcoming' && TOES[foot].map(([tx, ty, rx, ry], i) => <ellipse key={i} className="fp-toe" cx={tx} cy={ty} rx={rx} ry={ry} />)}
      {/* Role glyph in the heel: square = leader, circle = follower (readable without colour). */}
      {role === 'leader' ? <rect className="fp-glyph" x={-10.6} y={-1.9} width={3.8} height={3.8} /> : <circle className="fp-glyph" cx={-8.7} cy={0.15} r={2.05} />}
      {showLabel && (
        <text className="fp-label" x={0.5} y={0.6} transform={`rotate(${labelUpright} 0.5 0.6)`} dominantBaseline="central" textAnchor="middle">
          {foot}
        </text>
      )}
    </g>
  );
});
