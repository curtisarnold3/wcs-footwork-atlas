import { useEffect, useMemo, useRef, useState, type PointerEvent as RPE } from 'react';
import { dist, lerpVec, sub, len, add, rotate } from '../../engine/geometry';
import { placeLabels } from '../../engine/labels';
import { allPoints, connectionAt, poseAt, trailUntil, upcoming, type DancerPose, type FootPose } from '../../engine/sampler';
import type { PatternDefinition, Role, StepEvent, Vec, Foot, HandHold } from '../../engine/types';
import { applyZoomPan, fitBox, fitToAspect, PX_PER_M, screenAngle, toScreen, viewRotation, type Orientation } from '../../engine/view';
import { Footprint, type PrintState } from './Footprint';

export type RoleMode = 'combined' | 'leader' | 'follower';
export type VizMode = 'animate' | 'step' | 'trail' | 'path';

export interface FloorOptions {
  roleMode: RoleMode;
  orientation: Orientation;
  mode: VizMode;
  footLabels: boolean;
  paths: boolean;
  trail: boolean;
  connection: boolean;
  arrows: boolean;
  upcoming: boolean;
  torso: boolean;
  grid: boolean;
  detail: 'simple' | 'full';
}

export const DEFAULT_FLOOR: FloorOptions = {
  roleMode: 'combined',
  orientation: 'audience',
  mode: 'animate',
  footLabels: true,
  paths: false,
  trail: false,
  connection: true,
  arrows: true,
  upcoming: true,
  torso: true,
  grid: true,
  detail: 'full',
};

interface Props {
  pattern: PatternDefinition;
  beat: number;
  options: FloorOptions;
  zoom?: number;
  pan?: Vec;
  onViewChange?: (zoom: number, pan: Vec) => void;
  compact?: boolean;
  aspect?: number;
  className?: string;
  label?: string;
  /** Extra world points to include when fitting (Builder chains). */
  fitPoints?: Vec[];
}

const ROLES: Role[] = ['leader', 'follower'];

function printState(f: FootPose): PrintState {
  if (f.weight > 0.8) return 'weighted';
  if (f.weight < 0.2) return 'unweighted';
  return 'partial';
}

function fmtDeg(d: number) {
  return `${Math.round(Math.abs(d))}°`;
}

