import { v } from '../../engine/geometry';
import { EIGHT, definePattern, followerAnchor, leaderAnchor } from '../helpers';
import { src } from '../sources';

export const whipLeader = [
  { count: '1', beat: 1, foot: 'L' as const, to: v(-0.78, 0.08), dir: 'back' as const, place: 'small step back', say: 'Left foot steps back', cue: 'Draw the follower in' },
  { count: '2', beat: 2, foot: 'R' as const, to: v(-0.45, 0.25), body: -45, rot: 'cw' as const, dir: 'cross' as const, place: 'crosses in front toward the follower’s right side', say: 'Right foot crosses in front toward the follower’s right side, starting to turn right (CW)', cue: 'Right hand to the follower’s back' },
  { count: '3', beat: 3, foot: 'L' as const, to: v(-0.27, 0.36), body: -90, rot: 'cw' as const, dir: 'side-left' as const, place: 'side, swivelling', say: 'Left foot steps to the side, swivelling a quarter turn right', cue: 'Closed or near-closed position' },
  { count: '&', beat: 3.5, foot: 'R' as const, to: v(-0.26, 0.24), body: -150, rot: 'cw' as const, dir: 'in-place' as const, place: 'recovers under the body', say: 'Right foot recovers, turning further right' },
  { count: '4', beat: 4, foot: 'L' as const, to: v(-0.32, 0.1), body: -180, rot: 'cw' as const, dir: 'forward' as const, place: 'forward, closed position', say: 'Left foot steps forward; you have turned half way and face your original end', cue: 'Don’t rush 4' },
  { count: '5', beat: 5, foot: 'R' as const, to: v(-0.44, 0.24), body: -250, rot: 'cw' as const, dir: 'cross' as const, place: 'crosses behind the left', say: 'Right foot crosses behind the left, continuing to turn right', cue: 'Redirect the follower down the slot' },
  { count: '6', beat: 6, foot: 'L' as const, to: v(-0.55, 0.06), body: -360, rot: 'cw' as const, dir: 'forward' as const, place: 'forward, back onto the slot', say: 'Left foot steps forward onto the slot; one full turn complete, facing the follower', cue: 'Post' },
  ...leaderAnchor(7, 7.5, 8, ['7', '&', '8']),
];

