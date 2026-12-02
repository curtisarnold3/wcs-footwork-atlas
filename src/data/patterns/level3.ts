/**
 * Level 3 patterns. Built only after Levels 0–2 passed validation. Sources
 * for these are thinner (mostly names, counts and turn directions), so every
 * pattern here is marked Draft and documents the teaching convention used.
 */
import { standing, type StepSpec } from '../../engine/builder';
import { v } from '../../engine/geometry';
import { definePattern, EIGHT, followerAnchor, leaderAnchor } from '../helpers';
import { src } from '../sources';
import { whipLeader } from './basic-whip';
import { lspFollower, lspLeader } from './left-side-pass';
import { sugarPushFollower, sugarPushLeader } from './sugar-push';

const L3 = {
  level: 3 as const,
  rhythmLabel: '1, 2, 3&4, 5&6',
  startHold: 'L-R' as const,
  endHold: 'L-R' as const,
  status: 'Draft' as const,
  mistakes: [],
  leadsInto: ['sugar-push', 'left-side-pass', 'underarm-turn', 'basic-whip'],
};

/** Replace the body angle (and rotation) on selected follower counts of a base timeline. */
function withTurns(base: StepSpec[], turns: Record<number, { body: number; rot: 'cw' | 'ccw'; say?: string; cue?: string }>): StepSpec[] {
  return base.map((s) => {
    const t = turns[s.beat];
    if (!t) return s;
    return { ...s, body: t.body, rot: t.rot, angle: undefined, say: t.say ?? s.say, cue: t.cue ?? s.cue, dir: s.dir };
  });
}

export const lspInsideTurn = definePattern(
  {
    ...L3,
    id: 'lsp-inside-turn',
    number: '15',
    name: 'Left Side Pass with Inside Turn',
    alternateNames: ['Inside Roll', 'Left Side Pass with Follower’s Left (Inside) 1½ Turn'],
    difficulty: 3,
    family: 'turn',
    tags: ['6-count', 'passing', 'turn', 'level-3'],
    summary: 'A left side pass where the leader raises the hand and the follower turns an extra full turn to the left (inside, CCW): 1½ turns in total.',
    description: ['The leader dances the left side pass but raises the joined hand on 2. The follower turns toward the leader (inside = CCW in the left-to-right hold), mostly on 3&4, for a total of 540° CCW, and finishes facing the leader at the new end.'],
    geometry: 'Left side pass geometry. Follower rotates 540° CCW instead of 180°.',
    partnership: ['Leader raises the hand on 2 (raising it early is exactly what turns a plain pass into this turn).', 'The hand circles over the follower’s head on 3&4.'],
    drills: [{ kind: 'solo-follower', title: 'Spot the leader', steps: ['Walk 1, 2 then turn left 1½ times on 3&4, finishing facing back the way you came.'] }],
    notes: ['UCWDC lists it as “Left Side Pass with Follower’s Left (Inside) 1½ Turn”. Turn timing on 3, &, 4 follows West Coast Swing Online’s inside-roll pivots (snippet).'],
    convention: 'Leader: left side pass footwork, hand raised on 2. Follower: left side pass footwork with the turn increased to 1½ CCW across 2–4.',
    uncertainties: ['Turn distribution across 2, 3, &, 4 is an estimate.', 'Can also be led as a free spin (UCWDC).'],
    sources: src('UCWDC', 'WW_LSP', 'WCSO_BP'),
    variations: [{ name: 'Free version', description: 'Hand released for the turn and re-caught on 4.' }],
    connection: [
      { beat: 0, until: 2, kind: 'raise', hold: 'L-R', note: 'Leader raises the hand by 2.' },
      { beat: 2, until: 4, kind: 'redirect', hold: 'L-R', note: 'Hand circles over the follower’s head.' },
      { beat: 4, until: 5, kind: 'lower', hold: 'L-R', note: 'Hand lowers.' },
      { beat: 5, until: 6, kind: 'stretch', hold: 'L-R', note: 'Anchor.' },
    ],
  },
  lspLeader.map((s) => (s.beat === 1 ? { ...s, cue: 'Raise the joined hands' } : s)),
  withTurns(lspFollower, {
    2: { body: 270, rot: 'ccw', say: 'Walk forward on the left, turning left (CCW) under the hand' },
    3: { body: 450, rot: 'ccw', say: 'Right foot steps, turning a further half turn left' },
    3.5: { body: 600, rot: 'ccw', say: 'Left foot steps, still turning left' },
    4: { body: 720, rot: 'ccw', say: 'Right foot steps back, finishing 1½ turns, facing the leader' },
  }),
);