export function Floor({ pattern, beat, options, zoom = 1, pan = { x: 0, y: 0 }, onViewChange, compact, aspect: fixedAspect, className, label, fitPoints }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [aspect, setAspect] = useState(fixedAspect ?? 1.6);
  const [pxWidth, setPxWidth] = useState(600);
  useEffect(() => {
    if (!wrapRef.current) return;
    const el = wrapRef.current;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 10) setPxWidth(r.width);
      if (!fixedAspect && r.width > 10 && r.height > 10) setAspect(r.width / r.height);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fixedAspect]);

  const rot = viewRotation(options.orientation);
  const pts = useMemo(() => [...allPoints(pattern), ...(fitPoints ?? [])], [pattern, fitPoints]);
  const base = useMemo(() => fitToAspect(fitBox(pts, rot, compact ? 0.22 : 0.32), aspect), [pts, rot, aspect, compact]);
  const vb = applyZoomPan(base, zoom, pan);
  const u = vb.w / Math.max(pxWidth, 1); // SVG units per screen pixel

  const S = (p: Vec) => toScreen(p, rot);
  const A = (deg: number) => screenAngle(deg, rot);

  const poses = useMemo(() => ROLES.map((r) => poseAt(pattern, r, beat)), [pattern, beat]);
  const conn = options.connection ? connectionAt(pattern, beat) : undefined;
  const isGhost = (r: Role) => options.roleMode !== 'combined' && options.roleMode !== r;
  const active = (r: Role) => !isGhost(r) && (!pattern.soloRoles || pattern.soloRoles.includes(r));
  const visible = (r: Role) => !pattern.soloRoles || pattern.soloRoles.includes(r);
  const showTrail = options.trail || options.mode === 'trail';
  const showPaths = options.paths || options.mode === 'path';
  const simple = options.detail === 'simple' || compact;

  // Slot geometry (world): centred on the pattern's x-range
  const xs = pts.map((p) => p.x);
  const slotMin = Math.min(...xs) - 0.6;
  const slotMax = Math.max(...xs) + 0.6;
  const SLOT_HALF = 0.55;

  // Trail labels
  const trail = useMemo(() => {
    if (!showTrail) return [] as { e: StepEvent; n: number }[];
    const out: { e: StepEvent; n: number }[] = [];
    for (const r of ROLES) {
      if (!active(r)) continue;
      trailUntil(pattern, r, beat).forEach((e, i) => out.push({ e, n: i + 1 }));
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showTrail, pattern, beat, options.roleMode]);

  const labels = useMemo(() => {
    if (!showTrail) return [];
    const obstacles: Vec[] = [];
    for (const p of poses) if (visible(p.role)) obstacles.push(S(p.L.pos), S(p.R.pos));
    trail.forEach(({ e }) => obstacles.push(S(e.to)));
    return placeLabels(
      trail.map(({ e }) => ({ id: e.id, anchor: S(e.to), text: e.count })),
      obstacles,
      { r: 10 * u, minGap: 19 * u, base: 20 * u },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trail, rot, poses, showTrail, u]);

  // Pointer pan / pinch zoom
  const drag = useRef<{ id: number; x: number; y: number; pan: Vec } | null>(null);
  const pointers = useRef(new Map<number, Vec>());
  const pinch = useRef<{ d: number; zoom: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pxToVb = () => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return 1;
    return Math.max(vb.w / r.width, vb.h / r.height);
  };
  const onDown = (e: RPE<SVGSVGElement>) => {
    if (!onViewChange) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    (e.target as Element).setPointerCapture?.(e.pointerId);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { d: dist(a, b), zoom };
      drag.current = null;
    } else {
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, pan };
    }
  };
  const onMove = (e: RPE<SVGSVGElement>) => {
    if (!onViewChange || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const z = Math.min(6, Math.max(0.5, (pinch.current.zoom * dist(a, b)) / Math.max(pinch.current.d, 1)));
      onViewChange(z, pan);
    } else if (drag.current && drag.current.id === e.pointerId) {
      const k = pxToVb();
      onViewChange(zoom, { x: drag.current.pan.x - (e.clientX - drag.current.x) * k, y: drag.current.pan.y - (e.clientY - drag.current.y) * k });
    }
  };
  const onUp = (e: RPE<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (drag.current?.id === e.pointerId) drag.current = null;
  };
  useEffect(() => {
    const el = svgRef.current;
    if (!el || !onViewChange) return;
    const onWheel = (ev: WheelEvent) => {
      if (!ev.ctrlKey && !ev.metaKey) return; // plain wheel scrolls the page
      ev.preventDefault();
      const z = Math.min(6, Math.max(0.5, zoom * (ev.deltaY < 0 ? 1.12 : 1 / 1.12)));
      onViewChange(z, pan);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoom, pan, onViewChange]);

  const centerPath = (r: Role) => {
    const samples: Vec[] = [];
    for (let b = 0; b <= pattern.totalBeats + 1e-6; b += 0.125) samples.push(S(poseAt(pattern, r, b).center));
    return 'M' + samples.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L');
  };
  const footPath = (r: Role, f: Foot) => {
    const samples: Vec[] = [];
    for (let b = 0; b <= pattern.totalBeats + 1e-6; b += 0.125) samples.push(S(poseAt(pattern, r, b)[f].pos));
    return 'M' + samples.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L');
  };

  const ariaLabel = label ?? describePoses(pattern, poses, beat);

  return (
    <div ref={wrapRef} className={`floor-wrap ${className ?? ''}`}>
      <svg
        ref={svgRef}
        className={`floor ${compact ? 'floor-compact' : ''} ${options.roleMode !== 'combined' ? `focus-${options.roleMode}` : ''}`}
        viewBox={`${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={ariaLabel}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{ touchAction: onViewChange ? 'none' : undefined, ['--u' as string]: u.toFixed(4) }}
      >

        {/* floor */}
        {options.grid && <rect x={vb.x - 400} y={vb.y - 400} width={vb.w + 800} height={vb.h + 800} fill="url(#grid-major)" className="grid" />}
        <SlotBand rot={rot} min={slotMin} max={slotMax} half={SLOT_HALF} compact={!!compact} />

        {/* start markers */}
        {!compact &&
          (beat < 0.5 || showPaths) &&
          ROLES.filter(visible).map((r) => {
            const st = r === 'leader' ? pattern.start.leader : pattern.start.follower;
            const c = S(lerpVec(st.L.pos, st.R.pos, 0.5));
            return (
              <g key={r} className={`start-mark start-${r} ${isGhost(r) ? 'is-ghost' : ''}`}>
                <path d={`M${c.x - 6},${c.y} H${c.x + 6} M${c.x},${c.y - 6} V${c.y + 6}`} />
                <text x={c.x} y={c.y + 30} textAnchor="middle" className="start-text">
                  {r === 'leader' ? 'Leader start' : 'Follower start'}
                </text>
              </g>
            );
          })}

        {/* paths */}
        {showPaths &&
          ROLES.filter(active).map((r) => (
            <g key={r} className={`paths paths-${r}`}>
              <path d={footPath(r, 'L')} className="foot-path foot-path-L" />
              <path d={footPath(r, 'R')} className="foot-path foot-path-R" />
              <path d={centerPath(r)} className="center-path" />
            </g>
          ))}

        {/* trail (history) */}
        {showTrail &&
          trail.map(({ e }) => {
            const p = S(e.to);
            return <Footprint key={e.id} foot={e.foot} role={e.role} x={p.x} y={p.y} angle={A(e.footAngleTo)} state="history" />;
          })}

        {/* upcoming */}
        {options.upcoming &&
          !simple &&
          ROLES.filter(active).map((r) =>
            upcoming(pattern, r, beat, 1).map((e) => {
              const p = S(e.to);
              return <Footprint key={`u-${e.id}`} foot={e.foot} role={r} x={p.x} y={p.y} angle={A(e.footAngleTo)} state="upcoming" title={`Next: ${r} ${e.foot === 'L' ? 'left' : 'right'} foot on ${e.count}`} />;
            }),
          )}

        {/* connection */}
        {conn && visible('leader') && visible('follower') && conn.hold !== 'none' && <Connection poses={poses} kind={conn.kind} hold={conn.hold} S={S} simple={!!simple} u={u} />}

        {/* dancers */}
        {poses.filter((p) => visible(p.role)).map((p) => (
          <Dancer key={p.role} pose={p} ghost={isGhost(p.role)} S={S} A={A} options={options} simple={!!simple} rot={rot} pattern={pattern} beat={beat} u={u} />
        ))}

        {/* trail labels on top */}
        {showTrail &&
          labels.map((l) => {
            const role = l.id.includes(':leader:') ? 'leader' : 'follower';
            return (
              <g key={`lbl-${l.id}`} className={`trail-label trail-${role}`}>
                {l.leader && <line x1={l.anchor.x} y1={l.anchor.y} x2={l.pos.x} y2={l.pos.y} className="leader-line" />}
                {role === 'leader' ? <rect x={l.pos.x - 9 * u} y={l.pos.y - 9 * u} width={18 * u} height={18 * u} rx={2 * u} /> : <circle cx={l.pos.x} cy={l.pos.y} r={9.5 * u} />}
                <text x={l.pos.x} y={l.pos.y} textAnchor="middle" dominantBaseline="central">
                  {l.text}
                </text>
              </g>
            );
          })}
      </svg>
    </div>
  );
}

function SlotBand({ rot, min, max, half }: { rot: number; min: number; max: number; half: number; compact?: boolean }) {
  const a = toScreen({ x: min, y: half }, rot);
  const b = toScreen({ x: max, y: -half }, rot);
  const c1 = toScreen({ x: min, y: 0 }, rot);
  const c2 = toScreen({ x: max, y: 0 }, rot);
  const t1 = toScreen({ x: min, y: half }, rot);
  const t2 = toScreen({ x: max, y: half }, rot);
  const u1 = toScreen({ x: min, y: -half }, rot);
  const u2 = toScreen({ x: max, y: -half }, rot);
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return (
    <g className="slot">
      <rect x={x} y={y} width={Math.abs(a.x - b.x)} height={Math.abs(a.y - b.y)} className="slot-band" />
      <line x1={t1.x} y1={t1.y} x2={t2.x} y2={t2.y} className="slot-edge" />
      <line x1={u1.x} y1={u1.y} x2={u2.x} y2={u2.y} className="slot-edge" />
      <line x1={c1.x} y1={c1.y} x2={c2.x} y2={c2.y} className="slot-center" />

    </g>
  );
}

function handPoint(p: DancerPose, hand: 'L' | 'R' | 'both' | 'closed'): Vec {
  const side = hand === 'L' ? 0.22 : hand === 'R' ? -0.22 : 0;
  const fwd = hand === 'closed' ? 0.08 : 0.2;
  return add(p.center, rotate({ x: fwd, y: side }, p.body));
}

function holdHands(h: HandHold): ['L' | 'R' | 'both' | 'closed', 'L' | 'R' | 'both' | 'closed'] {
  switch (h) {
    case 'L-R':
      return ['L', 'R'];
    case 'R-R':
      return ['R', 'R'];
    case 'R-L':
      return ['R', 'L'];
    case 'L-L':
      return ['L', 'L'];
    case 'closed':
      return ['closed', 'closed'];
    default:
      return ['both', 'both'];
  }
}

function Connection({ poses, kind, hold, S, simple, u }: { poses: DancerPose[]; kind: string; hold: HandHold; S: (p: Vec) => Vec; simple: boolean; u: number }) {
  const k = Math.min(1, u * 1.1);
  const [lh, fh] = holdHands(hold);
  const a = S(handPoint(poses[0], lh));
  const b = S(handPoint(poses[1], fh));
  const mid = lerpVec(a, b, 0.5);
  const d = sub(b, a);
  const L = Math.max(len(d), 1);
  const n = { x: -d.y / L, y: d.x / L };
  const uv = { x: d.x / L, y: d.y / L };
  return (
    <g className={`connection conn-${kind}`} aria-hidden>
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="conn-line" />
      <circle cx={a.x} cy={a.y} r={2.8} className="conn-hand conn-hand-leader" />
      <circle cx={b.x} cy={b.y} r={2.8} className="conn-hand conn-hand-follower" />
      {kind === 'compression' && (
        <g className="conn-glyph">
          <path d={`M${mid.x - uv.x * 16 * k + n.x * 7 * k},${mid.y - uv.y * 16 * k + n.y * 7 * k} L${mid.x - uv.x * 6 * k},${mid.y - uv.y * 6 * k} L${mid.x - uv.x * 16 * k - n.x * 7 * k},${mid.y - uv.y * 16 * k - n.y * 7 * k}`} />
          <path d={`M${mid.x + uv.x * 16 * k + n.x * 7 * k},${mid.y + uv.y * 16 * k + n.y * 7 * k} L${mid.x + uv.x * 6 * k},${mid.y + uv.y * 6 * k} L${mid.x + uv.x * 16 * k - n.x * 7 * k},${mid.y + uv.y * 16 * k - n.y * 7 * k}`} />
        </g>
      )}
      {(kind === 'stretch' || kind === 'leverage') && (
        <g className="conn-glyph">
          <path d={`M${mid.x - uv.x * 6 * k + n.x * 7 * k},${mid.y - uv.y * 6 * k + n.y * 7 * k} L${mid.x - uv.x * 16 * k},${mid.y - uv.y * 16 * k} L${mid.x - uv.x * 6 * k - n.x * 7 * k},${mid.y - uv.y * 6 * k - n.y * 7 * k}`} />
          <path d={`M${mid.x + uv.x * 6 * k + n.x * 7 * k},${mid.y + uv.y * 6 * k + n.y * 7 * k} L${mid.x + uv.x * 16 * k},${mid.y + uv.y * 16 * k} L${mid.x + uv.x * 6 * k - n.x * 7 * k},${mid.y + uv.y * 6 * k - n.y * 7 * k}`} />
        </g>
      )}
      {!simple && ['compression', 'stretch', 'leverage', 'release'].includes(kind) && (
        <text x={mid.x + n.x * 16 * k} y={mid.y + n.y * 16 * k} className="conn-text" textAnchor="middle" dominantBaseline="central">
          {kind === 'neutral' ? `${hold} hold` : kind}
        </text>
      )}
    </g>
  );
}

function Dancer({ pose, ghost, S, A, options, simple, rot, pattern, beat, u }: { pose: DancerPose; ghost: boolean; S: (p: Vec) => Vec; A: (d: number) => number; options: FloorOptions; simple: boolean; rot: number; pattern: PatternDefinition; beat: number; u: number }) {
  const r = pose.role;
  const c = S(pose.center);
  const feet: Foot[] = ['L', 'R'];
  // Event to annotate: the one in motion, else the one that just landed at this beat.
  const justLanded = pose.lastEvent && Math.abs(pose.lastEvent.beat - beat) < 0.26 ? pose.lastEvent : undefined;
  const moving = pose.L.moving ? pose.L.event : pose.R.moving ? pose.R.event : undefined;
  const ev = moving ?? justLanded;
  const showArrows = options.arrows && !ghost && !simple;
  let rotArc: JSX.Element | null = null;
  if (showArrows && ev && ev.rotation !== 'none') {
    const d = ev.bodyAngleTo - ev.bodyAngleFrom; // torso rotation; foot orientation is shown by the prints
    if (Math.abs(d) >= 40) rotArc = <RotationArc c={c} role={r} dir={ev.rotation} deg={d} startAngle={A(ev.bodyAngleFrom)} u={u} />;
  }
  let travel: JSX.Element | null = null;
  if (showArrows && ev) {
    const a = poseAt(pattern, r, ev.startBeat).center;
    const b = poseAt(pattern, r, ev.beat).center;
    if (dist(a, b) > 0.1) {
      const sa = S(a);
      const sb = S(b);
      travel = <TravelArrow a={sa} b={sb} role={r} />;
    }
  }
  return (
    <g className={`dancer dancer-${r} ${ghost ? 'is-ghost' : ''}`} data-role={r}>
      {travel}
      {options.torso && !simple && <Torso c={c} angle={A(pose.body)} role={r} />}
      {feet.map((f) => {
        const fp = pose[f];
        const p = S(fp.pos);
        const ang = A(fp.angle);
        return (
          <Footprint
            key={f}
            foot={f}
            role={r}
            x={p.x}
            y={p.y}
            angle={ang}
            state={ghost ? 'ghost' : printState(fp)}
            weight={fp.weight}
            glow={!ghost && fp.moving}
            showLabel={options.footLabels && !simple}
            labelUpright={-ang}
            title={`${r} ${f === 'L' ? 'left' : 'right'} foot, ${Math.round(fp.weight * 100)}% weight`}
          />
        );
      })}
      {showArrows && ev && ev.action !== 'hold' && ev.action !== 'pivot' && dist(ev.from, ev.to) > 0.04 && (
        <line
          x1={S(ev.from).x}
          y1={S(ev.from).y}
          x2={S(ev.to).x}
          y2={S(ev.to).y}
          className={`move-arrow move-${r}`}
          strokeWidth={1.7 * u}
          markerEnd={`url(#arrow-${r})`}
        />
      )}
      {showArrows && !ghost && options.detail === 'full' && <FootOrientationTicks pose={pose} S={S} A={A} rot={rot} />}
      {rotArc}
    </g>
  );
}

