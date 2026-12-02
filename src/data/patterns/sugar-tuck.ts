import { v } from '../../engine/geometry';
import { definePattern, leaderAnchor } from '../helpers';
import { src } from '../sources';

export const sugarTuck = definePattern(
  {
    id: 'sugar-tuck',
    number: '13',
    name: 'Sugar Tuck',
    alternateNames: ['Tuck Turn (in place)', 'Push Tuck', 'Tuck and Spin'],
    difficulty: 2,
    level: 2,
    family: 'push',
    tags: ['6-count', 'push', 'core', 'turn'],
    rhythmLabel: '1, 2, 3&4, 5&6',
    startHold: 'L-R',
    endHold: 'L-R',
    summary: 'Sugar Push footwork with a tuck: the follower winds slightly counter-clockwise on 2, then turns one full turn clockwise on 4–5 and finishes at the same end, facing the leader. The leader does not turn.',
    description: [
      'The leader dances Sugar Push footwork but brings the joined hand in toward the centre on 2 and up on 3&, “tucking” the follower. The follower makes a small counter-clockwise wind-up, compresses, then unwinds into a clockwise turn.',
      'This is NOT the passing tuck: in the sugar tuck the follower returns to the end they came from. In the passing tuck (Level 3) they travel past the leader to the other end.',
    ],
    geometry: 'Sugar Push line: follower forward and back on the slot, leader in place. Follower adds ~20° CCW wind-up on 2 and one full CW turn across 4–5. Same ends.',
    partnership: [
      'Count 2: the leader brings the hand in toward the centre — the tuck. The follower’s frame winds slightly to the left.',
      'Counts 3&: compression at a high hand point.',
      'Count 4: the leader releases the wind-up; the follower turns clockwise. Keep the grip loose so the hand can rotate.',
      'Counts 5&6: the follower finishes the turn into the anchor.',
    ],
    mistakes: [],
    drills: [
      { kind: 'solo-leader', title: 'Sugar push with a hand path', steps: ['Dance a sugar push while drawing the hand in on 2 and up on 3&, then forward on 4.'] },
      { kind: 'solo-follower', title: 'Wind and unwind', steps: ['Walk 1, 2 with a small left wind-up, triple, then turn right (CW) a full turn on 4–5 back into your end.'] },
      { kind: 'partner', title: 'Loose grip', steps: ['Practise the turn with fingers hooked, not gripped, so the hand can rotate.'] },
      { kind: 'slow-tempo', title: 'Where does the turn finish?', steps: ['Step mode: by count 5 the follower faces the leader again.'] },
      { kind: 'repetition', title: 'Tuck ×4', steps: ['Loop four sugar tucks, then fix the hand with an underarm turn.'] },
      { kind: 'transition', title: 'Tuck → underarm turn', steps: ['Westie Wiki: the grip often ends reversed, so an underarm turn commonly follows.'] },
    ],
    notes: ['Turn finishes on 5 here (between Roundalab, which completes it on 4, and West Coast Swing Online, which finishes by 5&6).'],
    convention:
      'Leader: Sugar Push footwork (L back, R in place, L-R-L, anchor) with the hand drawn in on 2, high on 3&, forward on 4. Follower: R forward, L forward with a slight CCW wind-up, R small forward, L in place, R forward toward own end turning ½ CW, L back turning ½ CW to face the leader, anchor finish.',
    uncertainties: [
      'When the follower’s turn completes differs between sources (4, 5, or across 5&6).',
      'Some sources call it a free outside turn released on 4–5 (Westie Wiki); others keep the hand (Roundalab “tuck and spin”).',
      'Roundalab taps on 3 instead of tripling.',
    ],
    sources: src('RAL4', 'RDN', 'WW_ST', 'WCSO_BP', 'NB'),
    status: 'Cross-referenced',
    variations: [
      { name: 'Free sugar tuck', description: 'Hand released on 4; the follower spins freely and is re-caught.' },
      { name: 'Turn completed on 4', description: 'Roundalab completes the full turn on count 4.' },
    ],
    leadsInto: ['underarm-turn', 'sugar-push', 'left-side-pass', 'basic-whip'],
    connection: [
      { beat: 0, until: 1, kind: 'neutral', hold: 'L-R', note: 'Arms long from the anchor.' },
      { beat: 1, until: 2, kind: 'neutral', hold: 'L-R', note: 'Follower drawn forward.' },
      { beat: 2, until: 3.5, kind: 'compression', hold: 'L-R', note: 'Tuck: hand in and up; compression.' },
      { beat: 3.5, until: 5, kind: 'redirect', hold: 'L-R', note: 'Unwind into the clockwise turn; loose grip.' },
      { beat: 5, until: 6, kind: 'stretch', hold: 'L-R', note: 'Anchor.' },
    ],
  },
  [
    { count: '1', beat: 1, foot: 'L', toFoot: [-0.1, 0.14], dir: 'back', place: 'small step back', say: 'Small step back with the left foot', cue: 'Draws the follower forward' },
    { count: '2', beat: 2, foot: 'R', move: [0, -0.04], dir: 'in-place', place: 'in place', say: 'Right foot steps in place', cue: 'Bring the hand in toward the centre (tuck)' },
    { count: '3', beat: 3, foot: 'L', toFoot: [0, 0.18], dir: 'forward', place: 'closes beside the right foot', say: 'Left foot closes beside the right', cue: 'Hand high; compression' },
    { count: '&', beat: 3.5, foot: 'R', move: [0, 0], dir: 'in-place', place: 'in place', say: 'Right foot steps in place' },
    { count: '4', beat: 4, foot: 'L', move: [0.11, -0.03], dir: 'forward', place: 'small step forward', say: 'Left foot steps forward a little', cue: 'Release the wind-up; lead the turn' },
    ...leaderAnchor(5, 5.5, 6),
  ],
  [
    { count: '1', beat: 1, foot: 'R', to: v(0.33, 0.08), dir: 'forward', place: 'walk forward on the slot', say: 'Walk forward on the right foot' },
    { count: '2', beat: 2, foot: 'L', to: v(0.13, -0.06), body: 200, rot: 'ccw', dir: 'forward', place: 'walk forward', say: 'Walk forward on the left with a slight wind-up to your left', cue: 'Tuck' },
    { count: '3', beat: 3, foot: 'R', to: v(0.1, 0.08), dir: 'forward', place: 'small step beside the left foot', say: 'Small step forward with the right', cue: 'Compression' },
    { count: '&', beat: 3.5, foot: 'L', move: [0, 0], dir: 'in-place', place: 'in place', say: 'Left foot steps in place' },
    { count: '4', beat: 4, foot: 'R', to: v(0.55, 0.06), body: 20, rot: 'cw', dir: 'turning', place: 'toward your own end', say: 'Right foot steps toward your end as you turn right (CW) — you face away from the leader', cue: 'Unwind' },
    { count: '5', beat: 5, foot: 'L', toFoot: [-0.11, 0.13], frame: 'end', body: -180, angleRel: 15, rot: 'cw', dir: 'turning', place: '3rd position behind the right', say: 'Left foot steps back as you finish the clockwise turn, facing the leader' },
    { count: '&', beat: 5.5, foot: 'R', move: [0, 0], angle: -180, rot: 'cw', dir: 'in-place', place: 'in place, toes swivel to face the leader', say: 'Replace weight onto the right foot; its toes swivel to face the leader' },
    { count: '6', beat: 6, foot: 'L', action: 'replace', move: [0, 0], angleRel: 15, dir: 'in-place', place: 'in place, settled', say: 'Settle onto the left foot', cue: 'Stretch' },
  ],
);
