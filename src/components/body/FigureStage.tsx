/**
 * FigureStage — renders both articulated dancers from any camera, plus the
 * instructional overlays (footprints, hand connections, trails, ghosts,
 * rotation and travel arrows, body-part isolation).
 *
 * Pure SVG, no 3D library: every view is a projection of bodyAt() — the same
 * world coordinates — so all perspectives depict the same pose.
 */
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react';
import { connectionAt, poseAt, stopsOf } from '../../engine/sampler';
import type { PatternDefinition, Role } from '../../engine/types';
import { viewRotation, type Orientation } from '../../engine/view';
import { basisOf, floorMatrix, presetAngles, PRESET_LABEL, project, PX, type Basis, type Camera, type CameraPreset } from '../../body/camera';
import { describeHands, handEvents, linkCode, linkLabel, trailsOf } from '../../body/derive';
import type { Skeleton } from '../../body/skeleton';
import { bodyAt, isHandPart, type BodyFrame } from '../../body/solve';
import type { BodyTrack, Side } from '../../body/types';
import { add3, v3, yawDir, type V3 } from '../../body/vec3';
import { FOOT_PATH } from '../floor/Footprint';
import type { RoleMode } from '../floor/Floor';

export type FigureView = 'overhead' | 'front' | 'side' | '3d' | 'combined' | 'hands';

export type Isolation = 'full' | 'feet' | 'legs' | 'torso' | 'arms' | 'hands' | 'connected' | 'head' | 'partner';

export const ISOLATION_LABEL: Record<Isolation, string> = {
  full: 'Complete body',
  feet: 'Feet only',
  legs: 'Legs and feet',
  torso: 'Torso and shoulders',
  arms: 'Arms only',
  hands: 'Hands only',
  connected: 'Connected hands',
  head: 'Head and body orientation',
  partner: 'Partner connection',
};

export type HandId = 'leader-L' | 'leader-R' | 'follower-L' | 'follower-R';
export type PartnerDisplay = 'full' | 'ghost' | 'hands' | 'hidden';

export interface BodyOptions {
  footprints: boolean;
  floor: boolean;
  handLabels: boolean;
  expandedLabels: boolean;
  connection: boolean;
  partnerState: boolean;
  roleTags: boolean;
  trailHands: boolean;
  trailConnected: boolean;
  trailCentre: boolean;
  trailFeet: boolean;
  trailShoulders: boolean;
  ghosts: 'off' | 'adjacent' | 'counts';
  isolate: Isolation;
  ghostRest: boolean;
  followHand: HandId | '';
  rotation: boolean;
  travel: boolean;
  frontFrom: 'follower-end' | 'leader-end';
}

export const DEFAULT_BODY: BodyOptions = {
  footprints: true,
  floor: true,
  handLabels: true,
  expandedLabels: false,
  connection: true,
  partnerState: true,
  roleTags: true,
  trailHands: false,
  trailConnected: false,
  trailCentre: false,
  trailFeet: false,
  trailShoulders: false,
  ghosts: 'off',
  isolate: 'full',
  ghostRest: true,
  followHand: '',
  rotation: true,
  travel: true,
  frontFrom: 'follower-end',
};

/** Options each view starts from (the user's layer choices are applied on top). */
export function viewDefaults(view: FigureView): Partial<BodyOptions> {
  switch (view) {
    case 'combined':
      return { footprints: true, trailCentre: true, trailConnected: true };
    case 'hands':
      return { isolate: 'connected', trailConnected: true, footprints: false };
    case 'front':
    case 'side':
      return { footprints: false };
    default:
      return {};
  }
}

interface Props {
  pattern: PatternDefinition;
  track: BodyTrack;
  beat: number;
  view: FigureView;
  options: BodyOptions;
  orientation?: Orientation;
  roleMode?: RoleMode;
  /** Practice: how to show the role you are NOT practising. */
  partnerDisplay?: PartnerDisplay;
  className?: string;
  label?: string;
  compact?: boolean;
  /** Initial 3D preset. */
  preset?: CameraPreset;
  /** Hide the in-stage 3D camera controls (contact sheets, print). */
  static?: boolean;
  aspect?: number;
}

const ROLES: Role[] = ['leader', 'follower'];
const SIDES: Side[] = ['L', 'R'];

type Group = 'feet' | 'legs' | 'pelvis' | 'torso' | 'shoulders' | 'head' | 'arm' | 'hand';

interface Prim {
  depth: number;
  key: string;
  node: ReactNode;
}

function emphasised(iso: Isolation, g: Group, armConnected: boolean): boolean {
  switch (iso) {
    case 'full':
      return true;
    case 'feet':
      return g === 'feet';
    case 'legs':
      return g === 'feet' || g === 'legs' || g === 'pelvis';
    case 'torso':
      return g === 'torso' || g === 'shoulders' || g === 'pelvis';
    case 'arms':
      return g === 'arm' || g === 'hand' || g === 'shoulders';
    case 'hands':
      return g === 'hand';
    case 'connected':
      return (g === 'arm' || g === 'hand') && armConnected;
    case 'head':
      return g === 'head' || g === 'shoulders' || g === 'torso';
    case 'partner':
      return g === 'hand' || g === 'shoulders' || g === 'torso' || (g === 'arm' && armConnected);
  }
}

