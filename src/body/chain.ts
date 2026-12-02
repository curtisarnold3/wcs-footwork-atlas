/**
 * Body tracks across a chain of patterns (Pattern Builder / Practice).
 * Footwork is chained by chain.ts (rigid transforms, beat offsets); body keys
 * are body-relative, so they only need their beats shifted. Hand links that
 * carry on across a join (same hands, still held) are merged into one link so
 * the connection is continuous instead of releasing and re-catching.
 */
import type { Chain } from '../engine/chain';
import type { PatternDefinition, Role } from '../engine/types';
import { linkLabel } from './derive';
import { bodyTrackFor } from './tracks';
import type { BodyTrack, BodyVerification, HandLink, HeightLevel, LayerStatus, Side, TorsoKey } from './types';

const RANK: Record<BodyVerification, number> = { Unresolved: 0, Representative: 1, Documented: 2 };
const weakest = (a: BodyVerification, b: BodyVerification) => (RANK[a] <= RANK[b] ? a : b);
const ROLES: Role[] = ['leader', 'follower'];
const EPS = 1e-6;

/** Links held through the last beat of a pattern. */
export function linksAtEnd(p: PatternDefinition, t: BodyTrack): HandLink[] {
  return t.links.filter((l) => l.until >= p.totalBeats - EPS);
}
/** Links held from beat 0 of a pattern. */
export function linksAtStart(t: BodyTrack): HandLink[] {
  return t.links.filter((l) => l.from <= EPS);
}

const sameParts = (a: HandLink, b: HandLink) => a.leader === b.leader && a.follower === b.follower;

const HEIGHT_RANK: HeightLevel[] = ['low', 'waist', 'mid', 'chest', 'shoulder', 'raised', 'overhead'];

export interface HandCompat {
  ok: boolean;
  problems: string[];
  notes: string[];
}

/**
 * Hand-configuration compatibility between the end of one pattern and the
 * start of the next. A missing body track is reported, not guessed.
 */
export function handCompatible(a: PatternDefinition, b: PatternDefinition): HandCompat {
  const ta = bodyTrackFor(a.id);
  const tb = bodyTrackFor(b.id);
  const problems: string[] = [];
  const notes: string[] = [];
  if (!ta || !tb) {
    notes.push(`Hand configuration not checked: full-body choreography isn’t authored for ${[!ta ? a.name : '', !tb ? b.name : ''].filter(Boolean).join(' or ')}.`);
    return { ok: true, problems, notes };
  }
  const end = linksAtEnd(a, ta);
  const start = linksAtStart(tb);
  for (const l of end) {
    const m = start.find((s) => sameParts(s, l));
    if (!m) problems.push(`${a.name} ends holding ${linkLabel(l)}, but ${b.name} doesn’t start with that hold`);
    else {
      const ha = HEIGHT_RANK.indexOf(l.keys[l.keys.length - 1].height);
      const hb = HEIGHT_RANK.indexOf(m.keys[0].height);
      if (Math.abs(ha - hb) >= 2) notes.push(`Joined hands move from ${l.keys[l.keys.length - 1].height} to ${m.keys[0].height} height at the join.`);
    }
  }
  for (const s of start) if (!end.some((l) => sameParts(s, l))) problems.push(`${b.name} starts with ${linkLabel(s)}, which isn’t held at the end of ${a.name}`);
  // A hand used by two different links across the join is a conflict, not just a change.
  return { ok: problems.length === 0, problems, notes };
}

function shiftTorso(keys: TorsoKey[], off: number, dropFirst: boolean): TorsoKey[] {
  return keys.filter((_, i) => !(dropFirst && i === 0)).map((k) => ({ ...k, beat: k.beat + off }));
}

/**
 * One body track for a whole chain, or null when any pattern in it lacks a
 * track (the Player then keeps the footprint view and says why).
 */
export function mergeBodyTracks(chain: Chain, merged: PatternDefinition): BodyTrack | null {
  if (!chain.links.length) return null;
  const tracks = chain.links.map((l) => bodyTrackFor(l.source.id));
  if (tracks.some((t) => !t)) return null;
  const ts = tracks as BodyTrack[];
  const status: LayerStatus = ts.reduce((s, t) => ({ body: weakest(s.body, t.status.body), hands: weakest(s.hands, t.status.hands), connection: weakest(s.connection, t.status.connection) }), { ...ts[0].status });
  const torso: Record<Role, TorsoKey[]> = { leader: [], follower: [] };
  const free: BodyTrack['free'] = { leader: {}, follower: {} };
  const links: HandLink[] = [];
  const out: BodyTrack = {
    patternId: merged.id,
    status,
    convention: chain.links.map((l, i) => `${l.source.name}: ${ts[i].convention}`).join(' '),
    uncertainties: [...new Set(ts.flatMap((t) => t.uncertainties))],
    sourceIds: [...new Set(ts.flatMap((t) => t.sourceIds))],
    torso,
    links,
    free,
    cues: [],
    events: [],
    keyMoments: [],
    representativeOnly: ts.some((t) => t.representativeOnly),
  };
  chain.links.forEach((cl, i) => {
    const t = ts[i];
    const off = cl.offset;
    for (const r of ROLES) {
      torso[r].push(...shiftTorso(t.torso[r], off, i > 0));
      for (const s of ['L', 'R'] as Side[]) {
        const keys = t.free[r][s];
        if (keys) (free[r][s] ??= []).push(...keys.map((k) => ({ ...k, beat: k.beat + off })));
      }
    }
    for (const l of t.links) {
      const shifted: HandLink = { ...l, id: `${l.id}#${i}`, from: l.from + off, until: Math.min(l.until, cl.source.totalBeats) + off, keys: l.keys.map((k) => ({ ...k, beat: k.beat + off })) };
      // Continue a hold that runs across the join instead of releasing it.
      const prev = links.find((p) => sameParts(p, l) && Math.abs(p.until - shifted.from) < EPS && l.from <= EPS);
      if (prev) {
        prev.until = shifted.until;
        prev.depart = shifted.depart;
        prev.keys.push(...shifted.keys.filter((k) => k.beat > prev.keys[prev.keys.length - 1].beat + EPS));
        prev.verification = weakest(prev.verification, shifted.verification);
      } else links.push(shifted);
    }
    out.cues.push(...t.cues.filter((c) => !(i > 0 && c.beat === 0)).map((c) => ({ ...c, beat: c.beat + off })));
    out.events!.push(...(t.events ?? []).map((e) => ({ ...e, beat: e.beat + off, linkId: e.linkId ? `${e.linkId}#${i}` : undefined })));
    out.keyMoments!.push(...(t.keyMoments ?? []).map((k) => ({ ...k, beat: k.beat + off })));
  });
  // Ids of merged links keep the first segment's id; events pointing at later segments are re-pointed.
  for (const e of out.events!) {
    if (!e.linkId) continue;
    if (!links.some((l) => l.id === e.linkId)) {
      const base = e.linkId.split('#')[0];
      const hit = links.find((l) => l.id.split('#')[0] === base && l.from <= e.beat + EPS && l.until >= e.beat - EPS);
      if (hit) e.linkId = hit.id;
    }
  }
  return out;
}