function Torso({ c, angle, role }: { c: Vec; angle: number; role: Role }) {
  return (
    <g className={`torso torso-${role}`} transform={`translate(${c.x.toFixed(2)} ${c.y.toFixed(2)}) rotate(${angle.toFixed(2)})`} aria-hidden>
      <line x1={0} y1={-19} x2={0} y2={19} className="torso-body" />
      <path d="M3,-5 L11,0 L3,5" className="torso-nose" />
    </g>
  );
}

function FootOrientationTicks({ pose, S, A }: { pose: DancerPose; S: (p: Vec) => Vec; A: (d: number) => number; rot: number }) {
  // Small open chevron just beyond the toes of a moving foot: foot orientation.
  const f = pose.L.moving ? pose.L : pose.R.moving ? pose.R : undefined;
  if (!f) return null;
  const p = S(f.pos);
  const ang = A(f.angle);
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${ang})`} className={`orient-tick orient-${pose.role}`} aria-hidden>
      <line x1={14} y1={0} x2={24} y2={0} markerEnd={`url(#arrow-open-${pose.role})`} />
    </g>
  );
}

function TravelArrow({ a, b, role }: { a: Vec; b: Vec; role: Role }) {
  const d = sub(b, a);
  const L = len(d);
  const ang = (Math.atan2(d.y, d.x) * 180) / Math.PI;
  return (
    <g className={`travel travel-${role}`} transform={`translate(${a.x} ${a.y}) rotate(${ang})`} aria-hidden>
      <path d={`M0,-6 L${L - 10},-6 L${L - 10},-12 L${L},0 L${L - 10},12 L${L - 10},6 L0,6 Z`} />
    </g>
  );
}

