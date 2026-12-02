/**
 * Level 0–1 drill patterns used by the Fundamentals lessons. They run on the
 * same engine as the partner patterns. Positions are "in place" demonstrations
 * with the two dancers facing each other; no hand connection.
 */
import { standing, type StepSpec } from '../../engine/builder';
import type { PatternDefinition, RhythmSlot } from '../../engine/types';
import { EIGHT, SIX, definePattern, followerAnchor, leaderAnchor, LEADER_HOME, FOLLOWER_HOME } from '../helpers';
import { src } from '../sources';

const R = (labels: string[], beats: number[]): RhythmSlot[] => labels.map((label, i) => ({ label, beat: beats[i] }));

const baseMeta = {
  level: 1 as const,
  family: 'foundation' as const,
  difficulty: 1 as const,
  startHold: 'none' as const,
  endHold: 'none' as const,
  partnership: ['No hand connection — practise this alone, facing a partner or a mirror.'],
  mistakes: [],
  variations: [],
  convention: 'Leader starts with the left foot, follower with the right (notbroken, West Coast Swing Online first lesson, Roundalab).',
  uncertainties: ['In-place drills are teaching simplifications; step sizes are estimates.'],
  status: 'Source-reviewed' as const,
  connection: [],
};

const inPlace = (count: string, beat: number, foot: 'L' | 'R', say: string, move: [number, number] = [0, 0], dir: StepSpec['dir'] = 'in-place'): StepSpec => ({
  count,
  beat,
  foot,
  move,
  dir,
  place: dir === 'in-place' ? 'in place, under the body' : dir,
  say,
});

const LS = standing(LEADER_HOME, 0, 0, 'R');
const FS = standing(FOLLOWER_HOME, 0, 180, 'L');

export const weightTransfer: PatternDefinition = definePattern(
  {
    ...baseMeta,
    level: 0,
    id: 'weight-transfer',
    number: '02',
    name: 'Weight Transfer Drill',
    alternateNames: ['Weight changes', 'Marching in place'],
    tags: ['foundation', 'drill'],
    rhythm: R(['1', '2', '3', '4'], [1, 2, 3, 4]),
    rhythmLabel: '1, 2, 3, 4',
    leaderStart: LS,
    followerStart: FS,
    summary: 'Change weight from one foot to the other in place. Watch each print go solid (weighted) and outline (free).',
    description: ['Every step in West Coast Swing is a full weight change unless it is a touch or tap. You can only step with the foot that has no weight on it.'],
    geometry: 'Both dancers stay in place. Only the weight moves.',
    drills: [{ kind: 'solo-leader', title: 'Lift test', steps: ['After each count, lift the other foot an inch. If you can’t, the weight hasn’t fully transferred.'] }],
    notes: ['The rule “only the free foot can step” is checked automatically for every pattern in SLOT.'],
    sources: src('WCSO_L1', 'WIKI'),
  },
  [
    inPlace('1', 1, 'L', 'Shift all your weight onto the left foot', [0.03, 0.02], 'side-left'),
    inPlace('2', 2, 'R', 'Shift all your weight onto the right foot', [0.03, -0.02], 'side-right'),
    inPlace('3', 3, 'L', 'Back onto the left foot', [-0.03, -0.02], 'in-place'),
    inPlace('4', 4, 'R', 'Back onto the right foot', [-0.03, 0.02], 'in-place'),
  ],
  [
    inPlace('1', 1, 'R', 'Shift all your weight onto the right foot', [0.03, -0.02], 'side-right'),
    inPlace('2', 2, 'L', 'Shift all your weight onto the left foot', [0.03, 0.02], 'side-left'),
    inPlace('3', 3, 'R', 'Back onto the right foot', [-0.03, 0.02], 'in-place'),
    inPlace('4', 4, 'L', 'Back onto the left foot', [-0.03, -0.02], 'in-place'),
  ],
);

