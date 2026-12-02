/**
 * "Beyond the Footprints" — modules 01–08. Each one teaches how to read the
 * full-body figures and links a pattern that has an authored body track.
 * Wording follows docs/full-body-research-notes.md: where sources give only
 * qualitative guidance (heights, elbow bend) the text stays qualitative, and
 * where they disagree the module says so.
 */
import type { FigureView } from '../components/body/FigureStage';
import type { SourceKey } from './sources';

export interface BeyondModule {
  slug: string;
  number: string;
  title: string;
  summary: string;
  body: string[];
  points: string[];
  /** Pattern with a body track to demonstrate on. */
  patternId: string;
  view: FigureView | 'split';
  /** Beat the demo opens on. */
  beat: number;
  /** Specific moments worth looking at: [beat, what to notice]. */
  look: [number, string][];
  tryIt: string[];
  uncertain?: string[];
  sources: SourceKey[];
}

export const BEYOND: BeyondModule[] = [
  {
    slug: 'anatomy-of-a-figure',
    number: '01',
    title: 'Anatomy of a Dance Figure',
    summary: 'How to read the stick figures: which side is which, where the shoulders and hips point, which hand is which, and which foot holds the weight.',
    body: [
      'Each dancer is drawn as an articulated stick figure built from the same footwork data you already know. The leader is blue, the follower amber. Both are drawn at the same height on purpose: the figures stand for roles, not for particular bodies.',
      'Left and right are always the dancer’s own left and right (anatomical), never the viewer’s. The left side of each figure is drawn slightly darker than the right, and hands carry short labels such as “L” and “R” when they are free. When two hands join, the label moves to the connection: “L–R” means the leader’s left hand holds the follower’s right.',
      'The line across the shoulders and the line across the hips are drawn separately, so you can see when the shoulders turn further than the feet. A small tick on the head shows which way the dancer is looking.',
      'The supporting foot is the solid footprint under the figure; the other foot is an outline. Straight arrows on the floor show where the body is travelling next; curved arrows show rotation, with the arrowhead giving the direction (counter-clockwise is a turn to the dancer’s left).',
    ],
    points: ['Left and right mean the dancer’s own sides.', 'Darker limbs are the left side.', '“L–R” = leader’s left hand with follower’s right hand.', 'Solid footprint = weight; outline = free foot.', 'Curved arrows give turn direction from above.'],
    patternId: 'sugar-push',
    view: '3d',
    beat: 0,
    look: [
      [0, 'Start position: the joined L–R hands, both dancers square to each other.'],
      [2, 'Count 2: the follower walks in; the arrows show the travel direction.'],
    ],
    tryIt: ['Pause at the start and switch between Overhead, Front and Side. Find the leader’s left hand in each one.', 'Use the Layers menu to isolate “Feet only”, then “Arms”, to see each part on its own.'],
    sources: ['WW_SP', 'RAL4'],
  },
  {
    slug: 'open-position',
    number: '02',
    title: 'Open Position',
    summary: 'Facing each other at the ends of the slot, joined by the leader’s left hand and the follower’s right, low and relaxed.',
    body: [
      'The beginner patterns here start in open position: partners face each other along the slot, about an arm’s length apart, joined leader’s left hand to follower’s right. The leader offers the hand with the fingers curled; the follower rests her fingers over them.',
      'Joined hands sit low, around the follower’s waist. Sources describe the arms as soft and rounded, with the elbows slightly in front of the body and never locked straight or pulled behind it. No source gives an elbow angle in degrees, so the figures show a comfortable bend rather than a measured one.',
      'The free hand (leader’s right, follower’s left) has no agreed WCS position. It is drawn relaxed, low and a little away from the body, and is marked approximate.',
      'Posture is upright and neutral; the figures lean only slightly when the connection asks for it.',
    ],
    points: ['Leader’s left to follower’s right is the default hold.', 'Joined hands are low, about waist height.', 'Elbows soft, in front of the body, never locked.', 'Free hand: relaxed, no agreed position.'],
    patternId: 'starter-step',
    view: 'front',
    beat: 0,
    look: [[0, 'Front view: notice the hands below chest height and the bent elbows.']],
    tryIt: ['Stand facing a partner (or a wall) and offer the “pistol” hand. Check your elbow is in front of your ribs.', 'Walk back two steps without moving your hand in space; feel the arm lengthen.'],
    uncertain: ['Hand height is described only qualitatively (“waist”, “low”).', 'Whether the starter step is danced open or closed differs between sources; open is shown.'],
    sources: ['TULSA', 'RDN_LF', 'DFFM', 'WCSO_CONN', 'WW_START'],
  },
  {
    slug: 'closed-position',
    number: '03',
    title: 'Closed Position',
    summary: 'Bodies close, a slight V between them, the leader’s right hand on the follower’s left shoulder blade and the follower’s left hand on the leader’s right arm.',
    body: [
      'Closed position appears in the Basic Whip. The bodies come close but are drawn not touching, turned slightly toward each other in a V. The joined L–R hands stay low.',
      'The leader’s right hand meets the follower’s back softly and settles on the left shoulder blade. The follower’s left hand rests on the leader’s right upper arm or shoulder. Sources disagree on exactly which counts the right hand arrives and leaves, so the figures show one representative timing and label it.',
      'Moving from open to closed is a change of distance, not a grab: the follower walks in, the leader’s right arm arrives around her, and the contact lines on the figures change from dashed (connecting) to solid (connected).',
    ],
    points: ['Leader’s right hand: on the follower’s left shoulder blade.', 'Follower’s left hand: on the leader’s right arm or shoulder.', 'Bodies close, slight V, not drawn touching.', 'Dashed contact line = connecting or releasing.'],
    patternId: 'basic-whip',
    view: '3d',
    beat: 2.5,
    look: [
      [2.5, 'The right hand reaches the follower’s back.'],
      [3.5, 'Closed position during the rotation.'],
      [5.3, 'The body contacts release; only the lead hands stay joined.'],
    ],
    tryIt: ['Scrub between counts 2 and 6 and watch the contact lines appear and disappear.', 'Switch to Overhead to see the V between the bodies.'],
    uncertain: ['Right-hand placement and release counts differ between sources.', 'No WCS source gives timing for the follower’s left hand; it is representative.'],
    sources: ['WW_WHIP', 'RAL5', 'WCSO_CLOSED', 'KW_13'],
  },
  {
    slug: 'understanding-connection',
    number: '04',
    title: 'Understanding Connection',
    summary: 'Neutral, stretch and compression, and why the hands move because the bodies move.',
    body: [
      'Connection here is shown qualitatively: the figures and overlays show where partners are toward or away from each other, never how hard. No force values are drawn.',
      'Compression is the “toward” connection: each partner’s centre comes forward of their feet and the frame absorbs the energy. In the Sugar Push it builds as the follower walks in and peaks around 3&. Sources stress that it comes from the body, not from pushing with the arms; the name is something of a misnomer.',
      'Stretch (leverage) is the “away” connection, most clearly on the anchor: each partner settles back, the joined hands stay roughly still in space, and the arms lengthen.',
      'One useful image: the shoulders are telegraph poles and the arms are a wire sagging between them. As partners separate the hands rise slightly; as they come together the hands drop. The hands follow the bodies, not the other way round.',
    ],
    points: ['Compression = toward; stretch = away.', 'Both come from the body, not the arms.', 'Nobody pushes or pulls.', 'Hands rise and fall passively with distance.'],
    patternId: 'sugar-push',
    view: 'split',
    beat: 3,
    look: [
      [3, 'Compression: both centres forward, elbows folded, hands low.'],
      [5.5, 'Anchor: stretch, arms lengthening, hands roughly still in space.'],
    ],
    tryIt: ['Turn on the partner-state overlay (chevrons) and play the Sugar Push slowly.', 'Compare Side and Overhead panes in split view at counts 3 and 6.'],
    uncertain: ['Some teachers want slack after turns; others want constant light connection. Shown as “light, never limp, never pulled”.'],
    sources: ['WCSO_COMP', 'WCSO_CONN', 'WCSO_CONST', 'WW_SP', 'TULSA'],
  },
  {
    slug: 'hand-holds-and-changes',
    number: '05',
    title: 'Hand Holds and Hand Changes',
    summary: 'Single-hand holds, body contacts, releases and reconnections, and how they are marked on the timeline.',
    body: [
      'Every pattern authored so far keeps the leader’s left to follower’s right connected from start to finish; the Whip adds two body contacts on top of it. Two-hand holds, cross-hand holds and true hand changes (one hand releasing and another taking over) are part of the system but are not used by any authored pattern yet, so no animation shows them. This module says so rather than inventing one.',
      'Every connection event is listed in the hand timeline on the pattern page and in the Hand explorer: Connect, Raise, Lower, Release, Into closed position, Back to open. Selecting an event moves every view to that beat.',
      'Releases are drawn honestly: the contact line becomes dashed as hands separate, and the point where they were joined stays where it was released rather than sliding with either dancer.',
    ],
    points: ['L–R stays joined in every authored pattern.', 'Body contacts (Whip) connect and release on the timeline.', 'Two-hand and cross-hand holds: not authored yet.', 'Dashed = connecting / releasing.'],
    patternId: 'basic-whip',
    view: 'hands',
    beat: 2,
    look: [
      [2.5, 'Leader’s right hand connects to the follower’s back.'],
      [3.2, 'Follower’s left hand connects to the leader’s arm.'],
      [5.3, 'Both body contacts release.'],
    ],
    tryIt: ['Open the Hand explorer for the Whip and step through the event list.', 'Follow the leader’s right hand and watch its path in and out.'],
    uncertain: ['Some sources describe the underarm pass with a release and re-catch; the atlas shows a maintained, swivelling hold.'],
    sources: ['RAL4', 'WW_RSP', 'KW_14', 'WW_WHIP'],
  },
  {
    slug: 'turn-preparation',
    number: '06',
    title: 'Turn Preparation',
    summary: 'The body prepares before the turn: the hand rises only as high as needed, and the turn comes from the feet and body, not from the arm.',
    body: [
      'In the Right Side Pass (underarm) the joined hand rises on 1–2, with most sources agreeing it is up by count 2. It goes about to face level — “beside the nose” — and only as high as the follower’s head needs to clear. The figures show the hand passing above the follower’s head with clearance and then lowering once she faces the leader.',
      'The leader’s preparation is in the body: he steps out of the slot and begins turning his shoulders while the hand stays light. Sources warn against using the raised hand to drive the turn; the arrows in the figures always start at the feet and hips.',
      'In the Sugar Tuck, the hand is drawn in toward the centre on 2 and the follower’s shoulders wind a little to her left during the compression on 3&. The release of that wind-up on 4 starts her turn.',
    ],
    points: ['Up by 2, about face level, no higher than needed.', 'Turns come from the feet and body.', 'Grip stays loose so the hand can swivel.', 'Lower only after the follower faces you.'],
    patternId: 'underarm-turn',
    view: '3d',
    beat: 2,
    look: [
      [2, 'Hand raised; the leader has started turning his shoulders.'],
      [3, 'The hand is over the follower’s head while she turns.'],
      [4.2, 'Lowering in front of the follower after she faces the leader.'],
    ],
    tryIt: ['Play the Right Side Pass at 50 % in the Side view and watch the hand height against the follower’s head.', 'Isolate “Arms” and compare the leader’s and follower’s arm paths.'],
    uncertain: ['Rise count differs (count 1 vs 2) between sources.', 'No WCS source states the exact lowering count.', 'The over-the-head path follows non-WCS sources; no WCS source describes it.'],
    sources: ['RAL4', 'WW_RSP', 'DFFM', 'RDN_EUM', 'KW_14'],
  },
  {
    slug: 'inside-and-outside-turns',
    number: '07',
    title: 'Inside and Outside Turns',
    summary: 'Turns are named here by direction from the dancer’s own point of view: left (counter-clockwise) or right (clockwise).',
    body: [
      'Teachers use “inside” and “outside” turn differently, so the atlas always says which way the dancer turns from their own point of view. Seen from above, a turn to the dancer’s left is counter-clockwise; a turn to the right is clockwise.',
      'In the Right Side Pass the follower turns half a turn to her left (counter-clockwise) under the joined L–R hands, toward the held arm; her right shoulder passes in front of the leader. Many teachers call this an inside turn. The leader turns half a turn to his right (clockwise) as he steps out of the way.',
      'In the Sugar Tuck the follower turns one full turn to her right (clockwise), away from the held arm, with the hand held above her head. Many teachers call this an outside turn.',
      'In both, the joined hand has to clear the follower’s head and come down in front of her as she finishes facing the leader. The figures check that the hand never passes through either dancer’s head.',
    ],
    points: ['Right Side Pass: follower ½ turn left (CCW).', 'Sugar Tuck: follower 1 turn right (CW).', 'Turn names vary; direction is unambiguous.', 'The hand clears the head and lowers after the turn.'],
    patternId: 'sugar-tuck',
    view: 'overhead',
    beat: 4,
    look: [
      [4.5, 'Sugar Tuck: follower turning clockwise under the raised hand.'],
      [5.6, 'The hand comes down in front of the follower.'],
    ],
    tryIt: ['Turn on rotation arrows and compare the Sugar Tuck with the Right Side Pass.', 'Follow the follower’s right hand in the Hand explorer for each pattern.'],
    uncertain: ['“Inside” and “outside” are used inconsistently between teachers.', 'Some sources treat the tuck turn as nearly a free spin; the atlas keeps the hand held.'],
    sources: ['RAL4', 'WW_RSP', 'WW_ST', 'KW_14'],
  },
  {
    slug: 'anchor-and-partnership',
    number: '08',
    title: 'The Anchor and Partnership',
    summary: 'On the anchor both partners settle back, the arms lengthen into stretch, and the couple is ready for the next pattern.',
    body: [
      'Every pattern here ends with an anchor on 5&6 (7&8 in the Whip). Both partners settle back over their feet and away from each other while the joined hands stay roughly still, so the arms lengthen and the connection becomes a gentle stretch.',
      'The settling is in the legs and body, with the weight transfers of the anchor triple; the arms do not pull. The figures show the elbows opening and the hands staying low, about waist height.',
      'By the end of the anchor the couple is back in open position, L–R joined, which is what lets the Pattern Builder chain one pattern into the next. If a pattern ever ended with a different hand connection, the Builder would flag it.',
    ],
    points: ['Settle back on the anchor; don’t pull.', 'Hands stay roughly still; the arms lengthen.', 'Ends in open position, ready for the next pattern.'],
    patternId: 'left-side-pass',
    view: 'side',
    beat: 5,
    look: [
      [5, 'Anchor begins: both partners settling back.'],
      [6, 'End of the anchor: stretch, ready for the next pattern.'],
    ],
    tryIt: ['Loop just the anchor (shift-click the 5 and 6 chips) in Side view.', 'Chain two patterns in the Builder and switch to a figure view.'],
    uncertain: ['How much stretch is shown is a style choice; the atlas draws a light one.'],
    sources: ['TULSA', 'RAL4', 'WCSO_CONN', 'WCSO_ANCH'],
  },
];

export const beyondBySlug = (slug: string) => BEYOND.find((m) => m.slug === slug);