function RotationArc({ c, role, dir, deg, startAngle, u }: { c: Vec; role: Role; dir: 'cw' | 'ccw' | 'none'; deg: number; startAngle: number; u: number }) {
  const R = Math.min(34, 40 * u);
  const sweep = Math.min(Math.abs(deg), 330);
  // In SVG space, CW-from-above is positive (clockwise on screen) because y is flipped.
  const sgn = dir === 'cw' ? 1 : -1;
  const a0 = (startAngle * Math.PI) / 180;
  const a1 = ((startAngle + sgn * sweep) * Math.PI) / 180;
  const p0 = { x: c.x + Math.cos(a0) * R, y: c.y + Math.sin(a0) * R };
  const p1 = { x: c.x + Math.cos(a1) * R, y: c.y + Math.sin(a1) * R };
  const large = sweep > 180 ? 1 : 0;
  const sweepFlag = sgn > 0 ? 1 : 0;
  const lp = { x: c.x + Math.cos((a0 + a1) / 2) * (R + 16 * u), y: c.y + Math.sin((a0 + a1) / 2) * (R + 16 * u) };
  return (
    <g className={`rot-arc rot-${dir} rot-${role}`} aria-hidden>
      <path d={`M${p0.x},${p0.y} A${R},${R} 0 ${large} ${sweepFlag} ${p1.x},${p1.y}`} strokeWidth={2 * u} strokeDasharray={dir === 'ccw' ? `${5 * u} ${3 * u}` : undefined} markerEnd={`url(#arrow-${role})`} />
      <text x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="central" className="rot-text">
        {dir === 'cw' ? '↻ CW' : '↺ CCW'} {fmtDeg(deg)}
      </text>
    </g>
  );
}

export function describePoses(pattern: PatternDefinition, poses: DancerPose[], beat: number): string {
  const parts: string[] = [`${pattern.name}, beat ${beat.toFixed(1)} of ${pattern.totalBeats}.`];
  for (const p of poses) {
    if (pattern.soloRoles && !pattern.soloRoles.includes(p.role)) continue;
    const w = p.weightR > 0.8 ? 'weight on right foot' : p.weightR < 0.2 ? 'weight on left foot' : 'weight shared between feet';
    const e = p.lastEvent;
    parts.push(`${p.role === 'leader' ? 'Leader' : 'Follower'}: ${e ? `count ${e.count}, ${e.instruction}` : 'start position'}; ${w}.`);
  }
  return parts.join(' ');
}

export { PX_PER_M };