function fmt(n: number) {
  return n.toFixed(2);
}

function cameraFor(view: FigureView, rot: number, opt: BodyOptions, orbit: OrbitState, target: V3): Camera {
  switch (view) {
    case 'overhead':
    case 'combined':
    case 'hands': {
      const a = presetAngles('overhead', rot);
      return { kind: 'ortho', az: a.az, pitch: a.pitch, dist: 6, target };
    }
    case 'side':
      return { kind: 'ortho', az: rot === 180 ? -90 : 90, pitch: 0, dist: 6, target };
    case 'front':
      return { kind: 'ortho', az: opt.frontFrom === 'follower-end' ? 180 : 0, pitch: 0, dist: 6, target };
    case '3d':
      return { kind: 'persp', az: orbit.az, pitch: orbit.pitch, dist: orbit.dist, target };
  }
}

interface OrbitState {
  az: number;
  pitch: number;
  dist: number;
  pan: { x: number; y: number };
  follow: 'both' | 'leader' | 'follower' | 'fixed';
  preset: CameraPreset | 'custom';
}

function orbitFrom(preset: CameraPreset): OrbitState {
  const a = presetAngles(preset);
  const follow = preset === 'leader-pov' ? 'leader' : preset === 'follower-pov' ? 'follower' : 'both';
  return { az: a.az, pitch: a.pitch, dist: preset.endsWith('pov') ? 3.2 : 5.2, pan: { x: 0, y: 0 }, follow, preset };
}

