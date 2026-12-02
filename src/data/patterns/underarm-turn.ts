import { v } from '../../engine/geometry';
import { definePattern, followerAnchor, leaderAnchor } from '../helpers';
import { src } from '../sources';

const sharedMeta = {
  difficulty: 2 as const,
  level: 2 as const,
  family: 'passing' as const,
  rhythmLabel: '1, 2, 3&4, 5&6',
  startHold: 'L-R' as const,
  endHold: 'L-R' as const,
  sources: src('RAL4', 'RDN', 'WW_RSP', 'DRM', 'NB', 'WCSO_BP'),
  leadsInto: ['sugar-push', 'left-side-pass', 'underarm-turn', 'sugar-tuck', 'basic-whip'],
};

const leaderSteps = (raise: boolean) => [
  { count: '1', beat: 1, foot: 'L' as const, to: v(-0.78, 0.08), dir: 'back' as const, place: 'small step back', say: raise ? 'Left foot steps back; raise the joined hands' : 'Left foot steps back; keep the hand low', cue: raise ? 'Raise the arch' : 'Hand stays low' },
  { count: '2', beat: 2, foot: 'R' as const, to: v(-0.66, 0.32), body: -60, rot: 'cw' as const, dir: 'cross' as const, place: 'crosses in front, off the slot to your left', say: 'Right foot crosses in front toward the follower’s right side (off the slot to your left), starting to turn right (CW)', cue: 'Commit: this is where it differs from the left side pass' },
  { count: '3', beat: 3, foot: 'L' as const, to: v(-0.5, 0.36), body: -90, rot: 'cw' as const, dir: 'side-left' as const, place: 'side, off the slot', say: 'Left foot steps to the side; you face across the slot', cue: raise ? 'Hands pass over the follower’s head' : 'Follower passes your right side' },
  { count: '&', beat: 3.5, foot: 'R' as const, to: v(-0.66, 0.38), body: -135, rot: 'cw' as const, dir: 'in-place' as const, place: 'closes toward the left foot', say: 'Right foot closes, continuing to turn right' },
  { count: '4', beat: 4, foot: 'L' as const, to: v(-0.62, -0.02), body: -180, rot: 'cw' as const, dir: 'forward-diagonal-left' as const, place: 'side-forward, back onto the slot', say: 'Left foot steps back onto the slot; you have turned a half turn clockwise', cue: raise ? 'Lower the hand' : undefined },
  ...leaderAnchor(5, 5.5, 6),
];

const followerSteps = (under: boolean) => [
  { count: '1', beat: 1, foot: 'R' as const, to: v(0.18, 0.02), dir: 'forward' as const, place: 'walk forward on the slot', say: 'Walk forward on the right foot' },
  { count: '2', beat: 2, foot: 'L' as const, to: v(-0.25, -0.08), body: 225, rot: 'ccw' as const, dir: 'forward' as const, place: under ? 'walk forward, under the raised hands' : 'walk forward, past the leader’s right side', say: under ? 'Walk forward on the left, starting to turn left (CCW) under the arch' : 'Walk forward on the left, starting to turn left (CCW)' },
  { count: '3', beat: 3, foot: 'R' as const, to: v(-0.65, -0.02), body: 270, rot: 'ccw' as const, dir: 'side-right' as const, place: 'side, travelling down the slot', say: 'Right foot steps to the side, continuing to turn', cue: under ? 'Turn the shoulders slightly so the hand clears your head' : undefined },
  { count: '&', beat: 3.5, foot: 'L' as const, to: v(-0.95, -0.08), body: 315, rot: 'ccw' as const, dir: 'cross' as const, place: 'crosses in front of the right foot', say: 'Left foot crosses in front, continuing to turn' },
  { count: '4', beat: 4, foot: 'R' as const, to: v(-1.55, -0.07), body: 360, rot: 'ccw' as const, dir: 'back' as const, place: 'back, into the new end', say: 'Right foot steps back; you have turned a half turn and face the leader', cue: 'Drive back' },
  ...followerAnchor(5, 5.5, 6),
];