export const walkingSteps = definePattern(
  {
    ...baseMeta,
    id: 'walking-steps',
    number: '04',
    name: 'Walking Steps',
    alternateNames: ['Walks', 'Slows'],
    tags: ['foundation', 'drill'],
    rhythm: R(['1', '2', '3', '4'], [1, 2, 3, 4]),
    rhythmLabel: '1, 2, 3, 4',
    leaderStart: LS,
    followerStart: FS,
    summary: 'One step per beat. The follower walks forward toward the leader on 1 and 2 of almost every pattern; the leader’s first step usually goes back.',
    description: [
      'West Coast Swing walks are smooth and grounded — the foot reaches, then the body arrives over it. In this drill the follower walks forward two steps and back two, while the leader steps back and returns.',
    ],
    geometry: 'Follower: two walks forward, two back. Leader: back, back, forward, forward (small).',
    drills: [{ kind: 'solo-follower', title: 'Forward walks', steps: ['Walk forward right, left on 1, 2 with the knees soft, arriving fully over each foot.'] }],
    notes: ['Followers walk forward on 1 and 2 of every basic pattern (WCSO first lesson, Westie Wiki).'],
    sources: src('WCSO_L1', 'WIKI', 'DRM'),
  },
  [
    inPlace('1', 1, 'L', 'Small step back with the left foot', [-0.22, 0], 'back'),
    inPlace('2', 2, 'R', 'Small step back with the right foot', [-0.22, 0], 'back'),
    inPlace('3', 3, 'L', 'Step forward with the left foot', [0.22, 0], 'forward'),
    inPlace('4', 4, 'R', 'Step forward with the right foot', [0.22, 0], 'forward'),
  ],
  [
    inPlace('1', 1, 'R', 'Walk forward on the right foot', [0.3, 0], 'forward'),
    inPlace('2', 2, 'L', 'Walk forward on the left foot', [0.6, 0], 'forward'),
    inPlace('3', 3, 'R', 'Step back on the right foot', [-0.6, 0], 'back'),
    inPlace('4', 4, 'L', 'Step back on the left foot', [-0.3, 0], 'back'),
  ],
);

export const tripleStep = definePattern(
  {
    ...baseMeta,
    id: 'triple-step',
    number: '05',
    name: 'Triple Step',
    alternateNames: ['Triple', 'Quick-quick-slow', '3&4'],
    tags: ['foundation', 'drill'],
    rhythm: R(['1', '&', '2', '3', '&', '4'], [1, 1.5, 2, 3, 3.5, 4]),
    rhythmLabel: '1&2, 3&4',
    leaderStart: LS,
    followerStart: FS,
    summary: 'Three weight changes in two beats: step on the beat, step on the “&”, step on the next beat. First in place, then travelling.',
    description: ['The leader’s first triple is left-right-left; the follower’s is right-left-right. Here the first triple stays in place and the second travels forward slightly.'],
    geometry: 'In place, then a small forward travel.',
    drills: [{ kind: 'slow-tempo', title: 'Say it', steps: ['At 60 BPM, say “one-and-two, three-and-four” while you step.'] }],
    notes: ['Triples: three weight changes over two beats (Westiefied, West Coast Swing Online).'],
    sources: src('WCSO_L1', 'WIKI', 'DRM'),
  },
  [
    inPlace('1', 1, 'L', 'Left foot in place'),
    inPlace('&', 1.5, 'R', 'Right foot in place'),
    inPlace('2', 2, 'L', 'Left foot in place'),
    inPlace('3', 3, 'R', 'Right foot forward a little', [0.1, 0], 'forward'),
    inPlace('&', 3.5, 'L', 'Left foot forward a little', [0.1, 0], 'forward'),
    inPlace('4', 4, 'R', 'Right foot forward a little', [0.1, 0], 'forward'),
  ],
  [
    inPlace('1', 1, 'R', 'Right foot in place'),
    inPlace('&', 1.5, 'L', 'Left foot in place'),
    inPlace('2', 2, 'R', 'Right foot in place'),
    inPlace('3', 3, 'L', 'Left foot forward a little', [0.1, 0], 'forward'),
    inPlace('&', 3.5, 'R', 'Right foot forward a little', [0.1, 0], 'forward'),
    inPlace('4', 4, 'L', 'Left foot forward a little', [0.1, 0], 'forward'),
  ],
);

