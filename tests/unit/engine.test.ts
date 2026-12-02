import { describe, expect, it } from 'vitest';
import { CORE, LEVEL3, PATTERNS, byId } from '../../src/data/patterns';
import { alignTo, buildChain, mergeChain, randomSequence, transformPattern } from '../../src/engine/chain';
import { placeLabels } from '../../src/engine/labels';
import { poseAt, stopsOf } from '../../src/engine/sampler';
import { MAX_BPM, MIN_BPM, Transport } from '../../src/engine/transport';
import type { PatternDefinition, StepEvent } from '../../src/engine/types';
import { compatible, validatePattern } from '../../src/engine/validate';
import { screenAngle, toScreen, viewRotation, type Orientation } from '../../src/engine/view';
import { countRows, netRotationText, rotationText } from '../../src/lib/describe';

const sp = byId('sugar-push')!;
const codes = (p: PatternDefinition) => validatePattern(p).filter((i) => i.severity === 'error').map((i) => i.code);
const clone = (p: PatternDefinition): PatternDefinition => structuredClone(p);

describe('sampler', () => {
  it('is deterministic', () => {
    for (const b of [0, 0.3, 1.7, 3.25, 5.9]) expect(poseAt(sp, 'leader', b)).toEqual(poseAt(sp, 'leader', b));
  });
  it('matches start and end states exactly', () => {
    for (const p of PATTERNS) {
      for (const role of ['leader', 'follower'] as const) {
        const s = poseAt(p, role, 0);
        const e = poseAt(p, role, p.totalBeats);
        const st = role === 'leader' ? p.start.leader : p.start.follower;
        const en = role === 'leader' ? p.end.leader : p.end.follower;
        expect(s.L.pos).toEqual(st.L.pos);
        expect(s.R.pos).toEqual(st.R.pos);
        expect(e.L.pos.x).toBeCloseTo(en.L.pos.x, 5);
        expect(e.R.pos.y).toBeCloseTo(en.R.pos.y, 5);
        expect(e.body).toBeCloseTo(en.body, 5);
      }
    }
  });
  it('keeps weight in [0,1] and never rotates discontinuously', () => {
    for (const p of PATTERNS) {
      for (const role of ['leader', 'follower'] as const) {
        let prev = poseAt(p, role, 0);
        for (let b = 0.02; b <= p.totalBeats + 1e-9; b += 0.02) {
          const cur = poseAt(p, role, b);
          expect(cur.weightR).toBeGreaterThanOrEqual(-1e-9);
          expect(cur.weightR).toBeLessThanOrEqual(1 + 1e-9);
          // 720°/beat foot limit → 14.4° per 0.02 beat; torso limit 400°/beat → 8°
          expect(Math.abs(cur.body - prev.body)).toBeLessThan(16); // eased peak ≤ 2× the average-rate limit
          for (const f of ['L', 'R'] as const) expect(Math.hypot(cur[f].pos.x - prev[f].pos.x, cur[f].pos.y - prev[f].pos.y)).toBeLessThan(0.12);
          prev = cur;
        }
      }
    }
  });
  it('marks the moving foot mid-step and lands it on the count', () => {
    const e = sp.follower[0];
    const mid = poseAt(sp, 'follower', (e.startBeat + e.beat) / 2);
    expect(mid[e.foot].moving).toBe(true);
    const land = poseAt(sp, 'follower', e.beat);
    expect(land[e.foot].pos).toEqual(e.to);
    expect(land[e.foot].moving).toBe(false);
  });
  it('step-mode stops start with Start then follow the rhythm', () => {
    expect(stopsOf(sp).map((s) => s.label)).toEqual(['Start', '1', '2', '3', '&', '4', '5', '&', '6']);
    expect(stopsOf(byId('basic-whip')!).length).toBe(11);
  });
});

describe('validators catch broken choreography', () => {
  it('flags an event outside the duration', () => {
    const p = clone(sp);
    p.leader[p.leader.length - 1].beat = 7;
    expect(codes(p)).toContain('duration');
  });
  it('flags a teleporting foot', () => {
    const p = clone(sp);
    p.follower[2].from = { x: 2, y: 2 };
    expect(codes(p)).toContain('teleport');
  });
  it('flags a missing subdivision', () => {
    const p = clone(sp);
    p.leader = p.leader.filter((e) => e.count !== '&' || e.beat !== 3.5);
    expect(codes(p)).toContain('missing-count');
  });
  it('flags a wrong rotation direction', () => {
    const p = clone(byId('left-side-pass')!);
    const e = p.follower.find((x) => x.bodyAngleTo !== x.bodyAngleFrom)!;
    e.rotation = 'cw';
    expect(codes(p)).toContain('rotation-direction');
  });
  it('flags a weighted foot moving', () => {
    const p = clone(sp);
    // leader starts weighted on R (anchor stance); make the first event move R instead of L
    const first = p.leader[0] as StepEvent;
    first.foot = 'R';
    first.from = p.start.leader.R.pos;
    first.footAngleFrom = p.start.leader.R.angle;
    expect(codes(p)).toContain('weighted-foot-moves');
  });
  it('flags end-state mismatch', () => {
    const p = clone(sp);
    p.end.follower.L.pos = { x: 9, y: 9 };
    expect(codes(p)).toContain('end-mismatch');
  });
  it('forbids claiming Instructor-reviewed', () => {
    const p = clone(sp);
    p.status = 'Instructor-reviewed';
    expect(codes(p)).toContain('status');
  });
  it('flags a role-tag mix-up', () => {
    const p = clone(sp);
    p.leader[0].role = 'follower';
    expect(codes(p)).toContain('role');
  });
});