export const underarmTurn = definePattern(
  {
    ...sharedMeta,
    id: 'underarm-turn',
    number: '12',
    name: 'Right Side Pass — Underarm Turn',
    alternateNames: ['Underarm Turn', 'Underarm Pass', 'Right Side Pass', 'Right Side Pass with turn'],
    tags: ['6-count', 'passing', 'core', 'turn', 'underarm'],
    summary: 'The follower passes the leader’s RIGHT side and turns under the raised joined hands. The two roles turn in OPPOSITE directions: leader ½ clockwise, follower ½ counter-clockwise. Ends swap.',
    description: [
      'The leader raises the joined hands on 1 and on 2 crosses off the slot to their own LEFT, toward the follower’s right side. The follower walks down the slot past the leader’s right side, turning under the arch.',
      'Seen from above, the leader turns a half turn clockwise and the follower a half turn counter-clockwise — they rotate in opposite directions, which is why an overhead view helps here.',
    ],
    geometry: 'Mirror-free version of the side pass: the leader’s detour goes to their own left (+ one cross step), the follower walks a straight line down the slot. Leader ½ CW, follower ½ CCW. Ends swap.',
    partnership: [
      'Count 1: the leader’s left hand rises to make an arch, roughly at the follower’s face height.',
      'Count 2: the leader commits to the right side pass by crossing off the slot to their left.',
      'Counts 3&: the joined hands circle over the follower’s head; the follower keeps a little slack in the arm.',
      'Count 4: the hand comes down as the follower drives back into the new end.',
    ],
    mistakes: [{ role: 'follower', wrong: 'Ducking or letting the hand hit the head.', right: 'Turn the shoulders slightly so the joined hands clear your head.', sourceIds: ['WW-RSP'] }],
    drills: [
      { kind: 'solo-leader', title: 'Cross and face', steps: ['Dance 1 back, 2 cross R in front to your left, turning right.', 'On 3 you should face across the slot; on 4 face back down it.'] },
      { kind: 'solo-follower', title: 'Turn to the left', steps: ['Walk 1, 2, then turn LEFT (CCW) on 3&4 while travelling back into the new end.', 'Imagine a hand circling over your head.'] },
      { kind: 'partner', title: 'Arch check', steps: ['Leader raises the hand on 1 and freezes on 2.', 'Follower checks there is room to walk under without ducking.'] },
      { kind: 'slow-tempo', title: 'Opposite rotations', steps: ['Combined view, Step mode, 60 BPM. Watch the rotation arcs: blue CW, amber CCW.'] },
      { kind: 'repetition', title: 'Underarm ×2', steps: ['Two underarm turns in a row return both dancers to their original ends.'] },
      { kind: 'transition', title: 'Fixing the hand', steps: ['After a sugar tuck the grip is often reversed; an underarm turn is a common fix (Westie Wiki).'] },
    ],
    notes: ['Follower footwork is the same as in the left side pass (Dr Matt, Westie Wiki, Roundalab).', 'Leader footwork follows Roundalab: the count-2 cross and a clockwise turn. notbroken describes the leader footwork as the same as the left side pass plus the turn.'],
    convention: 'Leader: L back (raise hands), R cross in front toward the follower’s right (off the slot to the leader’s left, starting CW), L side, R close, L back onto the slot (½ CW), anchor. Follower: R forward, L forward (starting CCW), R side, L cross in front, R back (½ CCW), anchor.',
    uncertainties: [
      'Westie Wiki says the follower “turns right”; Roundalab, rounddancing.net and Kaye West say left (CCW). CCW is used here.',
      'notbroken says the leader’s footwork matches the left side pass; Roundalab has the leader cross and turn CW. Roundalab is used.',
      'Off-slot distance and travel are estimates.',
    ],
    status: 'Cross-referenced',
    variations: [
      { name: 'Simple right side pass (hand low)', description: 'Same footwork, hand kept low; the follower passes the leader’s right side without going under the arm. See the separate pattern page.' },
      { name: 'Roundalab handshake Right Side Pass', description: 'Starts in a right-to-right handshake hold and changes to lead hands as the follower passes.' },
    ],
    connection: [
      { beat: 0, until: 1, kind: 'neutral', hold: 'L-R', note: 'Arms long from the anchor.' },
      { beat: 1, until: 2, kind: 'raise', hold: 'L-R', note: 'Leader raises the joined hands.' },
      { beat: 2, until: 4, kind: 'redirect', hold: 'L-R', note: 'Hands circle over the follower’s head.' },
      { beat: 4, until: 5, kind: 'lower', hold: 'L-R', note: 'Hand lowers; follower drives back.' },
      { beat: 5, until: 6, kind: 'stretch', hold: 'L-R', note: 'Anchor at the new ends.' },
    ],
  },
  leaderSteps(true),
  followerSteps(true),
);

export const rightSidePass = definePattern(
  {
    ...sharedMeta,
    id: 'right-side-pass',
    number: '12a',
    name: 'Right Side Pass — Simple (hand low)',
    alternateNames: ['Right Side Pass', 'Outside Pass'],
    difficulty: 2,
    tags: ['6-count', 'passing', 'core'],
    summary: 'The underarm-turn footwork with the hand kept low: the follower passes the leader’s right side without going under the arm. Leader ½ CW, follower ½ CCW.',
    description: [
      'Westie Wiki notes that the right side pass without a raised arm is often just called a side pass or outside pass. The footwork shown is the same as the underarm turn; only the hand differs.',
      'This is shown as a teaching variant so that the footwork can be learned before adding the arch.',
    ],
    geometry: 'Identical floor geometry to the underarm turn; only the hand height differs.',
    partnership: ['The hand stays at about waist height throughout.', 'The follower passes close to the leader’s right side.'],
    mistakes: [],
    drills: [{ kind: 'partner', title: 'Low, then high', steps: ['Dance the simple version twice, then the underarm version twice, without changing the footwork.'] }],
    notes: ['Encoded as a variant of the underarm turn (same events, different hand cue).'],
    convention: 'Same as Underarm Turn, hand low.',
    uncertainties: ['Naming varies between sources (Westie Wiki vs Roundalab vs WCSO).'],
    status: 'Source-reviewed',
    variations: [],
    connection: [
      { beat: 0, until: 2, kind: 'neutral', hold: 'L-R', note: 'Hand low.' },
      { beat: 2, until: 4, kind: 'redirect', hold: 'L-R', note: 'Follower passes the leader’s right side.' },
      { beat: 4, until: 5, kind: 'neutral', hold: 'L-R', note: 'Follower drives back.' },
      { beat: 5, until: 6, kind: 'stretch', hold: 'L-R', note: 'Anchor at the new ends.' },
    ],
  },
  leaderSteps(false),
  followerSteps(false),
);