export const anchorStep = definePattern(
  {
    ...baseMeta,
    id: 'anchor-step',
    number: '06',
    name: 'Anchor Step',
    alternateNames: ['Anchor', '5&6', 'Anchor triple'],
    tags: ['foundation', 'drill'],
    rhythm: R(['5', '&', '6'], [1, 1.5, 2]),
    rhythmLabel: '5&6 (or 7&8)',
    leaderStart: standing(LEADER_HOME, 0, 0, 'L'),
    followerStart: standing(FOLLOWER_HOME, 0, 180, 'R'),
    summary: 'The anchor is a triple in 3rd position that settles the body back and stretches the connection. It does not travel.',
    description: [
      'Leader: right foot back behind the left heel (toes slightly out), replace left, replace right. Follower: the same with left-right-left. The body settles over the back foot and both partners move apart at the same rate, so the arms lengthen.',
      'Think of it as settling into the connection, not as three more steps.',
    ],
    geometry: 'Feet in 3rd position, back foot behind the front heel. No travel.',
    partnership: ['Both dancers stretch away from each other at the same rate, then roll from the ball of the foot to the heel before the next 1 (West Coast Swing Online).'],
    mistakes: [
      { role: 'leader', wrong: 'Inching forward toward the follower on 5&.', right: 'Stay over your back foot; don’t travel.', sourceIds: ['WCSO-2495'] },
      { role: 'follower', wrong: 'Shuffling backward on 5& or over-extending the arm.', right: 'Anchor in place and let the stretch come from the body settling back.', sourceIds: ['WCSO-2495'] },
    ],
    drills: [{ kind: 'repetition', title: 'Anchor ×8', steps: ['Dance eight anchors in a row; your feet should end where they started each time.'] }],
    notes: ['All sources found describe 3rd position; 5th position is treated as a styling variant.', 'Older curricula used a coaster step instead (Roundalab, Westie Wiki).'],
    sources: src('RAL4', 'WCSO_ANCH', 'WCSO_2495', 'DRM', 'RDN'),
    status: 'Cross-referenced',
  },
  leaderAnchor(1, 1.5, 2),
  followerAnchor(1, 1.5, 2),
);

export const starterStep = definePattern(
  {
    ...baseMeta,
    id: 'starter-step',
    number: '07',
    name: 'Starter Step',
    alternateNames: ['Starter', 'Four-count starter', 'Triple pair'],
    tags: ['foundation', 'drill'],
    rhythm: R(['1', '&', '2', '3', '&', '4'], [1, 1.5, 2, 3, 3.5, 4]),
    rhythmLabel: '1&2, 3&4',
    leaderStart: LS,
    followerStart: FS,
    summary: 'A four-count pair of triples used to start dancing before the first pattern. Conventions vary; this is the West Coast Swing Online version.',
    description: [
      'West Coast Swing Online teaches the starter as two triples with no walks, because the follower is not yet being led down the slot. The second triple settles back like an anchor.',
      'Other conventions: a walk-walk start, a tap-step (“delayed”) start, or a closed-position starter (UCWDC). None is wrong; ask your teacher which one they use.',
    ],
    geometry: 'In place; the second triple settles slightly back.',
    drills: [{ kind: 'transition', title: 'Starter → Sugar Push', steps: ['Dance the starter, then go straight into a sugar push on the next 1.'] }],
    notes: ['“Delayed starter” has no authoritative definition in the sources found.'],
    uncertainties: ['Starter conventions differ between schools: triple pair (WCSO), tap-step, walk-walk, closed-position (UCWDC).'],
    sources: src('WCSO_BEG', 'WCSO_P2', 'UCWDC'),
  },
  [
    inPlace('1', 1, 'L', 'Left foot in place'),
    inPlace('&', 1.5, 'R', 'Right foot in place'),
    inPlace('2', 2, 'L', 'Left foot in place'),
    ...leaderAnchor(3, 3.5, 4, ['3', '&', '4']),
  ],
  [
    inPlace('1', 1, 'R', 'Right foot in place'),
    inPlace('&', 1.5, 'L', 'Left foot in place'),
    inPlace('2', 2, 'R', 'Right foot in place'),
    ...followerAnchor(3, 3.5, 4, ['3', '&', '4']),
  ],
);