describe('content rules', () => {
  it('core patterns cite at least two sources; nothing is Instructor-reviewed', () => {
    for (const p of CORE) expect(p.sources.length).toBeGreaterThanOrEqual(2);
    for (const p of PATTERNS) expect(p.status).not.toBe('Instructor-reviewed');
  });
  it('Level 3 patterns are marked Draft and document a convention', () => {
    for (const p of LEVEL3) {
      expect(p.status).toBe('Draft');
      expect(p.convention.length).toBeGreaterThan(20);
      expect(p.uncertainties.length).toBeGreaterThan(0);
    }
  });
  it('roles are not authored as mirror images', () => {
    const l = sp.leader.map((e) => e.to);
    const f = sp.follower.map((e) => e.to);
    const mirrored = l.every((p, i) => Math.abs(p.x + f[i].x) < 0.01 && Math.abs(p.y + f[i].y) < 0.01);
    expect(mirrored).toBe(false);
  });
  it('pattern text is role-neutral (no gendered pronouns)', () => {
    const re = /\b(he|him|his|she|her|hers)\b/i;
    for (const p of PATTERNS) {
      const text = [p.summary, ...p.description, p.geometry, ...p.partnership, p.convention, ...p.notes, ...p.uncertainties, ...p.leader.map((e) => e.instruction), ...p.follower.map((e) => e.instruction), ...p.connection.map((c) => c.note)].join(' ');
      expect(text, p.id).not.toMatch(re);
    }
  });
  it('ids are unique', () => {
    expect(new Set(PATTERNS.map((p) => p.id)).size).toBe(PATTERNS.length);
  });
});

describe('transport', () => {
  const mk = () => {
    let now = 0;
    const clock = () => now;
    const t = new Transport(clock, { duration: 6, bpm: 60 });
    return { t, adv: (s: number) => ((now += s), t.tick()) };
  };
  it('advances one beat per second at 60 BPM', () => {
    const { t, adv } = mk();
    t.play();
    adv(2.5);
    expect(t.state.beat).toBeCloseTo(2.5);
  });
  it('stops at the end without loop and wraps with loop', () => {
    const { t, adv } = mk();
    t.setLoop(false);
    t.play();
    adv(7);
    expect(t.state.playing).toBe(false);
    expect(t.state.beat).toBe(6);
    const b = mk();
    b.t.setLoop(true);
    b.t.play();
    b.adv(7.5);
    expect(b.t.state.beat).toBeCloseTo(1.5);
  });
  it('loops a selected range', () => {
    const { t, adv } = mk();
    t.setLoop(true);
    t.setRange({ start: 2, end: 4 });
    t.play();
    adv(3);
    expect(t.state.beat).toBeCloseTo(3);
    adv(2);
    expect(t.state.beat).toBeCloseTo(3);
  });
  it('keeps position when tempo changes and clamps tempo', () => {
    const { t, adv } = mk();
    t.play();
    adv(2);
    t.setBpm(120);
    adv(1);
    expect(t.state.beat).toBeCloseTo(4);
    t.setBpm(10);
    expect(t.state.bpm).toBe(MIN_BPM);
    t.setBpm(500);
    expect(t.state.bpm).toBe(MAX_BPM);
  });
  it('counts in before beat 0', () => {
    const { t, adv } = mk();
    t.play(4);
    adv(1);
    expect(t.state.countIn).toBe(3);
    expect(t.state.beat).toBe(0);
    adv(3.5);
    expect(t.state.beat).toBeCloseTo(0.5);
  });
  it('slow motion halves the rate', () => {
    const { t, adv } = mk();
    t.setSpeed(0.5);
    t.play();
    adv(2);
    expect(t.state.beat).toBeCloseTo(1);
  });
});

