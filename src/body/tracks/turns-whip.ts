import { anchorTorso, defineTrack, openLR, START_TORSO } from './common';

/**
 * Sugar Tuck. Tuck count and peak hand height are not agreed between sources;
 * shown: drawn in on 2, compression at about chest height on 3&, held over the
 * follower's head (no circling) for the CW turn on 4–5, lowered by 6.
 */
export const sugarTuckBody = defineTrack({
  patternId: 'sugar-tuck',
  status: { body: 'Representative', hands: 'Unresolved', connection: 'Representative' },
  convention:
    'Leader’s left to follower’s right throughout (no release in this version). On 2 the leader draws the joined hand in toward the centre and starts to raise it; on 3& the couple is in compression with the hand at about chest height and the follower’s shoulders wound slightly left. On 4–5 the hand is held over the follower’s head while the follower turns one full turn clockwise underneath; it lowers to waist height by 6.',
  uncertainties: [
    'Tuck count differs: 2 vs 3&4 vs 4 between sources; shown starting on 2.',
    'Peak hand height is not agreed: “eye level” comes only from a round-dance note; most WCS sources say nothing. Chest height on 3& is a representative choice.',
    'Some sources treat the turn as effectively a free spin (Westie Wiki free sugar tuck); here the hand stays held over the head.',
    'The leader’s slight left-shoulder lead on 3–4 follows Roundalab; drawn as about 10°.',
    'Follower wind-up angle on 3& (about 15° on top of the footwork) is representative.',
  ],
  sourceIds: ['WW-ST', 'RAL4', 'RDN', 'WCSO-COMP', 'WCSO-CONN'],
  torso: {
    leader: [START_TORSO, { beat: 1, lean: -1, shoulders: 0 }, { beat: 2, lean: 2 }, { beat: 3, shoulders: -10, lean: 4 }, { beat: 3.5, shoulders: -10, lean: 4 }, { beat: 4.5, shoulders: 0, lean: 1 }, ...anchorTorso(5, 6)],
    follower: [START_TORSO, { beat: 1, lean: 1, shoulders: 0 }, { beat: 2, lean: 3, shoulders: 8 }, { beat: 3.5, shoulders: 15, lean: 5 }, { beat: 4, shoulders: 0, lean: 1 }, ...anchorTorso(5, 6)],
  },
  links: [
    openLR(
      [
        { beat: 0, height: 'mid' },
        { beat: 1, height: 'waist' },
        { beat: 2, height: 'mid', anchor: 'leader-front' },
        { beat: 3, height: 'chest', anchor: 'between', bias: 0.5 },
        { beat: 3.5, height: 'chest', anchor: 'between', bias: 0.5 },
        { beat: 4.1, height: 'overhead', anchor: 'follower-head' },
        { beat: 5, height: 'overhead', anchor: 'follower-head' },
        { beat: 5.6, height: 'chest', anchor: 'follower-front' },
        { beat: 6, height: 'waist' },
      ],
      { verification: 'Unresolved', sourceIds: ['WW-ST', 'RAL4', 'RDN'], note: 'Leader’s left hand to follower’s right hand; drawn in on 2, high for the turn, loose grip on 4.' },
    ),
  ],
  events: [{ beat: 4.1, kind: 'over-head', hands: 'Leader’s left hand ↔ Follower’s right hand', note: 'Hand held over the follower’s head while the follower turns clockwise underneath.', linkId: 'lead-hands' }],
  keyMoments: [{ beat: 4.5, label: 'turning under' }],
  cues: [
    { beat: 0, role: 'both', label: 'Start', essential: 'Face each other, joined hands low.', say: 'Ready' },
    { beat: 1, role: 'leader', label: '1', essential: 'Step back on the left; the follower walks in. Hand low.', say: 'Back' },
    { beat: 1, role: 'follower', label: '1', essential: 'Walk forward on the right.', say: 'Walk' },
    { beat: 2, role: 'leader', label: '2', essential: 'Right foot in place. Draw the joined hand in toward the centre and start raising it — the tuck.', technique: 'The hand comes in with your body; your elbow folds, it doesn’t shove.', say: 'Tuck' },
    { beat: 2, role: 'follower', label: '2', essential: 'Walk forward on the left; your shoulders wind slightly to your left as the hand comes in.', say: 'Wind' },
    { beat: 3, role: 'leader', label: '3&', essential: 'Close and step in place. Compression with the joined hand at about chest height; your left shoulder leads slightly.', say: 'Compress' },
    { beat: 3, role: 'follower', label: '3&', essential: 'Small step and in place. Compression: elbow bent, frame close, shoulders still wound left.', mistake: 'Starting the turn before the release on 4.', say: 'Compress' },
    { beat: 4, role: 'leader', label: '4', essential: 'Step forward a little and release the wind-up. The hand goes up over the follower’s head and stays there, loosely, as the follower turns.', technique: 'Hold the hand roughly still above the follower; don’t stir circles.', mistake: 'Driving the turn by spinning your hand.', say: 'Turn' },
    { beat: 4, role: 'follower', label: '4–5', essential: 'Unwind into one full turn to the right (CW) under the joined hands, stepping toward your end.', technique: 'Keep the grip loose so the hand can rotate around your fingers.', say: 'Turn' },
    { beat: 5, role: 'leader', label: '5&6', essential: 'Anchor while the hand comes down to waist height by 6.', say: 'Lower' },
    { beat: 5.5, role: 'follower', label: '&6', essential: 'Finish facing the leader; the hand lowers in front of you and you settle into the anchor.', say: 'Anchor' },
  ],
});