export const basicWhip = definePattern(
  {
    id: 'basic-whip',
    number: '14',
    name: 'Basic Whip',
    alternateNames: ['Whip', 'Whip Turn', 'Closed Whip'],
    difficulty: 3,
    level: 2,
    family: 'whip',
    tags: ['8-count', 'whip', 'core', 'turn'],
    rhythm: EIGHT,
    rhythmLabel: '1, 2, 3&4, 5, 6, 7&8',
    startHold: 'L-R',
    endHold: 'L-R',
    summary: 'An 8-count rotation: the leader steps across to the follower’s right side, both turn a full turn clockwise around each other, and the follower is sent back to the end they came from.',
    description: [
      'The follower walks toward the leader on 1–2. On 2 the leader crosses to the follower’s right side and places the right hand on the follower’s back; on 2 the follower turns half way clockwise. Through 3&4 the couple rotates in closed or near-closed position, and on 5–6 the leader sends the follower back down the slot. Both anchor on 7&8.',
      'Each dancer turns one full turn (360°) clockwise in total and finishes at their own end. The 8-count rhythm adds two walks (5, 6) between the triples — and the follower’s count 4 goes TOWARD the leader, unlike 6-count patterns.',
    ],
    geometry: 'A rotation around a point just in front of the leader’s start: the follower comes in, the pair turns clockwise, and the follower goes back out along the same line. Both 360° CW. Same ends.',
    partnership: [
      'Count 2: the leader’s right hand meets the follower’s left shoulder blade.',
      'Counts 3&4: closed or near-closed position; the couple rotates clockwise together. Count 4 is the most commonly rushed count — let it happen.',
      'Counts 5–6: the leader redirects the follower back down the slot and “posts” on 6.',
      'Counts 7&8: the hand on the back is released; anchor and stretch.',
    ],
    mistakes: [
      { role: 'follower', wrong: 'Rushing count 4.', right: 'Delay 4 and roll heel to toe (Brian B, via Westie Wiki).', sourceIds: ['WW-WHIP'] },
      { role: 'both', wrong: 'Mixing up the 6- and 8-count rhythms (stepping back on the follower’s 4).', right: 'In the whip the follower’s 4 steps toward the leader.', sourceIds: ['WCSO-WHIP'] },
    ],
    drills: [
      { kind: 'solo-leader', title: 'Turn around a post', steps: ['Put a chair where the follower would be on 3&4.', 'Dance 1–6 turning clockwise around it, ending on the slot facing the original direction.'] },
      { kind: 'solo-follower', title: 'Half turn, then half turn', steps: ['Walk 1, turn half right on 2, back-close-forward on 3&4, swivel half right on 5, back 6, anchor.'] },
      { kind: 'partner', title: 'Hand on the back', steps: ['Walk through 1–4 slowly with the leader’s right hand on the follower’s back. Check you both face each other on 4.'] },
      { kind: 'slow-tempo', title: 'Eight slow counts', steps: ['Set 50% speed with half-beat clicks; count aloud “1, 2, 3&4, 5, 6, 7&8”.'] },
      { kind: 'repetition', title: 'Whip ×4', steps: ['Loop four whips; check both dancers return to their own ends each time.'] },
      { kind: 'transition', title: '6 → 8 → 6', steps: ['Sugar push, whip, sugar push in the Pattern Builder. Feel the two extra walks.'] },
    ],
    notes: ['Follower turns are placed on 2 (½) and 5 (½), following Roundalab; Lurklurk spreads them as four quarter turns (outlier).'],
    convention:
      'Leader: L back, R cross in front toward the follower’s right (CW), L side swivel ¼, R recover ¼, L forward (½ done), R cross behind, L forward onto the slot (360° done), anchor R-L-R. Follower: R forward, L forward turning ½ CW, R back, L close, R forward toward the leader, swivel ½ CW then L back, R back, anchor L-R-L.',
    uncertainties: [
      'Exact closed-position offsets on 3&4 are estimates.',
      'Older curricula count the second half differently or use a coaster ending.',
      'Lurklurk distributes the follower’s turn as four 90° turns (&, 4, 5, 6).',
      'Roundalab (Phase V) is a round-dance standard; social teaching varies in how closed the position is.',
    ],
    sources: src('RAL5', 'RDN', 'WCSO_WHIP', 'WW_WHIP', 'WCSO_BP', 'WIKI', 'LURK_W'),
    status: 'Cross-referenced',
    variations: [
      { name: 'Whip with inside turn', description: 'Follower adds a ½ CCW inside turn on 5–6 (Level 3).' },
      { name: 'Whip with outside turn', description: 'Follower adds a ¾ CW spiral on 5 (Level 3).' },
    ],
    leadsInto: ['sugar-push', 'left-side-pass', 'underarm-turn', 'sugar-tuck', 'basic-whip'],
    connection: [
      { beat: 0, until: 1, kind: 'neutral', hold: 'L-R', note: 'Arms long from the anchor.' },
      { beat: 1, until: 2, kind: 'neutral', hold: 'L-R', note: 'Follower drawn in.' },
      { beat: 2, until: 4.5, kind: 'compression', hold: 'closed', note: 'Leader’s right hand on the follower’s back; closed or near-closed rotation.' },
      { beat: 4.5, until: 6, kind: 'redirect', hold: 'L-R', note: 'Follower sent back down the slot.' },
      { beat: 6, until: 7, kind: 'neutral', hold: 'L-R', note: 'Leader posts.' },
      { beat: 7, until: 8, kind: 'stretch', hold: 'L-R', note: 'Anchor.' },
    ],
  },
  whipLeader,
  [
    { count: '1', beat: 1, foot: 'R', to: v(0.2, 0.06), dir: 'forward', place: 'walk forward on the slot', say: 'Walk forward on the right foot' },
    { count: '2', beat: 2, foot: 'L', to: v(-0.22, 0.08), body: 0, rot: 'cw', dir: 'turning', place: 'forward, turning', say: 'Walk forward on the left, turning half way right (CW)' },
    { count: '3', beat: 3, foot: 'R', to: v(-0.72, -0.03), dir: 'back', place: 'back', say: 'Right foot steps back' },
    { count: '&', beat: 3.5, foot: 'L', to: v(-0.74, 0.14), dir: 'in-place', place: 'closes beside the right', say: 'Left foot closes beside the right' },
    { count: '4', beat: 4, foot: 'R', to: v(-0.58, 0.0), dir: 'forward', place: 'forward toward the leader', say: 'Right foot steps forward toward the leader (8-count rule)', cue: 'Don’t rush 4' },
    { count: 'swivel', beat: 4.6, foot: 'R', action: 'pivot', body: -180, rot: 'cw', dir: 'turning', place: 'on the ball of the right foot', say: 'Sharp half-turn swivel to the right on the right foot', cue: 'Redirected down the slot' },
    { count: '5', beat: 5, foot: 'L', to: v(0.05, -0.12), dir: 'back', place: 'back down the slot', say: 'Step back on the left foot, travelling back down the slot' },
    { count: '6', beat: 6, foot: 'R', to: v(0.48, 0.06), dir: 'back', place: 'back toward your end', say: 'Right foot steps back toward your end' },
    ...followerAnchor(7, 7.5, 8, ['7', '&', '8']),
  ],
);