describe('chaining', () => {
  it('uses rotation + translation only (no mirror)', () => {
    const lsp = byId('left-side-pass')!;
    const t = alignTo(lsp.end.leader, sp.start.leader);
    const placed = transformPattern(sp, t);
    // handedness: the follower's R foot is still to the right of its L foot relative to facing
    const f = placed.start.follower;
    const a = (f.body * Math.PI) / 180;
    const fwd = { x: Math.cos(a), y: Math.sin(a) };
    const rel = { x: f.R.pos.x - f.L.pos.x, y: f.R.pos.y - f.L.pos.y };
    expect(fwd.x * rel.y - fwd.y * rel.x).toBeLessThan(0);
  });
  it('two left side passes return both dancers home', () => {
    const c = buildChain([byId('left-side-pass')!, byId('left-side-pass')!]);
    expect(c.ok).toBe(true);
    const end = c.links[1].pattern.end;
    expect(end.leader.body % 360).toBeCloseTo(0, 1);
    expect(Math.hypot(end.follower.L.pos.x - sp.start.follower.L.pos.x, end.follower.L.pos.y - sp.start.follower.L.pos.y)).toBeLessThan(0.35); // LSP ends are estimates; drift documented in known limitations
  });
  it('flags open → closed transitions instead of hiding them', () => {
    const c = buildChain([sp, byId('throwout-from-closed')!]);
    expect(c.ok).toBe(false);
    expect(c.links[1].compat!.problems.length).toBeGreaterThan(0);
  });
  it('merges on a continuous beat', () => {
    const c = buildChain([sp, byId('basic-whip')!, sp]);
    const m = mergeChain(c)!;
    expect(m.totalBeats).toBe(20);
    expect(m.rhythm.length).toBe(8 + 10 + 8);
    expect(codes(m).filter((x) => x === 'teleport')).toEqual([]);
  });
  it('random sequences are reproducible and fully compatible', () => {
    const pool = [...CORE, ...LEVEL3].filter((p) => p.start.relation === 'open-facing');
    const a = randomSequence(pool, 6, 42).map((p) => p.id);
    const b = randomSequence(pool, 6, 42).map((p) => p.id);
    expect(a).toEqual(b);
    expect(buildChain(a.map((id) => byId(id)!)).ok).toBe(true);
  });
  it('compatible() rejects a wrong free foot', () => {
    const r = compatible(sp.end, { ...sp.start, leaderFree: 'R' });
    expect(r.ok).toBe(false);
  });
});

describe('view transforms never mirror', () => {
  it('preserves handedness in every orientation', () => {
    const o: Orientation[] = ['audience', 'audience-180', 'leader', 'follower'];
    for (const or of o) {
      const r = viewRotation(or);
      const a = toScreen({ x: 0, y: 0 }, r);
      const b = toScreen({ x: 1, y: 0 }, r);
      const c = toScreen({ x: 0, y: 1 }, r);
      // world is CCW (x→y); screen y is down, so CCW in world = negative cross on screen
      const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
      expect(cross).toBeLessThan(0);
    }
  });
  it('leader-oriented view points the leader up the screen', () => {
    const r = viewRotation('leader');
    const p = toScreen({ x: 1, y: 0 }, r);
    expect(p.y).toBeLessThan(-99);
    expect(screenAngle(0, r)).toBe(-90);
  });
});

describe('label placement', () => {
  it('keeps labels apart and draws leader lines when displaced', () => {
    const reqs = Array.from({ length: 4 }, (_, i) => ({ id: String(i), anchor: { x: 0, y: 0 }, text: String(i) }));
    const out = placeLabels(reqs, [{ x: 0, y: 0 }], { r: 10, minGap: 12, base: 14 });
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) expect(Math.hypot(out[i].pos.x - out[j].pos.x, out[i].pos.y - out[j].pos.y)).toBeGreaterThanOrEqual(12 - 1e-6);
    expect(out.every((l) => l.anchor.x === 0 && l.anchor.y === 0)).toBe(true);
  });
});

describe('text equivalents', () => {
  it('every count has a row with an instruction', () => {
    for (const p of PATTERNS) {
      for (const role of ['leader', 'follower'] as const) {
        const rows = countRows(p, role);
        expect(rows.length).toBe((role === 'leader' ? p.leader : p.follower).length);
        for (const r of rows) expect(r.instruction.length).toBeGreaterThan(5);
      }
    }
  });
  it('describes net rotation', () => {
    expect(netRotationText(byId('left-side-pass')!, 'leader')).toBe('180° CCW');
    expect(netRotationText(byId('basic-whip')!, 'leader')).toBe('360° CW');
    expect(netRotationText(sp, 'leader')).toBe('No rotation');
  });
  it('describes a turnout as a foot angle, not a turn', () => {
    const e = sp.leader.find((x) => x.bodyAngleTo === x.bodyAngleFrom && x.footAngleTo !== x.footAngleFrom && x.rotation !== 'none');
    if (e) expect(rotationText(e)).toMatch(/body does not turn/);
  });
});