/**
 * Basic Whip. L-R hands stay joined at about waist height (no arch). The
 * leader's right hand meets the follower's back around 2 and settles on the
 * left shoulder blade by 3&4; released during 6. The follower's left hand on
 * the leader's right upper arm / shoulder over the same counts is a
 * representative approximation (no WCS source gives its timing).
 */
export const basicWhipBody = defineTrack({
  patternId: 'basic-whip',
  status: { body: 'Representative', hands: 'Unresolved', connection: 'Representative' },
  convention:
    'Leader’s left to follower’s right stays joined at about waist height throughout, never raised into an arch. The leader’s right hand arrives on the follower’s back around count 2 and settles on the left shoulder blade by 3&4 (closed or near-closed position, bodies in a slight V). The follower’s left hand rests on the leader’s right upper arm or shoulder over the same counts. Both contacts are released during 6, so the couple is open again for the anchor.',
  uncertainties: [
    'Right-hand placement count: 2, 3, or 3&4 between sources; shown arriving across 2 and settled by 3&.',
    'Release count: during 6, or the & after 7, between sources; shown leaving the back after 5 and fully released during 6.',
    'No WCS source gives timing for the follower’s left hand; shown on the leader’s right shoulder from about 3 to 5& (representative).',
    'How closed the position is varies with teacher and style; the gap between the bodies is drawn small but not touching.',
    'Roundalab (Phase V) is a round-dance standard; social teaching varies.',
  ],
  sourceIds: ['WW-WHIP', 'RAL5', 'WCSO-WHIP2', 'WCSO-CLOSED', 'WCSO-COMP', 'KW-13'],
  torso: {
    leader: [START_TORSO, { beat: 1, lean: -1 }, { beat: 2, lean: 1 }, { beat: 4, lean: 2, flex: 0.35 }, { beat: 6, lean: 0, flex: 0.3 }, ...anchorTorso(7, 8)],
    follower: [START_TORSO, { beat: 1, lean: 1 }, { beat: 2, lean: 1 }, { beat: 4, lean: 3, flex: 0.35 }, { beat: 5, lean: 0 }, { beat: 6, lean: -1, flex: 0.3 }, ...anchorTorso(7, 8)],
  },
  links: [
    openLR(
      [
        { beat: 0, height: 'mid' },
        { beat: 1, height: 'waist' },
        { beat: 2, height: 'waist', bias: 0.4 },
        { beat: 4, height: 'mid', bias: 0.3 },
        { beat: 4.35, height: 'mid', bias: 0.35, offset: [0, -0.14] },
        { beat: 4.6, height: 'mid', bias: 0.42, offset: [0, -0.1] },
        { beat: 4.8, height: 'mid', anchor: 'leader-front' },
        { beat: 5.3, height: 'mid', anchor: 'leader-front' },
        { beat: 5.8, height: 'mid', bias: 0.5 },
        { beat: 6, height: 'waist' },
        { beat: 7, height: 'waist' },
        { beat: 8, height: 'mid' },
      ],
      { verification: 'Documented', sourceIds: ['WW-WHIP', 'RAL5'], note: 'Leader’s left hand to follower’s right hand at about waist height; no arch.' },
    ),
    {
      id: 'whip-back',
      leader: 'R-hand',
      follower: 'L-scapula',
      type: 'closed',
      from: 2.5,
      approach: 0.6,
      until: 5.3,
      depart: 0.6,
      keys: [{ beat: 2.5, height: 'shoulder' }],
      verification: 'Unresolved',
      sourceIds: ['WW-WHIP', 'RAL5', 'WCSO-COMP', 'WCSO-CLOSED'],
      note: 'Leader’s right hand on the follower’s left shoulder blade (closed or near-closed position).',
    },
    {
      id: 'whip-shoulder',
      leader: 'R-shoulder',
      follower: 'L-hand',
      type: 'hand-on-body',
      from: 3.2,
      approach: 0.5,
      until: 5.3,
      depart: 0.6,
      keys: [{ beat: 3.2, height: 'shoulder' }],
      verification: 'Representative',
      sourceIds: ['WCSO-CLOSED', 'KW-13'],
      note: 'Follower’s left hand rests lightly on the leader’s right upper arm / shoulder.',
    },
  ],
  keyMoments: [
    { beat: 2.5, label: 'hand on the back' },
    { beat: 4.6, label: 'swivel' },
  ],
  cues: [
    { beat: 0, role: 'both', label: 'Start', essential: 'Face each other, joined hands low.', say: 'Ready' },
    { beat: 1, role: 'leader', label: '1', essential: 'Step back on the left; the follower walks in. Hand low.', say: 'Back' },
    { beat: 1, role: 'follower', label: '1', essential: 'Walk forward on the right.', say: 'Walk' },
    { beat: 2, role: 'leader', label: '2', essential: 'Cross toward the follower’s right side and bring your right hand to the follower’s back. Joined hands stay at waist height.', technique: 'The right hand meets the back softly and settles on the left shoulder blade by 3&.', mistake: 'Grabbing or pulling the follower in with the right arm.', say: 'Hand to back' },
    { beat: 2, role: 'follower', label: '2', essential: 'Walk forward and turn half way right (CW). Your left hand comes to rest on the leader’s right upper arm or shoulder.', technique: 'Connect back into the arm around your back — that is your compression.', say: 'Turn in' },
    { beat: 3, role: 'leader', label: '3&4', essential: 'Swivel and rotate clockwise together in closed position; your right hand stays on the shoulder blade.', technique: 'Count 4 is the most rushed count — let it happen.', say: 'Rotate' },
    { beat: 3, role: 'follower', label: '3&4', essential: 'Back, close, forward toward the leader (8-count rule). Stay connected into the leader’s right arm; your left hand rests on the leader’s arm.', mistake: 'Rushing 4.', say: 'Rotate' },
    { beat: 5, role: 'leader', label: '5', essential: 'Cross behind and keep turning; redirect the follower down the slot.', say: 'Redirect' },
    { beat: 4.6, role: 'follower', label: 'swivel–5', essential: 'Swivel half way right on the right foot, then step back down the slot.', say: 'Swivel' },
    { beat: 6, role: 'leader', label: '6', essential: 'Step forward onto the slot — one full turn complete. Your right hand leaves the follower’s back.', say: 'Release' },
    { beat: 6, role: 'follower', label: '6', essential: 'Step back toward your end; your left hand leaves the leader’s arm. Only the lead hands stay joined.', say: 'Release' },
    { beat: 7, role: 'both', label: '7&8', essential: 'Anchor in open position; arms lengthen into the stretch.', say: 'Anchor' },
  ],
});
