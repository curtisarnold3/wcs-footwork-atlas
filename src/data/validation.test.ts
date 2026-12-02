import { describe, expect, it } from 'vitest';
import { validatePattern } from '../engine/validate';
import { PATTERNS } from './patterns';

describe('choreography data', () => {
  for (const p of PATTERNS) {
    it(`${p.id} has no validation errors`, () => {
      const issues = validatePattern(p);
      const errors = issues.filter((i) => i.severity === 'error');
      if (errors.length) console.log(errors.map((e) => `${e.code}: ${e.message}`).join('\n'));
      expect(errors).toEqual([]);
    });
  }
});