export const passingTuck = definePattern(
  {
    ...L3,
    id: 'passing-tuck',
    number: '16',
    name: 'Passing Tuck',
    alternateNames: ['Tuck Turn (traveling)', 'Traveling Tuck'],
    difficulty: 3,
    family: 'turn',
    tags: ['6-count', 'passing', 'turn', 'level-3'],
    summary: 'Like a left side pass, but the follower is tucked on 2 and turns clockwise (right) under the leader’s left arm, travelling to the other end. Distinct from the Sugar Tuck, which returns to the same end.',
    description: ['The leader tucks the follower on 2 (small CCW wind-up), and on 4 the follower reverses and turns clockwise under the leader’s left arm while travelling past the leader to the opposite end.'],
    geometry: 'Left side pass geometry; follower turns ½ CW (after a small CCW wind-up). Ends swap.',
    partnership: ['Count 2: tuck (hand in).', 'Counts 3&: compression at a high hand point.', 'Count 4: the follower unwinds clockwise under the arm.'],
    drills: [{ kind: 'partner', title: 'Tuck vs passing tuck', steps: ['Dance a sugar tuck, then a passing tuck. Same tuck on 2; different destination.'] }],
    notes: ['Wikipedia puts the turn on 4; West Coast Swing Online describes it on 5&6.', 'Kaye West (snippet) calls the tuck turn right-face (CW).'],
    convention: 'Leader: left side pass footwork with a tuck on 2. Follower: left side pass path, 20° CCW wind-up on 2, then ½ CW plus the wind-up across &–4.',
    uncertainties: ['Half or one-and-a-half turn both appear (Wikipedia). Half turn shown.', 'Turn timing (4 vs 5&6) differs between sources.'],
    sources: src('WIKI', 'WCSO_BP'),
    variations: [{ name: '1½ turn', description: 'Follower turns one and a half times clockwise.' }],
    connection: [
      { beat: 0, until: 2, kind: 'neutral', hold: 'L-R', note: 'Follower drawn forward.' },
      { beat: 2, until: 3.5, kind: 'compression', hold: 'L-R', note: 'Tuck: hand in and up.' },
      { beat: 3.5, until: 5, kind: 'redirect', hold: 'L-R', note: 'Follower turns CW under the leader’s left arm.' },
      { beat: 5, until: 6, kind: 'stretch', hold: 'L-R', note: 'Anchor.' },
    ],
  },
  lspLeader.map((s) => (s.beat === 2 ? { ...s, cue: 'Tuck: bring the hand in' } : s)),
  withTurns(lspFollower, {
    2: { body: 200, rot: 'ccw', say: 'Walk forward on the left with a slight wind-up to the left', cue: 'Tuck' },
    3: { body: 200, rot: 'ccw', say: 'Right foot steps, staying wound up', cue: 'Compression' },
    3.5: { body: 110, rot: 'cw', say: 'Left foot steps as you start to unwind to the right (CW)' },
    4: { body: 0, rot: 'cw', say: 'Right foot steps back, finishing the clockwise turn facing the leader' },
  }),
);

