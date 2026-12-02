import { v } from '../../engine/geometry';
import { definePattern, followerAnchor, leaderAnchor } from '../helpers';
import { src } from '../sources';

import type { StepSpec } from '../../engine/builder';

export const sugarPushLeader: StepSpec[] = [
    { count: '1', beat: 1, foot: 'L', toFoot: [-0.1, 0.14], dir: 'back', place: 'small step back, behind the right foot', say: 'Small step back with the left foot', cue: 'Draws the follower forward' },
    { count: '2', beat: 2, foot: 'R', move: [0, -0.04], dir: 'in-place', place: 'in place (returns to its spot)', say: 'Right foot steps in place; toes straighten to face the follower', cue: 'Receive the follower' },
    { count: '3', beat: 3, foot: 'L', toFoot: [0, 0.18], dir: 'forward', place: 'closes beside the right foot', say: 'Left foot closes beside the right', cue: 'Compression' },
    { count: '&', beat: 3.5, foot: 'R', move: [0, 0], dir: 'in-place', place: 'in place', say: 'Right foot steps in place', cue: 'Compression peaks' },
    { count: '4', beat: 4, foot: 'L', move: [0.11, -0.03], dir: 'forward', place: 'small step forward', say: 'Left foot steps forward a little', cue: 'Redirect the follower back' },
    ...leaderAnchor(5, 5.5, 6),
  ];

export const sugarPushFollower: StepSpec[] = [
    { count: '1', beat: 1, foot: 'R', to: v(0.35, 0.08), dir: 'forward', place: 'walk forward on the slot', say: 'Walk forward on the right foot' },
    { count: '2', beat: 2, foot: 'L', to: v(0.15, -0.08), dir: 'forward', place: 'walk forward on the slot', say: 'Walk forward on the left foot', cue: 'Arrive into compression' },
    { count: '3', beat: 3, foot: 'R', to: v(0.13, 0.08), dir: 'forward', place: 'small step, beside the left foot', say: 'Small step forward with the right, beside the left', cue: 'Compression' },
    { count: '&', beat: 3.5, foot: 'L', move: [0, 0], dir: 'in-place', place: 'in place', say: 'Left foot steps in place', cue: 'Compression peaks' },
    { count: '4', beat: 4, foot: 'R', to: v(0.55, 0.06), dir: 'back', place: 'step back toward your end', say: 'Right foot steps back toward your end', cue: 'Redirected back' },
    ...followerAnchor(5, 5.5, 6),
  ];

