import { describe, expect, it } from 'vitest';
import { byId, PATTERNS } from '../../src/data/patterns';
import { ALL_SOURCES } from '../../src/data/sources';
import { BODY_TRACKS } from '../../src/body/tracks';
import { validateBody } from '../../src/body/validate';

describe('full-body tracks', () => {
  for (const track of Object.values(BODY_TRACKS)) {
    describe(track.patternId, () => {
      const p = byId(track.patternId);
      it('belongs to an existing pattern', () => expect(p).toBeDefined());
      it('passes every anatomical and connection check', () => {
        const issues = validateBody(p!, track);
        const errors = issues.filter((i) => i.severity === 'error');
        if (errors.length) console.log(track.patternId, errors.slice(0, 12));
        const warns = issues.filter((i) => i.severity === 'warning');
        if (warns.length) console.log(track.patternId, 'warnings', warns.slice(0, 8).map((w) => `${w.beat}: ${w.message}`));
        expect(errors).toEqual([]);
      });
      it('cites only registered sources', () => {
        const ids = new Set(ALL_SOURCES.map((s) => s.id));
        for (const id of track.sourceIds) expect(ids.has(id), id).toBe(true);
        for (const l of track.links) for (const id of l.sourceIds) expect(ids.has(id), id).toBe(true);
      });
    });
  }
  it('never claims instructor review', () => {
    for (const t of Object.values(BODY_TRACKS)) expect(JSON.stringify(t.status)).not.toMatch(/instructor/i);
  });
  it('covers every core pattern', () => {
    for (const id of ['starter-step', 'sugar-push', 'left-side-pass', 'underarm-turn', 'right-side-pass', 'sugar-tuck', 'basic-whip']) expect(BODY_TRACKS[id], id).toBeDefined();
    expect(PATTERNS.length).toBeGreaterThan(0);
  });
});