export const freeSpin = definePattern(
  {
    ...L3,
    id: 'free-spin',
    number: '17',
    name: 'Free Spin (from a Sugar Push)',
    alternateNames: ['Free Spin', 'Spin'],
    difficulty: 3,
    family: 'turn',
    tags: ['6-count', 'push', 'turn', 'level-3'],
    endHold: 'L-R',
    summary: 'Sugar push timing; the leader releases the hand and the follower spins one full turn clockwise on 3&4 with no hand, then is re-caught.',
    description: ['Usually led from a sugar push. The leader preps on 2 and releases; the follower closes, steps down the line and pivots, turning about 360° clockwise, and the hands reconnect before the anchor.'],
    geometry: 'Sugar Push line. Follower adds one full CW turn on 3&4. Same ends.',
    partnership: ['Count 2: prep.', 'Counts 3&4: no hand — the follower is responsible for the spin.', 'Before 5: reconnect.'],
    drills: [{ kind: 'solo-follower', title: 'Spin on the line', steps: ['Walk 1, 2, spin right a full turn on 3&4 travelling back to your end, anchor.'] }],
    notes: ['UCWDC: “Free Spin (Preceded by Sugar Push)”. Westie Wiki: about 360° CW on 3& and 4.'],
    convention: 'Leader: sugar push footwork, release after 2, re-catch on 4. Follower: sugar push footwork with one full CW turn across 3, &, 4.',
    uncertainties: ['Can also be led from a left side pass or tuck (Westie Wiki).', 'Hold before the spin is sometimes right-to-right (UCWDC).'],
    sources: src('UCWDC', 'WW_FS', 'WW_ST'),
    variations: [{ name: 'Right-hand prep', description: 'Started from a right-to-right hold (UCWDC).' }],
    connection: [
      { beat: 0, until: 2, kind: 'neutral', hold: 'L-R', note: 'Follower drawn forward.' },
      { beat: 2, until: 2.75, kind: 'compression', hold: 'L-R', note: 'Prep.' },
      { beat: 2.75, until: 4.25, kind: 'release', hold: 'none', note: 'Hand released; follower spins.' },
      { beat: 4.25, until: 5, kind: 'hand-change', hold: 'L-R', note: 'Re-catch.' },
      { beat: 5, until: 6, kind: 'stretch', hold: 'L-R', note: 'Anchor.' },
    ],
  },
  sugarPushLeader.map((s) => (s.beat === 2 ? { ...s, cue: 'Prep, then release' } : s.beat === 4 ? { ...s, cue: 'Re-catch the hand' } : s)),
  withTurns(sugarPushFollower, {
    3: { body: 60, rot: 'cw', say: 'Right foot closes as you start to spin right (CW)' },
    3.5: { body: -60, rot: 'cw', say: 'Left foot steps, spinning' },
    4: { body: -180, rot: 'cw', say: 'Right foot steps back, finishing one full turn facing the leader' },
  }),
);

export const throwoutFromClosed = definePattern(
  {
    ...L3,
    id: 'throwout-from-closed',
    number: '18',
    name: 'Throwout from Closed',
    alternateNames: ['Throw-out', 'Open from closed'],
    difficulty: 2,
    family: 'passing',
    tags: ['6-count', 'level-3'],
    startHold: 'closed',
    endHold: 'L-R',
    startRelation: 'closed',
    leaderStart: standing(-0.5, 0.15, -90, 'R'),
    followerStart: standing(-0.6, -0.2, 90, 'L'),
    summary: 'From closed position, both dancers turn a quarter turn counter-clockwise and the follower is sent out into open position at the end of the slot.',
    description: ['The leader steps forward-and-side with the left foot starting a quarter turn to the left, and opens the left side. The follower steps side-and-back with the right foot, also turning a quarter turn left, and travels out to arm’s length.'],
    geometry: 'Starts in closed position across the slot; ends in open position along it. Both ¼ CCW.',
    partnership: ['The leader opens the left side; the follower travels out until the arms are long, then anchors.'],
    drills: [{ kind: 'partner', title: 'Starter → throwout', steps: ['UCWDC lists a 4-count starter in closed position followed by this throwout.'] }],
    notes: ['UCWDC lists a 6-count throw-out to open position; Roundalab counts it 1&2, 3&4. The 6-count social timing is shown.'],
    convention: 'Leader: L forward-side (¼ CCW), R close, L-R-L triple, anchor. Follower: R side-back (¼ CCW), L close, R-L-R travelling back, anchor.',
    uncertainties: ['Closed-position offsets and travel distances are estimates.', 'Alternative follower footwork (forward run with a sharp turn, or a French cross) exists (rounddancing.net).'],
    sources: src('RAL4', 'RDN', 'UCWDC', 'WCSO_P2'),
    variations: [{ name: 'Roundalab 1&2, 3&4', description: 'Round-dance timing.' }],
    connection: [
      { beat: 0, until: 2, kind: 'neutral', hold: 'closed', note: 'Closed position.' },
      { beat: 2, until: 4, kind: 'redirect', hold: 'L-R', note: 'Leader opens the left side; follower travels out.' },
      { beat: 4, until: 6, kind: 'stretch', hold: 'L-R', note: 'Anchor in open position.' },
    ],
  },
  [
    { count: '1', beat: 1, foot: 'L', to: v(-0.36, 0.06), body: -45, rot: 'ccw', dir: 'forward-diagonal-left', place: 'forward and to the side', say: 'Left foot steps forward-and-side, starting a quarter turn left' },
    { count: '2', beat: 2, foot: 'R', to: v(-0.62, -0.02), body: -10, rot: 'ccw', dir: 'in-place', place: 'closes', say: 'Right foot closes, continuing to turn' },
    { count: '3', beat: 3, foot: 'L', to: v(-0.55, 0.08), body: 0, rot: 'ccw', dir: 'forward', place: 'in place', say: 'Left foot steps; you now face down the slot' },
    { count: '&', beat: 3.5, foot: 'R', to: v(-0.64, -0.05), dir: 'in-place', place: 'in place', say: 'Right foot steps in place' },
    { count: '4', beat: 4, foot: 'L', to: v(-0.55, 0.06), dir: 'forward', place: 'small step forward', say: 'Left foot steps forward a little' },
    ...leaderAnchor(5, 5.5, 6),
  ],
  [
    { count: '1', beat: 1, foot: 'R', to: v(-0.25, -0.3), body: 135, rot: 'ccw', dir: 'back-diagonal-right', place: 'side and back', say: 'Right foot steps side-and-back, starting a quarter turn left' },
    { count: '2', beat: 2, foot: 'L', to: v(-0.2, -0.12), body: 160, rot: 'ccw', dir: 'in-place', place: 'closes', say: 'Left foot closes, continuing to turn' },
    { count: '3', beat: 3, foot: 'R', to: v(0.08, 0.06), body: 180, rot: 'ccw', dir: 'back', place: 'back, travelling out', say: 'Right foot steps back, travelling out along the slot' },
    { count: '&', beat: 3.5, foot: 'L', to: v(0.27, -0.07), dir: 'back', place: 'back', say: 'Left foot steps back' },
    { count: '4', beat: 4, foot: 'R', to: v(0.55, 0.06), dir: 'back', place: 'back to arm’s length', say: 'Right foot steps back to arm’s length' },
    ...followerAnchor(5, 5.5, 6),
  ],
);

