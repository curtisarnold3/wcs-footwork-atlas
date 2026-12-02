/**
 * Chaining patterns for the Pattern Builder. Each pattern is authored in its
 * own canonical frame (leader at the home end facing +x). To continue from
 * where the previous pattern ended we apply a rigid transform (rotation +
 * translation — never a reflection) so the next pattern's leader start frame
 * lands on the previous pattern's leader end frame.
 */
import { add, dist, rotate, round, roundVec, sub, lerpVec } from './geometry';
import type { DancerState, PatternBoundary, PatternDefinition, StepEvent, Vec } from './types';
import { compatible, type Compatibility } from './validate';

export interface Rigid {
  rotate: number; // degrees CCW
  translate: Vec;
}

export const IDENTITY: Rigid = { rotate: 0, translate: { x: 0, y: 0 } };

export function applyPoint(t: Rigid, p: Vec): Vec {
  return roundVec(add(rotate(p, t.rotate), t.translate));
}

function tDancer(t: Rigid, d: DancerState): DancerState {
  return {
    L: { pos: applyPoint(t, d.L.pos), angle: round(d.L.angle + t.rotate, 2) },
    R: { pos: applyPoint(t, d.R.pos), angle: round(d.R.angle + t.rotate, 2) },
    body: round(d.body + t.rotate, 2),
    weightR: d.weightR,
  };
}

function tBoundary(t: Rigid, b: PatternBoundary): PatternBoundary {
  return { ...b, leader: tDancer(t, b.leader), follower: tDancer(t, b.follower) };
}

function tEvent(t: Rigid, e: StepEvent, beatOffset: number, idPrefix: string): StepEvent {
  return {
    ...e,
    id: `${idPrefix}:${e.id}`,
    beat: e.beat + beatOffset,
    startBeat: e.startBeat + beatOffset,
    transferBeat: e.transferBeat + beatOffset,
    from: applyPoint(t, e.from),
    to: applyPoint(t, e.to),
    footAngleFrom: round(e.footAngleFrom + t.rotate, 2),
    footAngleTo: round(e.footAngleTo + t.rotate, 2),
    bodyAngleFrom: round(e.bodyAngleFrom + t.rotate, 2),
    bodyAngleTo: round(e.bodyAngleTo + t.rotate, 2),
  };
}

export function transformPattern(p: PatternDefinition, t: Rigid, beatOffset = 0, idPrefix = 'x'): PatternDefinition {
  return {
    ...p,
    start: tBoundary(t, p.start),
    end: tBoundary(t, p.end),
    leader: p.leader.map((e) => tEvent(t, e, beatOffset, idPrefix)),
    follower: p.follower.map((e) => tEvent(t, e, beatOffset, idPrefix)),
    connection: p.connection.map((c) => ({ ...c, beat: c.beat + beatOffset, until: c.until + beatOffset })),
    rhythm: p.rhythm.map((r) => ({ ...r, beat: r.beat + beatOffset })),
  };
}

function frameOf(d: DancerState): { c: Vec; a: number } {
  return { c: lerpVec(d.L.pos, d.R.pos, 0.5), a: d.body };
}

/** Rigid transform taking `next`'s leader start frame onto `prevEnd`'s leader frame. */
export function alignTo(prevEnd: DancerState, nextStart: DancerState): Rigid {
  const A = frameOf(prevEnd);
  const B = frameOf(nextStart);
  const rot = A.a - B.a;
  const translate = sub(A.c, rotate(B.c, rot));
  return { rotate: rot, translate };
}

export interface ChainLink {
  pattern: PatternDefinition; // transformed, beat-offset
  source: PatternDefinition; // original
  offset: number;
  transform: Rigid;
  compat?: Compatibility & { followerGap: number };
}

export interface Chain {
  links: ChainLink[];
  totalBeats: number;
  ok: boolean;
}

/** Follower gap above this (metres) after alignment is flagged as incompatible. */
export const FOLLOWER_GAP_LIMIT = 0.3;

