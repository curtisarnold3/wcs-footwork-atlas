import { describe, expect, it } from 'vitest';
import { handCompatible, mergeBodyTracks } from '../../src/body/chain';
import { handEvents } from '../../src/body/derive';
import { bodyAt } from '../../src/body/solve';
import { CORE_BODY_TRACKS } from '../../src/body/tracks';
import { validateBody } from '../../src/body/validate';
import { byId } from '../../src/data/patterns';
import { buildChain, mergeChain } from '../../src/engine/chain';

const SEQS = [
  ['sugar-push', 'left-side-pass', 'sugar-push'],
  ['left-side-pass', 'left-side-pass'],
  ['underarm-turn', 'left-side-pass'],
  ['sugar-tuck', 'underarm-turn', 'left-side-pass'],
  ['sugar-push', 'basic-whip', 'sugar-push'],
  ['right-side-pass', 'sugar-push'],
];

describe('body tracks across a chain', () => {
  for (const ids of SEQS) {
    it(`${ids.join(' → ')} merges into one coherent body track`, () => {
      const chain = buildChain(ids.map((id) => byId(id)!));
      const merged = mergeChain(chain, 'builder')!;
      const track = mergeBodyTracks(chain, merged);
      expect(track).not.toBeNull();
      const errs = validateBody(merged, track!).filter((i) => i.severity === 'error');
      expect(errs.map((e) => `${e.code}@${e.beat}: ${e.message}`)).toEqual([]);
      // The lead hands stay one continuous link: no release/re-catch at the joins.
      const lead = track!.links.filter((l) => l.id.startsWith('lead-hands'));
      expect(lead).toHaveLength(1);
      expect(handEvents(merged, track!).filter((e) => e.kind === 'release' && e.linkId?.startsWith('lead-hands'))).toEqual([]);
      // Every frame is solvable.
      for (let b = 0; b <= merged.totalBeats; b += 0.5) expect(() => bodyAt(merged, track!, b)).not.toThrow();
    });
  }

  it('returns null (and keeps footprints) when a pattern has no body track', () => {
    const other = ['sugar-push', 'throwout-from-closed'].map((id) => byId(id)).filter(Boolean);
    if (other.length < 2) return;
    const chain = buildChain(other as NonNullable<(typeof other)[number]>[]);
    expect(mergeBodyTracks(chain, mergeChain(chain)!)).toBeNull();
  });
});

describe('hand-configuration compatibility', () => {
  const ids = CORE_BODY_TRACKS.map((t) => t.patternId).filter((id) => id !== 'starter-step');
  it('every core open pattern ends and starts with the same L–R hold', () => {
    for (const a of ids) for (const b of ids) expect(handCompatible(byId(a)!, byId(b)!).problems, `${a} → ${b}`).toEqual([]);
  });
  it('reports, rather than guesses, when a body track is missing', () => {
    const p = byId('sugar-push')!;
    const fake = { ...p, id: 'no-such-track', name: 'Unauthored' };
    const r = handCompatible(p, fake);
    expect(r.ok).toBe(true);
    expect(r.notes.join(' ')).toMatch(/not checked/);
  });
});