const whipFollowerBase: StepSpec[] = [
  { count: '1', beat: 1, foot: 'R', to: v(0.2, 0.06), dir: 'forward', place: 'walk forward on the slot', say: 'Walk forward on the right foot' },
  { count: '2', beat: 2, foot: 'L', to: v(-0.22, 0.08), body: 0, rot: 'cw', dir: 'turning', place: 'forward, turning', say: 'Walk forward on the left, turning half way right (CW)' },
  { count: '3', beat: 3, foot: 'R', to: v(-0.72, 0.03), dir: 'back', place: 'back', say: 'Right foot steps back' },
  { count: '&', beat: 3.5, foot: 'L', to: v(-0.74, 0.2), dir: 'in-place', place: 'closes beside the right', say: 'Left foot closes beside the right' },
  { count: '4', beat: 4, foot: 'R', to: v(-0.58, 0.04), dir: 'forward', place: 'forward toward the leader', say: 'Right foot steps forward toward the leader' },
];

export const whipInsideTurn = definePattern(
  {
    ...L3,
    id: 'whip-inside-turn',
    number: '19',
    name: 'Whip with Inside Turn',
    alternateNames: ['Inside-turn whip'],
    difficulty: 4,
    family: 'whip',
    tags: ['8-count', 'whip', 'turn', 'level-3'],
    rhythm: EIGHT,
    rhythmLabel: '1, 2, 3&4, 5, 6, 7&8',
    summary: 'A basic whip where, on 5–6, the follower turns a half turn to the LEFT (inside, CCW) under the raised hands instead of swivelling right. The follower’s net rotation is zero.',
    description: ['Leader: as in the basic whip, a full turn clockwise. Follower: ½ CW on 2 as usual, then on 5–6 an inside ½ CCW under the raised lead hands, travelling back to the original end.'],
    geometry: 'Whip geometry. Follower: ½ CW then ½ CCW (net 0°). Leader: 360° CW.',
    partnership: ['The leader raises the lead hand for 5–6; the right hand leaves the follower’s back.'],
    drills: [{ kind: 'solo-follower', title: 'Right then left', steps: ['Turn right on 2, back-close-forward on 3&4, then turn left on 5–6 travelling back.'] }],
    notes: ['From rounddancing.net (whip inside turn).'],
    convention: 'Leader: basic whip. Follower: basic whip 1–4; on 5 L back turning ½ CCW, 6 R back facing the leader; anchor.',
    uncertainties: ['Only one detailed source (rounddancing.net). Turn split between 5 and 6 is an estimate.'],
    sources: src('RDN', 'WW_WHIP'),
    variations: [],
    leadsInto: ['sugar-push', 'left-side-pass', 'basic-whip'],
    connection: [
      { beat: 0, until: 2, kind: 'neutral', hold: 'L-R', note: 'Follower drawn in.' },
      { beat: 2, until: 4.5, kind: 'compression', hold: 'closed', note: 'Closed rotation.' },
      { beat: 4.5, until: 6, kind: 'raise', hold: 'L-R', note: 'Lead hands raised; inside turn.' },
      { beat: 6, until: 8, kind: 'stretch', hold: 'L-R', note: 'Anchor.' },
    ],
  },
  whipLeader.map((s) => (s.beat === 5 ? { ...s, cue: 'Raise the lead hand for the inside turn' } : s)),
  [
    ...whipFollowerBase,
    { count: '5', beat: 5, foot: 'L', to: v(0.05, -0.07), body: 120, rot: 'ccw', dir: 'turning', place: 'back down the slot, turning', say: 'Left foot steps back as you turn left (CCW) under the hands' },
    { count: '6', beat: 6, foot: 'R', to: v(0.48, 0.06), body: 180, rot: 'ccw', dir: 'back', place: 'back toward your end', say: 'Right foot steps back, finishing the inside turn facing the leader' },
    ...followerAnchor(7, 7.5, 8, ['7', '&', '8']),
  ],
);