export function FigureStage({ pattern, track, beat, view, options: opt, orientation = 'audience', roleMode = 'combined', partnerDisplay = 'full', className, label, compact, preset = 'three-quarter-front', static: isStatic, aspect: fixedAspect }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 640, h: 400 });
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 10 && r.height > 10) setSize({ w: r.width, h: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const aspect = fixedAspect ?? size.w / Math.max(1, size.h);

  const [orbit, setOrbit] = useState<OrbitState>(() => orbitFrom(preset));
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [view, pattern.id]);

  const rot = viewRotation(orientation);
  const trails = useMemo(() => trailsOf(pattern, track), [pattern, track]);
  const frame: BodyFrame = useMemo(() => bodyAt(pattern, track, beat), [pattern, track, beat]);

  const visibleRole = (r: Role) => !pattern.soloRoles || pattern.soloRoles.includes(r);
  const ghostRole = (r: Role) => roleMode !== 'combined' && roleMode !== r;

  // Camera target: pattern centre (fixed), or a followed dancer in 3D.
  const centre = useMemo(() => {
    let sx = 0;
    let sy = 0;
    let n = 0;
    for (const r of ROLES) {
      if (!visibleRole(r)) continue;
      for (const c of trails.centre[r]) {
        sx += c.x;
        sy += c.y;
        n++;
      }
    }
    return v3(sx / Math.max(1, n), sy / Math.max(1, n), 0.9);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trails]);
  let target = centre;
  if (view === '3d' && orbit.follow !== 'fixed') {
    const roles = orbit.follow === 'both' ? ROLES.filter(visibleRole) : [orbit.follow as Role];
    const pts = roles.map((r) => frame[r].pelvis);
    target = v3(pts.reduce((a, p) => a + p.x, 0) / pts.length, pts.reduce((a, p) => a + p.y, 0) / pts.length, 0.95);
  }
  let cam = cameraFor(view, rot, opt, orbit, target);
  // Practice POV presets follow the dancer's facing: the camera sits behind them.
  if (view === '3d' && (orbit.preset === 'leader-pov' || orbit.preset === 'follower-pov')) {
    const who = orbit.preset === 'leader-pov' ? frame.leader : frame.follower;
    const ahead = add3(who.pelvis, add3(yawDir(who.yaw.body), v3(0, 0, 0)));
    cam = { ...cam, az: who.yaw.body, target: v3(ahead.x * 0.5 + who.pelvis.x * 0.5, ahead.y * 0.5 + who.pelvis.y * 0.5, 1.1) };
  }
  const basis = basisOf(cam);
  const P = (p: V3) => project(cam, basis, p);

  // Fit: bound the whole pattern (heads, hands, feet) in this camera, so the
  // frame doesn't jump while the dancers move. Follow cameras keep the size.
  const fit = useMemo(() => {
    const pts: V3[] = [];
    for (let i = 0; i < trails.frames.length; i += 3) {
      const f = trails.frames[i];
      for (const r of ROLES) {
        if (!visibleRole(r)) continue;
        const s = f[r];
        pts.push(add3(s.head, v3(0, 0, s.P.headR)), s.hand.L, s.hand.R, s.toe.L, s.toe.R, s.heel.L, s.heel.R);
      }
    }
    const camFit = view === '3d' ? { ...cam, target: centre } : { ...cam, target: centre };
    const b = basisOf(camFit);
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of pts) {
      const q = project(camFit, b, p);
      minX = Math.min(minX, q.x);
      maxX = Math.max(maxX, q.x);
      minY = Math.min(minY, q.y);
      maxY = Math.max(maxY, q.y);
    }
    const pad = (compact ? 0.18 : 0.3) * PX;
    return { minX: minX - pad, minY: minY - pad * (view === 'front' || view === 'side' || view === '3d' ? 1.6 : 1.25), maxX: maxX + pad, maxY: maxY + pad };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trails, view, cam.az, cam.pitch, cam.dist, cam.kind, centre, compact, rot]);

  let w = Math.max(fit.maxX - fit.minX, 120);
  let h = Math.max(fit.maxY - fit.minY, 120);
  let cx = (fit.minX + fit.maxX) / 2;
  let cy = (fit.minY + fit.maxY) / 2;
  if (view === '3d' && orbit.follow !== 'fixed') {
    // keep the followed subject centred
    cx = 0;
    cy = -0.12 * PX;
    h = Math.max(h, 2.5 * PX);
    w = Math.max(w, 2.5 * PX);
  }
  if (w / h > aspect) h = w / aspect;
  else w = h * aspect;
  w /= zoom;
  h /= zoom;
  const vb = { x: cx - w / 2 + pan.x + (view === '3d' ? orbit.pan.x : 0), y: cy - h / 2 + pan.y + (view === '3d' ? orbit.pan.y : 0), w, h };
  const u = vb.w / Math.max(1, size.w); // svg units per CSS px

  // ---------------------------------------------------------------- figures

  const connectedArms = new Set<string>();
  for (const a of frame.links) {
    if (a.weight <= 0) continue;
    if (isHandPart(a.link.leader)) connectedArms.add(`leader-${a.link.leader[0]}`);
    if (isHandPart(a.link.follower)) connectedArms.add(`follower-${a.link.follower[0]}`);
  }

  function figure(sk: Skeleton, keyp: string, mode: 'main' | 'ghost' | 'history', iso: Isolation): Prim[] {
    const role = sk.role;
    const prims: Prim[] = [];
    const k = (s: string) => `${keyp}-${s}`;
    const dim = (g: Group, side?: Side) => {
      const armConn = side ? connectedArms.has(`${role}-${side}`) : false;
      return mode === 'main' && !emphasised(iso, g, armConn);
    };
    const seg = (a: V3, b: V3, g: Group, side: Side | 'C', width: number, name: string) => {
      const pa = P(a);
      const pb = P(b);
      const s = (pa.s + pb.s) / 2;
      const off = dim(g, side === 'C' ? undefined : side);
      if (off && !opt.ghostRest) return;
      prims.push({
        depth: (pa.depth + pb.depth) / 2,
        key: k(name),
        node: (
          <line
            key={k(name)}
            x1={fmt(pa.x)}
            y1={fmt(pa.y)}
            x2={fmt(pb.x)}
            y2={fmt(pb.y)}
            className={`bf-seg bf-${g} side-${side}${off ? ' is-dim' : ''}`}
            strokeWidth={fmt(width * u * s * (compact ? 0.85 : 1))}
            data-part={name}
          />
        ),
      });
    };
    const dot = (p: V3, g: Group, side: Side | 'C', r: number, name: string, cls = 'bf-joint') => {
      const q = P(p);
      const off = dim(g, side === 'C' ? undefined : side);
      if (off && !opt.ghostRest) return;
      prims.push({ depth: q.depth - 0.001, key: k(name), node: <circle key={k(name)} cx={fmt(q.x)} cy={fmt(q.y)} r={fmt(r * u * q.s)} className={`${cls} side-${side}${off ? ' is-dim' : ''}`} data-part={name} /> });
    };
    // legs and feet
    for (const s of SIDES) {
      seg(sk.hip[s], sk.knee[s], 'legs', s, 4.6, `thigh${s}`);
      seg(sk.knee[s], sk.ankle[s], 'legs', s, 4.2, `shank${s}`);
      const weighted = s === 'R' ? sk.weightR > 0.6 : sk.weightR < 0.4;
      seg(sk.heel[s], sk.toe[s], 'feet', s, weighted ? 5 : 3.4, `foot${s}`);
      dot(sk.knee[s], 'legs', s, 2.6, `knee${s}`);
      dot(sk.ankle[s], 'feet', s, 2.3, `ankle${s}`);
    }
    // pelvis + spine + shoulders + head
    seg(sk.hip.L, sk.hip.R, 'pelvis', 'C', 4.4, 'pelvis');
    seg(sk.pelvis, sk.chest, 'torso', 'C', 5.4, 'spine');
    seg(sk.shoulder.L, sk.shoulder.R, 'shoulders', 'C', 4.8, 'shoulders');
    seg(sk.chest, sk.neck, 'torso', 'C', 3.6, 'neck');
    {
      const q = P(sk.head);
      const off = dim('head');
      if (!(off && !opt.ghostRest)) {
        const nose = P(add3(sk.head, add3(yawDir(sk.yaw.head), v3(0, 0, 0))));
        const dir = { x: nose.x - q.x, y: nose.y - q.y };
        const L = Math.hypot(dir.x, dir.y) || 1;
        const r = sk.P.headR * PX * q.s;
        const reach = Math.min(1, L / (PX * q.s));
        const nx = q.x + (dir.x / L) * r * 1.45 * reach;
        const ny = q.y + (dir.y / L) * r * 1.45 * reach;
        const sx = q.x + (dir.x / L) * r * 0.75 * reach;
        const sy = q.y + (dir.y / L) * r * 0.75 * reach;
        prims.push({
          depth: q.depth,
          key: k('head'),
          node: (
            <g key={k('head')} className={`bf-head${off ? ' is-dim' : ''}`} data-part="head">
              <circle cx={fmt(q.x)} cy={fmt(q.y)} r={fmt(r)} strokeWidth={fmt(3 * u * q.s)} />
              <line x1={fmt(sx)} y1={fmt(sy)} x2={fmt(nx)} y2={fmt(ny)} className="bf-nose" strokeWidth={fmt(2.4 * u * q.s)} />
            </g>
          ),
        });
      }
    }
    // arms and hands
    for (const s of SIDES) {
      seg(sk.shoulder[s], sk.elbow[s], 'arm', s, 4, `upper${s}`);
      seg(sk.elbow[s], sk.hand[s], 'arm', s, 3.6, `fore${s}`);
      dot(sk.shoulder[s], 'shoulders', s, 2.6, `shoulderJ${s}`);
      dot(sk.elbow[s], 'arm', s, 2.4, `elbow${s}`);
      dot(sk.hand[s], 'hand', s, 4.2, `hand${s}`, `bf-hand bf-hand-${s}`);
      if (mode === 'main' && opt.handLabels && !dim('hand', s) && !(opt.connection && connectedArms.has(`${role}-${s}`))) {
        const q = P(sk.hand[s]);
        const ch = P(sk.chest);
        const dx = q.x - ch.x;
        const dy = q.y - ch.y;
        const L = Math.hypot(dx, dy) || 1;
        prims.push({
          depth: q.depth - 0.002,
          key: k(`hl${s}`),
          node: (
            <text key={k(`hl${s}`)} x={fmt(q.x + (dx / L) * 10 * u)} y={fmt(q.y + (dy / L) * 10 * u)} className={`bf-hand-label side-${s}`} fontSize={fmt(10 * u)} textAnchor="middle" dominantBaseline="central">
              {s}
            </text>
          ),
        });
      }
    }
    return prims;
  }

  const showGhostsAt = useMemo(() => {
    const stops = stopsOf(pattern).map((s) => s.beat);
    if (opt.ghosts === 'off') return [] as number[];
    if (opt.ghosts === 'counts') return stops.filter((b) => Math.abs(b - beat) > 0.05);
    let prev: number | undefined;
    let next: number | undefined;
    for (const b of stops) {
      if (b < beat - 0.05) prev = b;
      if (b > beat + 0.05 && next === undefined) next = b;
    }
    return [prev, next].filter((b): b is number => b !== undefined);
  }, [opt.ghosts, pattern, beat]);

  const prims: Prim[] = [];
  const ghostPrims: ReactNode[] = [];
  for (const gb of showGhostsAt) {
    const gf = bodyAt(pattern, track, gb);
    for (const r of ROLES) {
      if (!visibleRole(r)) continue;
      const gp = figure(gf[r], `g${gb}-${r}`, 'ghost', 'full');
      ghostPrims.push(
        <g key={`g${gb}-${r}`} className={`bf-figure bf-${r} is-ghost-pose`} opacity={0.22}>
          {gp.sort((a, b) => b.depth - a.depth).map((p) => p.node)}
        </g>,
      );
    }
  }
  const figureNodes: { role: Role; prims: Prim[]; ghost: boolean }[] = [];
  for (const r of ROLES) {
    if (!visibleRole(r)) continue;
    const isPartner = ghostRole(r);
    if (isPartner && partnerDisplay === 'hidden') continue;
    if (isPartner && partnerDisplay === 'hands') {
      const sk = frame[r];
      for (const s of SIDES) {
        const q = P(sk.hand[s]);
        prims.push({ depth: q.depth, key: `pt-${r}-${s}`, node: <circle key={`pt-${r}-${s}`} cx={fmt(q.x)} cy={fmt(q.y)} r={fmt(7 * u)} className={`bf-hand-target bf-${r}`} /> });
      }
      continue;
    }
    figureNodes.push({ role: r, prims: figure(frame[r], r, 'main', opt.isolate), ghost: isPartner });
  }
  // Interleave both figures by depth so overlapping limbs stay readable.
  for (const fn of figureNodes) for (const p of fn.prims) prims.push({ ...p, node: <g key={p.key} className={`bf-figure bf-${fn.role}${fn.ghost ? ' is-ghost' : ''}`}>{p.node}</g> });
  prims.sort((a, b) => b.depth - a.depth);

  // ---------------------------------------------------------------- floor

  const floorNodes: ReactNode[] = [];
  if (opt.floor) {
    const xs = trails.centre.leader.concat(trails.centre.follower).map((c) => c.x);
    const x0 = Math.floor((Math.min(...xs) - 1.2) * 2) / 2;
    const x1 = Math.ceil((Math.max(...xs) + 1.2) * 2) / 2;
    const y0 = -1.5;
    const y1 = 1.5;
    const visibleP = (p: V3) => cam.kind === 'ortho' || P(p).depth > 0.3;
    const line = (a: V3, b: V3, cls: string, key: string) => {
      if (!visibleP(a) || !visibleP(b)) return;
      const pa = P(a);
      const pb = P(b);
      floorNodes.push(<line key={key} x1={fmt(pa.x)} y1={fmt(pa.y)} x2={fmt(pb.x)} y2={fmt(pb.y)} className={cls} />);
    };
    if (!(view === 'front' || view === 'side')) {
      const quad = [v3(x0, -0.55, 0), v3(x1, -0.55, 0), v3(x1, 0.55, 0), v3(x0, 0.55, 0)];
      if (quad.every(visibleP)) floorNodes.push(<polygon key="slot" className="bf-slot" points={quad.map((q) => `${fmt(P(q).x)},${fmt(P(q).y)}`).join(' ')} />);
      for (let x = x0; x <= x1 + 1e-6; x += 0.5) line(v3(x, y0, 0), v3(x, y1, 0), 'bf-grid', `gx${x}`);
      for (let y = y0; y <= y1 + 1e-6; y += 0.5) line(v3(x0, y, 0), v3(x1, y, 0), Math.abs(y) < 1e-6 ? 'bf-grid bf-grid-axis' : 'bf-grid', `gy${y}`);
    } else {
      line(v3(x0, 0, 0), v3(x1, 0, 0), 'bf-ground', 'ground');
      line(v3(0, x0, 0), v3(0, x1, 0), 'bf-ground', 'ground2');
    }
  }
  if (opt.footprints) {
    for (const r of ROLES) {
      if (!visibleRole(r) || (ghostRole(r) && partnerDisplay !== 'full' && partnerDisplay !== 'ghost')) continue;
      const pose = poseAt(pattern, r, beat);
      for (const s of SIDES) {
        const f = pose[s];
        const st = f.weight > 0.8 ? 'weighted' : f.weight < 0.2 ? 'unweighted' : 'partial';
        floorNodes.push(
          <g key={`fp-${r}-${s}`} className={`fp fp-${r} fp-${st} bf-print${ghostRole(r) ? ' is-ghost' : ''}`} transform={floorMatrix(cam, basis, v3(f.pos.x, f.pos.y, 0.002), f.angle)}>
            <path className="fp-sole" d={FOOT_PATH[s]} />
            {st !== 'unweighted' && <path className="fp-texture" d={FOOT_PATH[s]} fill={r === 'leader' ? 'url(#hatch-leader)' : 'url(#dots-follower)'} />}
          </g>,
        );
      }
    }
  }

  // ---------------------------------------------------------------- overlays

  const poly = (pts: (V3 | null)[], cls: string, key: string, upto?: number) => {
    const segs: string[][] = [[]];
    pts.forEach((p, i) => {
      if (upto !== undefined && i > upto) return;
      if (!p || (cam.kind === 'persp' && P(p).depth < 0.3)) {
        if (segs[segs.length - 1].length) segs.push([]);
        return;
      }
      const q = P(p);
      segs[segs.length - 1].push(`${fmt(q.x)},${fmt(q.y)}`);
    });
    return segs.filter((s) => s.length > 1).map((s, i) => <polyline key={`${key}-${i}`} points={s.join(' ')} className={cls} />);
  };
  const idx = Math.min(trails.beats.length - 1, Math.round(beat / 0.1));
  const trailNodes: ReactNode[] = [];
  for (const r of ROLES) {
    if (!visibleRole(r) || ghostRole(r)) continue;
    if (opt.trailCentre) {
      trailNodes.push(...poly(trails.centre[r], `bf-trail bf-trail-centre bf-${r} is-future`, `tc-${r}-f`));
      trailNodes.push(...poly(trails.centre[r], `bf-trail bf-trail-centre bf-${r}`, `tc-${r}`, idx));
    }
    if (opt.trailFeet)
      for (const s of SIDES) {
        trailNodes.push(...poly(trails.ankle[r][s].map((p) => v3(p.x, p.y, 0.004)), `bf-trail bf-trail-foot side-${s} bf-${r}`, `tf-${r}-${s}`, idx));
      }
    if (opt.trailHands)
      for (const s of SIDES) {
        trailNodes.push(...poly(trails.hand[r][s], `bf-trail bf-trail-hand side-${s} bf-${r} is-future`, `th-${r}-${s}-f`));
        trailNodes.push(...poly(trails.hand[r][s], `bf-trail bf-trail-hand side-${s} bf-${r}`, `th-${r}-${s}`, idx));
      }
    if (opt.trailShoulders) {
      for (const st of stopsOf(pattern)) {
        const fi = Math.min(trails.frames.length - 1, Math.round(st.beat / 0.1));
        const sk = trails.frames[fi][r];
        const a = P(v3(sk.shoulder.L.x, sk.shoulder.L.y, 0.006));
        const b = P(v3(sk.shoulder.R.x, sk.shoulder.R.y, 0.006));
        trailNodes.push(<line key={`ts-${r}-${st.beat}`} x1={fmt(a.x)} y1={fmt(a.y)} x2={fmt(b.x)} y2={fmt(b.y)} className={`bf-trail-shoulder bf-${r}${st.beat <= beat + 1e-6 ? '' : ' is-future'}`} />);
      }
    }
  }
  if (opt.trailConnected) {
    for (const id of Object.keys(trails.link)) {
      trailNodes.push(...poly(trails.link[id], 'bf-trail bf-trail-link is-future', `tl-${id}-f`));
      trailNodes.push(...poly(trails.link[id], 'bf-trail bf-trail-link', `tl-${id}`, idx));
    }
  }
  // Follow the hand
  const followNodes: ReactNode[] = [];
  if (opt.followHand) {
    const [r, s] = opt.followHand.split('-') as [Role, Side];
    const pts = trails.hand[r][s];
    followNodes.push(...poly(pts, `bf-follow is-future bf-${r}`, 'fh-f'));
    followNodes.push(...poly(pts, `bf-follow bf-${r}`, 'fh', idx));
    for (const st of stopsOf(pattern)) {
      const fi = Math.min(pts.length - 1, Math.round(st.beat / 0.1));
      const q = P(pts[fi]);
      followNodes.push(
        <g key={`fhs-${st.beat}`} className="bf-follow-stop">
          <circle cx={fmt(q.x)} cy={fmt(q.y)} r={fmt(3 * u)} />
          <text x={fmt(q.x + 6 * u)} y={fmt(q.y - 6 * u)} fontSize={fmt(9.5 * u)}>
            {st.label === 'Start' ? 'S' : st.label}
          </text>
        </g>,
      );
    }
    for (const ev of handEvents(pattern, track)) {
      const fi = Math.min(pts.length - 1, Math.round(ev.beat / 0.1));
      const q = P(pts[fi]);
      followNodes.push(<rect key={`fhe-${ev.beat}-${ev.kind}`} x={fmt(q.x - 4 * u)} y={fmt(q.y - 4 * u)} width={fmt(8 * u)} height={fmt(8 * u)} transform={`rotate(45 ${fmt(q.x)} ${fmt(q.y)})`} className={`bf-follow-event ev-${ev.kind}`}><title>{`${ev.kind} at beat ${ev.beat}`}</title></rect>);
    }
  }

  // Connection markers
  const connNodes: ReactNode[] = [];
  if (opt.connection) {
    for (const a of frame.links) {
      if (a.weight <= 0.02) continue;
      const lh = isHandPart(a.link.leader);
      const fh = isHandPart(a.link.follower);
      if (!visibleRole('leader') || !visibleRole('follower')) continue;
      const q = P(a.point);
      connNodes.push(
        <g key={`c-${a.link.id}`} className={`bf-conn ${a.connected ? 'is-on' : 'is-pending'} bf-conn-${a.link.type}`} data-link={a.link.id}>
          <circle cx={fmt(q.x)} cy={fmt(q.y)} r={fmt((lh && fh ? 8 : 6.5) * u * q.s)} strokeWidth={fmt(2 * u)} />
          {opt.handLabels && (
            <text x={fmt(q.x)} y={fmt(q.y - 13 * u * q.s)} fontSize={fmt(9.5 * u)} textAnchor="middle" className="bf-conn-label">
              {opt.expandedLabels ? linkLabel(a.link) : linkCode(a.link)}
              {a.connected ? '' : a.phase === 'approach' ? ' · connecting' : ' · releasing'}
            </text>
          )}
        </g>,
      );
    }
  }
  // Partner connection state (qualitative)
  const stateNodes: ReactNode[] = [];
  const cs = connectionAt(pattern, beat);
  if (opt.partnerState && cs && cs.hold !== 'none' && visibleRole('leader') && visibleRole('follower') && (view !== 'front')) {
    const a = frame.leader.pelvis;
    const b = frame.follower.pelvis;
    const pa = P(v3(a.x, a.y, 0.01));
    const pb = P(v3(b.x, b.y, 0.01));
    const mx = (pa.x + pb.x) / 2;
    const my = (pa.y + pb.y) / 2;
    const dx = pb.x - pa.x;
    const dy = pb.y - pa.y;
    const L = Math.hypot(dx, dy) || 1;
    const ux = dx / L;
    const uy = dy / L;
    const chev = (x: number, y: number, dir: 1 | -1, key: string) => {
      const s = 6 * u;
      const tx = x + ux * s * dir;
      const ty = y + uy * s * dir;
      return <path key={key} d={`M${fmt(x - uy * s)},${fmt(y + ux * s)} L${fmt(tx)},${fmt(ty)} L${fmt(x + uy * s)},${fmt(y - ux * s)}`} className="bf-state-chev" strokeWidth={fmt(2 * u)} />;
    };
    const kind = cs.kind;
    stateNodes.push(<line key="st-line" x1={fmt(pa.x)} y1={fmt(pa.y)} x2={fmt(pb.x)} y2={fmt(pb.y)} className={`bf-state-line st-${kind}`} strokeWidth={fmt(1.4 * u)} />);
    if (kind === 'compression') {
      stateNodes.push(chev(mx - ux * 14 * u, my - uy * 14 * u, 1, 'c1'), chev(mx + ux * 14 * u, my + uy * 14 * u, -1, 'c2'));
    } else if (kind === 'stretch' || kind === 'leverage') {
      stateNodes.push(chev(mx - ux * 8 * u, my - uy * 8 * u, -1, 's1'), chev(mx + ux * 8 * u, my + uy * 8 * u, 1, 's2'));
    }
  }
  // Rotation and travel arrows
  const arrowNodes: ReactNode[] = [];
  if (opt.rotation || opt.travel) {
    const ahead = bodyAt(pattern, track, Math.min(pattern.totalBeats, beat + 0.6));
    for (const r of ROLES) {
      if (!visibleRole(r) || ghostRole(r)) continue;
      const now = frame[r];
      const nx = ahead[r];
      if (opt.rotation) {
        const d = nx.yaw.shoulders - now.yaw.shoulders;
        if (Math.abs(d) > 12) {
          const R = 0.24;
          const c = add3(now.head, v3(0, 0, now.P.headR + 0.12));
          const pts: string[] = [];
          const n = 18;
          const span = Math.max(-300, Math.min(300, d));
          let last = { x: 0, y: 0 };
          let prev = { x: 0, y: 0 };
          for (let i = 0; i <= n; i++) {
            const a = ((now.yaw.shoulders + 180 + (span * i) / n) * Math.PI) / 180;
            const q = P(v3(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R, c.z));
            prev = last;
            last = { x: q.x, y: q.y };
            pts.push(`${fmt(q.x)},${fmt(q.y)}`);
          }
          const ang = Math.atan2(last.y - prev.y, last.x - prev.x);
          const hs = 7 * u;
          const head = `M${fmt(last.x + Math.cos(ang) * hs)},${fmt(last.y + Math.sin(ang) * hs)} L${fmt(last.x + Math.cos(ang + 2.4) * hs)},${fmt(last.y + Math.sin(ang + 2.4) * hs)} L${fmt(last.x + Math.cos(ang - 2.4) * hs)},${fmt(last.y + Math.sin(ang - 2.4) * hs)} Z`;
          arrowNodes.push(
            <g key={`rot-${r}`} className={`bf-rot bf-${r} rot-${d < 0 ? 'cw' : 'ccw'}`}>
              <polyline points={pts.join(' ')} strokeWidth={fmt(2.2 * u)} />
              <path d={head} />
              <title>{`${r} turning ${d < 0 ? 'clockwise' : 'counter-clockwise'} (seen from above)`}</title>
            </g>,
          );
        }
      }
      if (opt.travel) {
        const a = v3(now.pelvis.x, now.pelvis.y, 0.01);
        const b = v3(nx.pelvis.x, nx.pelvis.y, 0.01);
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        if (dist > 0.07) {
          const pa = P(a);
          const pb = P(b);
          const ang = Math.atan2(pb.y - pa.y, pb.x - pa.x);
          const hs = 7 * u;
          arrowNodes.push(
            <g key={`tr-${r}`} className={`bf-travel bf-${r}`}>
              <line x1={fmt(pa.x)} y1={fmt(pa.y)} x2={fmt(pb.x)} y2={fmt(pb.y)} strokeWidth={fmt(2.4 * u)} />
              <path d={`M${fmt(pb.x + Math.cos(ang) * hs)},${fmt(pb.y + Math.sin(ang) * hs)} L${fmt(pb.x + Math.cos(ang + 2.5) * hs)},${fmt(pb.y + Math.sin(ang + 2.5) * hs)} L${fmt(pb.x + Math.cos(ang - 2.5) * hs)},${fmt(pb.y + Math.sin(ang - 2.5) * hs)} Z`} />
            </g>,
          );
        }
      }
    }
  }
  // Role tags above heads (readable without colour)
  const tagNodes: ReactNode[] = [];
  if (opt.roleTags) {
    const tags: { r: Role; x: number; y: number; anchor: 'middle' | 'start' | 'end' }[] = [];
    for (const r of ROLES) {
      if (!visibleRole(r) || (ghostRole(r) && partnerDisplay === 'hidden')) continue;
      const sk = frame[r];
      const q = P(add3(sk.head, v3(0, 0, sk.P.headR + 0.06)));
      const above = view === 'overhead' || view === 'combined' || view === 'hands' ? { x: q.x, y: q.y - sk.P.headR * PX - 9 * u } : { x: q.x, y: q.y - 4 * u };
      tags.push({ r, x: above.x, y: above.y, anchor: 'middle' });
    }
    // When the dancers pass, the two tags would print on top of each other: split them sideways.
    if (tags.length === 2) {
      const [a, b] = tags;
      if (Math.abs(a.x - b.x) < 58 * u && Math.abs(a.y - b.y) < 14 * u) {
        const mid = (a.x + b.x) / 2;
        const y = Math.min(a.y, b.y);
        const [left, right] = a.x <= b.x ? [a, b] : [b, a];
        left.x = mid - 3 * u;
        left.anchor = 'end';
        right.x = mid + 3 * u;
        right.anchor = 'start';
        left.y = right.y = y;
      }
    }
    for (const t of tags)
      tagNodes.push(
        <text key={`tag-${t.r}`} x={fmt(t.x)} y={fmt(t.y)} className={`bf-tag bf-${t.r}`} fontSize={fmt(10 * u)} textAnchor={t.anchor}>
          {t.r === 'leader' ? 'Leader' : 'Follower'}
        </text>,
      );
  }

  // ---------------------------------------------------------------- interaction

  const drag = useRef<{ x: number; y: number; az: number; pitch: number; pan: { x: number; y: number }; mode: 'orbit' | 'pan' } | null>(null);
  const onDown = (e: RPE<SVGSVGElement>) => {
    if (isStatic) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const isPan = view !== '3d' || e.shiftKey || e.button === 2;
    drag.current = { x: e.clientX, y: e.clientY, az: orbit.az, pitch: orbit.pitch, pan: view === '3d' ? orbit.pan : pan, mode: isPan ? 'pan' : 'orbit' };
  };
  const onMove = (e: RPE<SVGSVGElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (d.mode === 'orbit') setOrbit((o) => ({ ...o, az: d.az - dx * 0.45, pitch: Math.max(-5, Math.min(89, d.pitch + dy * 0.35)), preset: 'custom' }));
    else if (view === '3d') setOrbit((o) => ({ ...o, pan: { x: d.pan.x - dx * u, y: d.pan.y - dy * u } }));
    else setPan({ x: d.pan.x - dx * u, y: d.pan.y - dy * u });
  };
  const onUp = () => {
    drag.current = null;
  };
  const svgRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = svgRef.current;
    if (!el || isStatic) return;
    const onWheel = (e: WheelEvent) => {
      if (view !== '3d' && !e.ctrlKey) return;
      e.preventDefault();
      setZoom((z) => Math.max(0.5, Math.min(5, z * (e.deltaY < 0 ? 1.1 : 1 / 1.1))));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [view, isStatic]);

  const applyPreset = (p: CameraPreset) => {
    setOrbit(orbitFrom(p));
    setZoom(1);
  };

  const desc = label ?? `${pattern.name}, beat ${beat.toFixed(2)}. ${describeHands(frame)}`;

  return (
    <div ref={wrapRef} className={`figure-stage view-${view} ${className ?? ''}`} data-view={view}>
      <svg
        ref={svgRef}
        className="figure-svg"
        viewBox={`${fmt(vb.x)} ${fmt(vb.y)} ${fmt(vb.w)} ${fmt(vb.h)}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={desc}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onContextMenu={(e) => view === '3d' && e.preventDefault()}
        style={{ touchAction: isStatic ? 'auto' : 'none' }}
      >
        <g className="bf-floor">{floorNodes}</g>
        <g className="bf-trails">{trailNodes}</g>
        <g className="bf-state">{stateNodes}</g>
        <g className="bf-ghosts">{ghostPrims}</g>
        <g className="bf-figures">{prims.map((p) => p.node)}</g>
        <g className="bf-follow-layer">{followNodes}</g>
        <g className="bf-arrows">{arrowNodes}</g>
        <g className="bf-conns">{connNodes}</g>
        <g className="bf-tags">{tagNodes}</g>
      </svg>
      {view === '3d' && !isStatic && (
        <div className="cam-controls" role="group" aria-label="3D camera">
          <select aria-label="Camera preset" value={orbit.preset} onChange={(e) => e.target.value !== 'custom' && applyPreset(e.target.value as CameraPreset)}>
            {orbit.preset === 'custom' && <option value="custom">Custom angle</option>}
            {(Object.keys(PRESET_LABEL) as CameraPreset[]).map((p) => (
              <option key={p} value={p}>
                {PRESET_LABEL[p]}
              </option>
            ))}
          </select>
          <select aria-label="Camera follows" value={orbit.follow} onChange={(e) => setOrbit((o) => ({ ...o, follow: e.target.value as OrbitState['follow'] }))}>
            <option value="both">Keep both centred</option>
            <option value="leader">Follow the leader</option>
            <option value="follower">Follow the follower</option>
            <option value="fixed">Fixed (whole pattern)</option>
          </select>
          <details className="cam-more">
            <summary aria-label="More camera controls">⋯</summary>
            <div className="cam-more-body">
          <button className="icon-btn" aria-label="Orbit left" onClick={() => setOrbit((o) => ({ ...o, az: o.az + 15, preset: 'custom' }))}>
            ⟲
          </button>
          <button className="icon-btn" aria-label="Orbit right" onClick={() => setOrbit((o) => ({ ...o, az: o.az - 15, preset: 'custom' }))}>
            ⟳
          </button>
          <button className="icon-btn" aria-label="Tilt up" onClick={() => setOrbit((o) => ({ ...o, pitch: Math.min(89, o.pitch + 10), preset: 'custom' }))}>
            ⤒
          </button>
          <button className="icon-btn" aria-label="Tilt down" onClick={() => setOrbit((o) => ({ ...o, pitch: Math.max(-5, o.pitch - 10), preset: 'custom' }))}>
            ⤓
          </button>
          <button className="icon-btn" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(5, z * 1.2))}>
            +
          </button>
          <button className="icon-btn" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.5, z / 1.2))}>
            −
          </button>
            </div>
          </details>
          <button className="icon-btn" onClick={() => applyPreset(preset)} aria-label="Reset camera">
            Reset
          </button>
        </div>
      )}
      {!isStatic && view !== '3d' && (zoom !== 1 || pan.x !== 0 || pan.y !== 0) && (
        <button className="icon-btn stage-fit" onClick={() => (setZoom(1), setPan({ x: 0, y: 0 }))}>
          Fit
        </button>
      )}
    </div>
  );
}

export type { Basis };
