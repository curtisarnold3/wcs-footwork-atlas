/**
 * Derived, cached data for the body views: hand events, trajectories,
 * instruction lookup and human-readable descriptions.
 */
import type { PatternDefinition, Role } from '../engine/types';
import { bodyAt, isHandPart, type BodyFrame } from './solve';
import type { BodyCue, BodyTrack, ContactPart, HandEvent, HeightLevel, Side } from './types';
import { type V3 } from './vec3';

const HEIGHT_ORDER: HeightLevel[] = ['low', 'waist', 'mid', 'chest', 'shoulder', 'raised', 'overhead'];
export const HEIGHT_WORD: Record<HeightLevel, string> = {
  low: 'low (below the waist)',
  waist: 'waist height',
  mid: 'between waist and chest',
  chest: 'chest height',
  shoulder: 'shoulder height',
  raised: 'raised (about the follower’s eye level)',
  overhead: 'over the follower’s head',
};

export function partName(role: Role, part: ContactPart, short = false): string {
  const who = role === 'leader' ? 'Leader' : 'Follower';
  const side = part[0] === 'L' ? (short ? 'L' : 'left') : short ? 'R' : 'right';
  if (part.endsWith('hand')) return short ? `${who[0]}-${side}` : `${who}’s ${side} hand`;
  if (part.endsWith('scapula')) return `${who}’s ${side} shoulder blade`;
  return `${who}’s ${side} shoulder / upper arm`;
}

/** Short label: "L–R" for joined hands (leader side – follower side); body contacts spelled out. */
export function linkCode(l: { leader: ContactPart; follower: ContactPart }): string {
  const lh = isHandPart(l.leader);
  const fh = isHandPart(l.follower);
  if (lh && fh) return `${l.leader[0]}–${l.follower[0]}`;
  const where = (p: ContactPart) => (p.endsWith('scapula') ? 'back' : 'shoulder');
  if (lh) return `Leader ${l.leader[0]} → back`.replace('back', where(l.follower));
  return `Follower ${l.follower[0]} → ${where(l.leader)}`;
}

export function linkLabel(l: { leader: ContactPart; follower: ContactPart }): string {
  return `${partName('leader', l.leader)} ↔ ${partName('follower', l.follower)}`;
}

const evCache = new WeakMap<BodyTrack, HandEvent[]>();

/** Every hand/connection event in a track: derived from links plus authored events, sorted. */
export function handEvents(p: PatternDefinition, track: BodyTrack): HandEvent[] {
  const hit = evCache.get(track);
  if (hit) return hit;
  const out: HandEvent[] = [];
  for (const l of track.links) {
    const hands = linkLabel(l);
    const second = l.id.split('#')[0] !== 'lead-hands' && l.type !== 'closed' && l.type !== 'hand-on-body';
    if (l.from > 0) out.push({ beat: l.from, kind: l.type === 'closed' || l.type === 'hand-on-body' ? 'to-closed' : second ? 'establish-second' : 'establish', hands, note: l.note, linkId: l.id });
    else out.push({ beat: 0, kind: 'maintain', hands, note: l.note, linkId: l.id });
    for (let i = 1; i < l.keys.length; i++) {
      const a = HEIGHT_ORDER.indexOf(l.keys[i - 1].height);
      const b = HEIGHT_ORDER.indexOf(l.keys[i].height);
      if (b > a + 0 && b - a >= 1 && (l.keys[i].height === 'raised' || l.keys[i].height === 'overhead' || l.keys[i].height === 'shoulder' || l.keys[i].height === 'chest'))
        out.push({ beat: l.keys[i - 1].beat, kind: 'raise', hands, note: `Rises to ${HEIGHT_WORD[l.keys[i].height]} by beat ${l.keys[i].beat}`, linkId: l.id });
      if (a > b && (l.keys[i - 1].height === 'raised' || l.keys[i - 1].height === 'overhead' || l.keys[i - 1].height === 'chest' || l.keys[i - 1].height === 'shoulder'))
        out.push({ beat: l.keys[i - 1].beat, kind: 'lower', hands, note: `Lowers to ${HEIGHT_WORD[l.keys[i].height]} by beat ${l.keys[i].beat}`, linkId: l.id });
    }
    if (l.until < p.totalBeats) out.push({ beat: l.until, kind: l.type === 'closed' || l.type === 'hand-on-body' ? 'to-open' : second ? 'release-second' : 'release', hands, note: `Released after beat ${l.until}`, linkId: l.id });
  }
  for (const e of track.events ?? []) out.push(e);
  out.sort((a, b) => a.beat - b.beat);
  evCache.set(track, out);
  return out;
}