export const whipOutsideTurn = definePattern(
  {
    ...L3,
    id: 'whip-outside-turn',
    number: '20',
    name: 'Whip with Outside Turn',
    alternateNames: ['Outside-turn whip'],
    difficulty: 4,
    family: 'whip',
    tags: ['8-count', 'whip', 'turn', 'level-3'],
    rhythm: EIGHT,
    rhythmLabel: '1, 2, 3&4, 5, 6, 7&8',
    summary: 'A basic whip where the follower adds a three-quarter clockwise spiral on 5 and steps forward on 6 to face the leader — two full turns clockwise in total.',
    description: ['Leader: basic whip, a full turn clockwise. Follower: ½ CW on 2, then a ¾ CW spiral under the lead hands on 5, and a further ¾ CW on 6 to face the leader: 720° clockwise in total.'],
    geometry: 'Whip geometry. Follower 720° CW. Leader 360° CW.',
    partnership: ['The leader raises the lead hand on 5 and circles it clockwise.'],
    drills: [{ kind: 'solo-follower', title: 'Spiral', steps: ['Turn right on 2, back-close-forward 3&4, spiral right on 5, step to face your partner on 6.'] }],
    notes: ['From rounddancing.net (whip outside turn).'],
    convention: 'Leader: basic whip. Follower: basic whip 1–4; 5 spiral ¾ CW, 6 R turning to face the leader; anchor.',
    uncertainties: ['Only one detailed source. How the second 360° is split between 5 and 6 is an estimate.'],
    sources: src('RDN', 'WW_WHIP'),
    variations: [],
    leadsInto: ['sugar-push', 'left-side-pass', 'basic-whip'],
    connection: [
      { beat: 0, until: 2, kind: 'neutral', hold: 'L-R', note: 'Follower drawn in.' },
      { beat: 2, until: 4.5, kind: 'compression', hold: 'closed', note: 'Closed rotation.' },
      { beat: 4.5, until: 6, kind: 'raise', hold: 'L-R', note: 'Lead hand raised; outside spiral.' },
      { beat: 6, until: 8, kind: 'stretch', hold: 'L-R', note: 'Anchor.' },
    ],
  },
  whipLeader.map((s) => (s.beat === 5 ? { ...s, cue: 'Raise and circle the lead hand clockwise' } : s)),
  [
    ...whipFollowerBase,
    { count: '5', beat: 5, foot: 'L', to: v(0.05, -0.07), body: -270, rot: 'cw', dir: 'turning', place: 'spiral, travelling back', say: 'Spiral three-quarters to the right (CW) as the left foot steps back down the slot' },
    { count: '6', beat: 6, foot: 'R', to: v(0.48, 0.06), body: -540, rot: 'cw', dir: 'turning', place: 'turning to face the leader', say: 'Right foot steps as you finish turning right to face the leader' },
    ...followerAnchor(7, 7.5, 8, ['7', '&', '8']),
  ],
);

export const LEVEL3 = [lspInsideTurn, passingTuck, freeSpin, throwoutFromClosed, whipInsideTurn, whipOutsideTurn];
