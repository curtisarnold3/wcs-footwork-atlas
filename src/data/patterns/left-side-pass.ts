import { v } from '../../engine/geometry';
import { definePattern, followerAnchor, leaderAnchor } from '../helpers';
import { src } from '../sources';

import type { StepSpec } from '../../engine/builder';

export const lspLeader: StepSpec[] = [
    { count: '1', beat: 1, foot: 'L', to: v(-0.8, -0.02), body: 30, rot: 'ccw', dir: 'back', place: 'back, slightly toward your right', say: 'Left foot steps back, starting to turn left (CCW)', cue: 'Draw the follower forward' },
    { count: '2', beat: 2, foot: 'R', to: v(-0.7, -0.4), body: 90, rot: 'ccw', dir: 'back-diagonal-right', place: 'off the slot, to your right', say: 'Right foot steps back and out of the slot to your right; you now face across the slot', cue: 'Open your left side — get out of the way' },
    { count: '3', beat: 3, foot: 'L', to: v(-0.92, -0.36), body: 120, rot: 'ccw', dir: 'side-left', place: 'side, to your left', say: 'Left foot steps to the side as the follower passes', cue: 'Follower passes your left side' },
    { count: '&', beat: 3.5, foot: 'R', to: v(-0.8, -0.29), body: 150, rot: 'ccw', dir: 'in-place', place: 'closes toward the left foot', say: 'Right foot closes toward the left' },
    { count: '4', beat: 4, foot: 'L', to: v(-1.05, -0.08), body: 180, rot: 'ccw', dir: 'forward-diagonal-right', place: 'forward, back onto the slot', say: 'Left foot steps forward back onto the slot; you have turned a half turn', cue: 'Face the follower at the new end' },
    ...leaderAnchor(5, 5.5, 6),
  ];

export const lspFollower: StepSpec[] = [
    { count: '1', beat: 1, foot: 'R', to: v(0.18, 0.08), dir: 'forward', place: 'walk forward on the slot', say: 'Walk forward on the right foot' },
    { count: '2', beat: 2, foot: 'L', to: v(-0.35, 0.02), body: 225, rot: 'ccw', dir: 'forward', place: 'walk forward, passing the leader’s left side', say: 'Walk forward on the left, starting to turn left (CCW)', cue: 'Pass in a straight line' },
    { count: '3', beat: 3, foot: 'R', to: v(-0.85, 0.1), body: 270, rot: 'ccw', dir: 'side-right', place: 'side, still travelling down the slot', say: 'Right foot steps to the side, continuing to turn; you face the leader' },
    { count: '&', beat: 3.5, foot: 'L', to: v(-1.2, 0.04), body: 315, rot: 'ccw', dir: 'cross', place: 'crosses in front of the right foot', say: 'Left foot crosses in front, continuing to turn' },
    { count: '4', beat: 4, foot: 'R', to: v(-1.9, 0.0), body: 360, rot: 'ccw', dir: 'back', place: 'back, into the new end', say: 'Right foot steps back into the new end; you have turned a half turn and face the leader', cue: 'Drive back' },
    ...followerAnchor(5, 5.5, 6),
  ];