export const sugarPush = definePattern(
  {
    id: 'sugar-push',
    number: '10',
    name: 'Sugar Push',
    alternateNames: ['Push Break', 'Sugar Push (one-hand)', 'Push'],
    difficulty: 1,
    level: 2,
    family: 'push',
    tags: ['6-count', 'push', 'core'],
    rhythmLabel: '1, 2, 3&4, 5&6',
    startHold: 'L-R',
    endHold: 'L-R',
    summary: 'The follower walks toward the leader into compression and is sent back to the same end. Nobody turns; nobody passes.',
    description: [
      'The Sugar Push is the first pattern most West Coast Swing classes teach. The follower is drawn forward on 1 and 2, the couple builds compression on 3&, and on 4 the follower is redirected back to the end they came from. Both dancers anchor on 5&6.',
      'Neither dancer rotates. The leader stays on the slot centerline the whole time and finishes where they started; the follower finishes at their own end, facing the leader.',
    ],
    geometry: 'One straight line. The follower travels along the slot toward the leader and back; the leader rocks back, closes and steps forward in place. No rotation, no passing, both ends unchanged.',
    partnership: [
      'Counts 1–2: the leader’s small step back draws the follower forward. The follower walks — they do not wait to be pulled.',
      'Counts 2–3&: compression. The follower’s arm bends a little and their frame takes the energy into the body; the leader receives it the same way. Sources differ on whether compression peaks on 2 (notbroken) or on 3& (West Coast Swing Online); this app shows it building from 2 to 3&.',
      'Count 4: redirection. The compression is released into the follower’s step back; the leader’s forward step on 4 is part of sending the follower, not chasing them.',
      'Counts 5&6: anchor and stretch. Both settle back over the rear foot, moving apart at the same rate until the arms are long.',
    ],
    mistakes: [
      { role: 'follower', wrong: 'Leaving compression early, so the leader has to push with the arm.', right: 'Stay in compression through 3& and let the redirect on 4 send you back.', sourceIds: ['WCSO-P2'] },
      { role: 'both', wrong: 'Pushing with the hands or a stiff straight arm.', right: 'Compress with the body; the arm is a spring, not a lever.', sourceIds: ['WW-SP', 'WIKI'] },
      { role: 'leader', wrong: 'Inching forward toward the follower during the anchor (5&).', right: 'Anchor in place, behind your front heel, and stretch away.', sourceIds: ['WCSO-2495'] },
      { role: 'follower', wrong: 'Shuffling backward on 5& or anticipating the send on 4.', right: 'Wait for the redirect, then anchor in 3rd position without travelling.', sourceIds: ['WCSO-2495', 'WCSO-PB'] },
    ],
    drills: [
      { kind: 'solo-leader', title: 'Rock, close, forward', steps: ['Stand in anchor stance, weight on the right foot.', 'Say “back, replace, close-in place-forward, anchor” while dancing 1, 2, 3&4, 5&6.', 'Check: your left foot on 4 lands where it started.'] },
      { kind: 'solo-follower', title: 'Walk–walk–triple back', steps: ['Start in anchor stance, weight on the left foot.', 'Walk forward right, left; triple right-left in place then right back; anchor left-right-left.', 'Check: you finish where you began, not closer to the leader.'] },
      { kind: 'partner', title: 'Compression wall', steps: ['Leader holds a palm up in front of the follower on 2–3&.', 'Follower arrives into the palm with a soft arm, then is redirected on 4.', 'Swap: follower feels the difference between a push and a redirect.'] },
      { kind: 'slow-tempo', title: 'Half speed with counts', steps: ['Set speed to 50% and turn on spoken counts.', 'Freeze on every count in Step mode and say which foot holds weight.'] },
      { kind: 'repetition', title: 'Eight in a row', steps: ['Loop the pattern at 80–90 BPM.', 'Dance eight consecutive sugar pushes without stopping.'] },
      { kind: 'transition', title: 'Into the left side pass', steps: ['Dance a sugar push, then a left side pass (Pattern Builder).', 'Leaders: the difference starts on count 2.'] },
    ],
    notes: [
      'Footwork convention: social WCS triple on 3&4 (Dr Matt, West Coast Swing Online, Wikipedia). Roundalab’s round-dance standard taps on 3 instead.',
      'Hold: one-hand, leader’s left to follower’s right. Two-hand holds are common and do not change the footwork.',
    ],
    convention: 'Leader: L back (small), R in place, L close–R in place–L forward, anchor R-L-R. Follower: R forward, L forward, R forward (small)–L in place–R back, anchor L-R-L.',
    uncertainties: [
      'Step lengths are estimates — no source gives distances.',
      'Leader count 2: “small back” (Roundalab) vs “returns to its previous spot” (WCSO). Encoded as a step in place.',
      'Compression timing differs between sources (2 vs 3&).',
      'How far the follower travels forward varies with tempo and teacher.',
    ],
    sources: src('WCSO_BP', 'NB', 'WCSO_PB', 'WCSO_2495', 'RAL4', 'RDN', 'DRM', 'WW_SP', 'WIKI'),
    status: 'Cross-referenced',
    variations: [
      { name: 'Tap-step 3–4', description: 'Roundalab taps on 3 and steps on 4 instead of the triple. Same positions.' },
      { name: 'Two-hand hold', description: 'Both hands joined; footwork unchanged.' },
      { name: 'Follower triple to leader’s right', description: 'Roundalab option: the follower’s 3&4 drifts slightly to the leader’s right.' },
    ],
    leadsInto: ['left-side-pass', 'underarm-turn', 'sugar-tuck', 'basic-whip', 'sugar-push'],
    connection: [
      { beat: 0, until: 1, kind: 'neutral', hold: 'L-R', note: 'Arms long from the previous anchor.' },
      { beat: 1, until: 2, kind: 'neutral', hold: 'L-R', note: 'Leader’s step back starts the follower forward.' },
      { beat: 2, until: 3.5, kind: 'compression', hold: 'L-R', note: 'Compression builds as the follower arrives.' },
      { beat: 3.5, until: 4, kind: 'redirect', hold: 'L-R', note: 'Compression turns into the send.' },
      { beat: 4, until: 5, kind: 'neutral', hold: 'L-R', note: 'Follower travels back.' },
      { beat: 5, until: 6, kind: 'stretch', hold: 'L-R', note: 'Anchor: both settle back; arms lengthen.' },
    ],
  },
  sugarPushLeader,
  sugarPushFollower,
);