export function buildChain(seq: PatternDefinition[]): Chain {
  const links: ChainLink[] = [];
  let offset = 0;
  let prev: PatternDefinition | undefined;
  let ok = true;
  seq.forEach((src, i) => {
    let t = IDENTITY;
    let compat: ChainLink['compat'];
    if (prev) {
      t = alignTo(prev.end.leader, src.start.leader);
      const placed = transformPattern(src, t, offset, `c${i}`);
      const base = compatible(prev.end, src.start);
      const pf = lerpVec(prev.end.follower.L.pos, prev.end.follower.R.pos, 0.5);
      const nf = lerpVec(placed.start.follower.L.pos, placed.start.follower.R.pos, 0.5);
      const gap = dist(pf, nf);
      const problems = [...base.problems];
      if (gap > FOLLOWER_GAP_LIMIT) problems.push(`Follower would have to jump ${gap.toFixed(2)} m to start the next pattern`);
      compat = { ok: problems.length === 0, problems, notes: base.notes, followerGap: gap };
      if (!compat.ok) ok = false;
      links.push({ pattern: placed, source: src, offset, transform: t, compat });
      prev = placed;
    } else {
      const placed = transformPattern(src, t, offset, `c${i}`);
      links.push({ pattern: placed, source: src, offset, transform: t });
      prev = placed;
    }
    offset += src.totalBeats;
  });
  return { links, totalBeats: offset, ok };
}

/** Deterministic PRNG so "randomize" is reproducible from a seed. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random sequence where every transition is compatible. */
export function randomSequence(pool: PatternDefinition[], length: number, seed: number): PatternDefinition[] {
  const rnd = mulberry32(seed);
  const starters = pool.filter((p) => p.start.relation === 'open-facing');
  if (!starters.length) return [];
  const seq: PatternDefinition[] = [starters[Math.floor(rnd() * starters.length)]];
  while (seq.length < length) {
    const options = pool.filter((cand) => {
      const test = buildChain([...seq, cand]);
      return test.links[test.links.length - 1].compat?.ok && cand.id !== seq[seq.length - 1].id;
    });
    if (!options.length) break;
    seq.push(options[Math.floor(rnd() * options.length)]);
  }
  return seq;
}

/**
 * Flatten a chain into one PatternDefinition on a continuous beat so the
 * standard Player/Floor can play it. Rhythm labels keep their per-pattern
 * counts; incompatible joins stay visible as jumps (they are not smoothed).
 */
export function mergeChain(chain: Chain, id = 'chain'): PatternDefinition | null {
  if (!chain.links.length) return null;
  const first = chain.links[0].pattern;
  const last = chain.links[chain.links.length - 1].pattern;
  const names = chain.links.map((l) => l.source.name);
  return {
    ...first,
    id: `${id}:${chain.links.map((l) => l.source.id).join('+')}`,
    number: '—',
    name: names.join(' → '),
    alternateNames: [],
    family: 'combination',
    tags: ['combination'],
    totalBeats: chain.totalBeats,
    rhythm: [...chain.links.flatMap((l) => l.pattern.rhythm)],
    rhythmLabel: chain.links.map((l) => l.source.rhythmLabel).join(' | '),
    start: first.start,
    end: last.end,
    leader: stitch(chain, 'leader'),
    follower: stitch(chain, 'follower'),
    connection: chain.links.flatMap((l) => l.pattern.connection),
    summary: names.join(', then '),
    description: [],
    status: chain.links.some((l) => l.source.status === 'Draft') ? 'Draft' : first.status,
    soloRoles: undefined,
  };
}

/**
 * Concatenate one role's events across links. Rigid alignment matches the
 * leader frame exactly, but the other feet can be a few centimetres off.
 * For compatible joins the first move of each foot (and the torso) starts from
 * where it actually is, so nothing teleports; incompatible joins are left as
 * visible jumps on purpose.
 */
function stitch(chain: Chain, role: 'leader' | 'follower'): StepEvent[] {
  const out: StepEvent[] = [];
  let cur: DancerState | null = null;
  for (const l of chain.links) {
    const evs = role === 'leader' ? l.pattern.leader : l.pattern.follower;
    const smooth = !!cur && (l.compat?.ok ?? true);
    const fixed = { L: false, R: false, body: false };
    for (const e0 of evs) {
      let e = e0;
      if (smooth && cur) {
        const patch: Partial<StepEvent> = {};
        if (!fixed[e.foot]) {
          patch.from = cur[e.foot].pos;
          patch.footAngleFrom = cur[e.foot].angle;
          fixed[e.foot] = true;
        }
        if (!fixed.body) {
          patch.bodyAngleFrom = cur.body;
          fixed.body = true;
        }
        e = { ...e, ...patch };
      }
      out.push(e);
    }
    cur = role === 'leader' ? l.pattern.end.leader : l.pattern.end.follower;
  }
  return out;
}

/** Which link is active at a chain beat. */
export function linkAt(chain: Chain, beat: number): number {
  for (let i = chain.links.length - 1; i >= 0; i--) if (beat >= chain.links[i].offset - 1e-6) return i;
  return 0;
}