export const leftSidePass = definePattern(
  {
    id: 'left-side-pass',
    number: '11',
    name: 'Left Side Pass',
    alternateNames: ['Side Pass', 'Left Pass', 'Pass by the left'],
    difficulty: 2,
    level: 2,
    family: 'passing',
    tags: ['6-count', 'passing', 'core', 'turn'],
    rhythmLabel: '1, 2, 3&4, 5&6',
    startHold: 'L-R',
    endHold: 'L-R',
    summary: 'The follower walks the length of the slot past the leader’s LEFT side; the leader steps off the slot, and both make a half turn counter-clockwise. Ends swap.',
    description: [
      '“Left” means the leader’s left — not the left of your screen. As the follower approaches, the leader steps back and out of the slot to the leader’s own right, which opens a lane on the leader’s left side. The follower walks straight down that lane, turning to face the leader while passing, and finishes at the opposite end of the slot.',
      'Both dancers turn a half turn counter-clockwise (left face) seen from above. The leader is back on the slot by count 4, now facing the end that was behind them at the start.',
    ],
    geometry: 'The follower travels in a straight line the full length of the slot. The leader makes a small detour off the slot to the leader’s own right on 2–3, then returns. Each dancer turns ½ CCW. Ends swap.',
    partnership: [
      'Count 1: the leader’s step back draws the follower forward; the hand stays low.',
      'Count 2: the leader gets out of the way — stepping off the slot is what lets the follower pass, not a pull on the arm.',
      'Counts 3&: the follower passes close to the leader’s left side, turning to face the leader.',
      'Count 4: the follower drives back into the new end; the leader is back on the slot.',
      'Counts 5&6: anchor and stretch at the new ends.',
    ],
    mistakes: [
      { role: 'follower', wrong: 'Curving around the leader instead of walking a straight line.', right: 'Walk straight down the slot; the leader moves, you don’t detour.', sourceIds: ['RDN-LSP'] },
      { role: 'leader', wrong: 'Not turning and stepping off the line on 2.', right: 'Step back and out to your right on 2 so the lane on your left is clear.', sourceIds: ['RDN-LSP'] },
      { role: 'leader', wrong: 'Pulling the follower past instead of getting out of the way.', right: 'Let your footwork open the slot; the arm only guides.', sourceIds: ['WW-LSP'] },
      { role: 'leader', wrong: 'Raising the hand early, which turns the pattern into an inside roll.', right: 'Keep the hand low for a plain left side pass.', sourceIds: ['WW-LSP'] },
    ],
    drills: [
      { kind: 'solo-leader', title: 'Door-opening drill', steps: ['Put a chair on the slot centerline in front of you.', 'Dance 1, 2 so that on 2 you end beside the chair, facing across the slot.', 'Triple back onto the line on 3&4, now facing the other way.'] },
      { kind: 'solo-follower', title: 'Straight-line walk', steps: ['Tape a line on the floor.', 'Walk 1, 2, triple 3&4 along the tape, turning to your left until you face back the way you came on 4.', 'Your feet should stay within a shoe-width of the tape.'] },
      { kind: 'partner', title: 'Hand-low pass', steps: ['Dance the pass with the hand held at hip height.', 'Follower checks: did I have to curve? Leader checks: was I off the line on 2?'] },
      { kind: 'slow-tempo', title: 'Freeze on 2 and 4', steps: ['Use Step mode at 60 BPM.', 'On 2 the leader should face across the slot; on 4 both face each other again.'] },
      { kind: 'repetition', title: 'Pass and pass back', steps: ['Two left side passes in a row return you to your original ends.', 'Loop 8 times.'] },
      { kind: 'transition', title: 'Sugar push → left side pass', steps: ['Leaders: the patterns are identical on count 1; the difference starts on 2.'] },
    ],
    notes: ['Hold: leader’s left to follower’s right, hand low.', 'The follower’s 3& is shown as a side step then a crossing step (Roundalab’s French cross); a simpler triple is a common variant.'],
    convention:
      'Leader: L back (starting CCW), R back-side off the slot to the right (¼ CCW), L side, R close, L forward back into the slot (½ CCW total), anchor R-L-R. Follower: R forward, L forward (starting CCW), R side, L cross in front, R back (½ CCW total, facing the leader), anchor L-R-L.',
    uncertainties: [
      'How far the leader steps off the slot is not given in any source (estimate: about 30 cm).',
      'How far the follower travels depends on tempo and slot length; positions are estimates.',
      'Some teachers give the leader “back, together, forward” on 1, 2, 4 (forum snippet) instead of the Roundalab side step.',
      'Follower 3&: French cross (Roundalab) vs simple triple or touch-turn.',
    ],
    sources: src('RAL4', 'RDN_LSP', 'RDN', 'WW_LSP', 'NB', 'WCSO_BP', 'WIKI'),
    status: 'Cross-referenced',
    variations: [
      { name: 'Simple triple', description: 'The follower dances 3&4 as an ordinary triple while turning, without the crossing step.' },
      { name: 'Left side pass with inside turn', description: 'Leader raises the hand on 2; the follower turns an extra full turn (see Level 3).' },
    ],
    leadsInto: ['sugar-push', 'left-side-pass', 'underarm-turn', 'sugar-tuck', 'basic-whip'],
    connection: [
      { beat: 0, until: 1, kind: 'neutral', hold: 'L-R', note: 'Arms long from the anchor.' },
      { beat: 1, until: 2, kind: 'neutral', hold: 'L-R', note: 'Step back draws the follower forward; hand low.' },
      { beat: 2, until: 4, kind: 'redirect', hold: 'L-R', note: 'Leader clears the slot; follower passes on the leader’s left.' },
      { beat: 4, until: 5, kind: 'neutral', hold: 'L-R', note: 'Follower drives back into the new end.' },
      { beat: 5, until: 6, kind: 'stretch', hold: 'L-R', note: 'Anchor at the new ends.' },
    ],
  },
  lspLeader,
  lspFollower,
);