export const sixCountRhythm = definePattern(
  {
    ...baseMeta,
    id: 'six-count-rhythm',
    number: '08',
    name: 'Six-Count Rhythm',
    alternateNames: ['Basic 6-count timing', 'Walk walk triple triple'],
    tags: ['foundation', 'drill', '6-count'],
    rhythm: SIX,
    rhythmLabel: '1, 2, 3&4, 5&6',
    leaderStart: LS,
    followerStart: FS,
    summary: 'Walk, walk, triple, anchor — eight weight changes in six beats. The rhythm of the Sugar Push, side passes and tucks, danced in place.',
    description: ['Two walks (1, 2), a triple (3&4) and an anchor triple (5&6). Dr Matt calls it slow, slow, quick-quick-slow, quick-quick-slow.'],
    geometry: 'In place, ending in anchor stance.',
    drills: [{ kind: 'slow-tempo', title: 'Count out loud', steps: ['Turn on spoken counts and half-beat clicks at 70 BPM.'] }],
    notes: ['Six-count patterns take 1½ bars of 4/4 music, so they drift against the musical phrase — that is normal.'],
    sources: src('WIKI', 'NB', 'DRM', 'WCSO_BP'),
  },
  [
    inPlace('1', 1, 'L', 'Walk: left foot', [-0.08, 0], 'back'),
    inPlace('2', 2, 'R', 'Walk: right foot'),
    inPlace('3', 3, 'L', 'Triple: left', [0.08, 0], 'forward'),
    inPlace('&', 3.5, 'R', 'Triple: right'),
    inPlace('4', 4, 'L', 'Triple: left', [0.05, -0.03], 'forward'),
    ...leaderAnchor(5, 5.5, 6),
  ],
  [
    inPlace('1', 1, 'R', 'Walk: right foot', [0.08, 0], 'forward'),
    inPlace('2', 2, 'L', 'Walk: left foot', [0.08, 0], 'forward'),
    inPlace('3', 3, 'R', 'Triple: right'),
    inPlace('&', 3.5, 'L', 'Triple: left', [-0.08, 0], 'back'),
    inPlace('4', 4, 'R', 'Triple: right', [-0.03, 0], 'back'),
    ...followerAnchor(5, 5.5, 6),
  ],
);

export const eightCountRhythm = definePattern(
  {
    ...baseMeta,
    id: 'eight-count-rhythm',
    number: '09',
    name: 'Eight-Count Rhythm',
    alternateNames: ['Whip timing', 'Walk walk triple walk walk triple'],
    tags: ['foundation', 'drill', '8-count'],
    rhythm: EIGHT,
    rhythmLabel: '1, 2, 3&4, 5, 6, 7&8',
    leaderStart: LS,
    followerStart: FS,
    summary: 'The six-count rhythm with two extra walks (5, 6) between the triples. Used by the whip and other 8-count patterns.',
    description: ['Walk, walk, triple, walk, walk, anchor. Eight-count patterns line up with two bars of 4/4 music.'],
    geometry: 'In place, ending in anchor stance.',
    drills: [{ kind: 'transition', title: '6 then 8', steps: ['Alternate one six-count and one eight-count rhythm in place; feel the extra two walks.'] }],
    notes: ['In 8-count patterns the follower’s count 4 often steps toward the leader (West Coast Swing Online, whip).'],
    sources: src('WIKI', 'WCSO_WHIP', 'DRM', 'WCSO_BP'),
  },
  [
    inPlace('1', 1, 'L', 'Walk: left foot', [-0.08, 0], 'back'),
    inPlace('2', 2, 'R', 'Walk: right foot'),
    inPlace('3', 3, 'L', 'Triple: left', [0.08, 0], 'forward'),
    inPlace('&', 3.5, 'R', 'Triple: right'),
    inPlace('4', 4, 'L', 'Triple: left'),
    inPlace('5', 5, 'R', 'Walk: right foot'),
    inPlace('6', 6, 'L', 'Walk: left foot', [0.05, -0.03], 'forward'),
    ...leaderAnchor(7, 7.5, 8, ['7', '&', '8']),
  ],
  [
    inPlace('1', 1, 'R', 'Walk: right foot', [0.08, 0], 'forward'),
    inPlace('2', 2, 'L', 'Walk: left foot', [0.08, 0], 'forward'),
    inPlace('3', 3, 'R', 'Triple: right'),
    inPlace('&', 3.5, 'L', 'Triple: left'),
    inPlace('4', 4, 'R', 'Triple: right'),
    inPlace('5', 5, 'L', 'Walk: left foot', [-0.08, 0], 'back'),
    inPlace('6', 6, 'R', 'Walk: right foot', [-0.03, 0], 'back'),
    ...followerAnchor(7, 7.5, 8, ['7', '&', '8']),
  ],
);

export const FOUNDATIONS = [weightTransfer, walkingSteps, tripleStep, anchorStep, starterStep, sixCountRhythm, eightCountRhythm];