export const EVENT_WORD: Record<HandEvent['kind'], string> = {
  establish: 'Connect',
  maintain: 'Hold',
  release: 'Release',
  raise: 'Raise',
  lower: 'Lower',
  change: 'Hand change',
  'establish-second': 'Second hand connects',
  'release-second': 'Second hand releases',
  'to-closed': 'Into closed position',
  'to-open': 'Back to open',
  reconnect: 'Reconnect',
  'over-head': 'Over the head',
};

// ---------------------------------------------------------------- trajectories

export interface Trails {
  beats: number[];
  frames: BodyFrame[];
  centre: Record<Role, V3[]>;
  hand: Record<Role, Record<Side, V3[]>>;
  ankle: Record<Role, Record<Side, V3[]>>;
  /** Shared point of each hand-to-hand link while connected (null when not). */
  link: Record<string, (V3 | null)[]>;
}

const trailCache = new WeakMap<BodyTrack, WeakMap<PatternDefinition, Trails>>();

export function trailsOf(p: PatternDefinition, track: BodyTrack, step = 0.1): Trails {
  let m = trailCache.get(track);
  if (!m) trailCache.set(track, (m = new WeakMap()));
  const hit = m.get(p);
  if (hit) return hit;
  const beats: number[] = [];
  for (let b = 0; b <= p.totalBeats + 1e-9; b += step) beats.push(Math.round(b * 1000) / 1000);
  const frames = beats.map((b) => bodyAt(p, track, b));
  const roles: Role[] = ['leader', 'follower'];
  const centre = { leader: [] as V3[], follower: [] as V3[] };
  const hand = { leader: { L: [] as V3[], R: [] as V3[] }, follower: { L: [] as V3[], R: [] as V3[] } };
  const ankle = { leader: { L: [] as V3[], R: [] as V3[] }, follower: { L: [] as V3[], R: [] as V3[] } };
  const link: Record<string, (V3 | null)[]> = {};
  for (const l of track.links) if (isHandPart(l.leader) && isHandPart(l.follower)) link[l.id] = [];
  for (const f of frames) {
    for (const r of roles) {
      centre[r].push({ x: f[r].pelvis.x, y: f[r].pelvis.y, z: 0.005 });
      for (const s of ['L', 'R'] as Side[]) {
        hand[r][s].push(f[r].hand[s]);
        ankle[r][s].push(f[r].ankle[s]);
      }
    }
    for (const id of Object.keys(link)) {
      const a = f.links.find((x) => x.link.id === id);
      link[id].push(a && a.connected ? a.point : null);
    }
  }
  const t: Trails = { beats, frames, centre, hand, ankle, link };
  m.set(p, t);
  return t;
}

// ---------------------------------------------------------------- cues

/** Cues for a role at the stop that `beat` falls on (latest cue at or before beat). */
export function cueAt(track: BodyTrack, role: Role, beat: number): BodyCue | undefined {
  let best: BodyCue | undefined;
  for (const c of track.cues) {
    if (c.role !== role && c.role !== 'both') continue;
    if (c.beat <= beat + 1e-6 && (!best || c.beat >= best.beat)) best = c;
  }
  return best;
}

/** Plain-language description of the current hand situation (screen readers + step text). */
export function describeHands(f: BodyFrame): string {
  if (!f.links.length) return 'No hand connection.';
  return f.links
    .map((a) => {
      const st = a.connected ? 'connected' : a.phase === 'approach' ? 'connecting' : 'releasing';
      const z = a.point.z;
      const H = f.leader.P.H;
      const lvl = z > f.follower.P.H ? 'over the follower’s head' : z > 0.88 * H ? 'raised' : z > 0.76 * H ? 'shoulder height' : z > 0.68 * H ? 'chest height' : z > 0.56 * H ? 'about waist height' : 'low';
      return `${linkLabel(a.link)}: ${st}, ${a.link.type === 'hand-on-body' || a.link.type === 'closed' ? 'contact on the body' : lvl}.`;
    })
    .join(' ');
}
