import { anchorTorso, defineTrack, openLR, START_TORSO } from './common';

/**
 * Left Side Pass — hand stays LOW throughout (raising it turns the pattern into
 * an inside roll: Westie Wiki). The leader's quarter turn by count 2 follows
 * the encoded footwork; no source gives it as a shoulder cue.
 */
export const leftSidePassBody = defineTrack({
  patternId: 'left-side-pass',
  status: { body: 'Representative', hands: 'Documented', connection: 'Representative' },
  convention:
    'Leader’s left to follower’s right, low the whole time; no release. The joined hands drift up a little as the follower passes and the distance grows (telephone-wire image), never into an arch. Shoulders follow the footwork turn: leader about ¼ CCW by 2 and ½ by 4; follower turns CCW through 3& to face the leader on 4.',
  uncertainties: [
    'No source says whether the leader’s left arm crosses in front of the body or stays at the side while the leader turns; drawn in front, elbow soft.',
    'Leader’s shoulder angle at count 2 comes from the Roundalab footwork, not from a stated shoulder cue.',
    'Hand heights are representative; sources only say “low”.',
    'A slight shoulder lead (about 10°) on 1–2 is drawn to show the leader opening the lane; it is a representative styling choice.',
  ],
  sourceIds: ['WW-LSP', 'RAL4', 'RDN-LSP', 'WCSO-CONN', 'RDN-LF'],
  torso: {
    leader: [START_TORSO, { beat: 1, shoulders: 10, lean: -1 }, { beat: 2, shoulders: 10, lean: 0 }, { beat: 3.5, shoulders: 0 }, { beat: 4, shoulders: 0, lean: 1 }, ...anchorTorso(5, 6)],
    follower: [START_TORSO, { beat: 1, lean: 2 }, { beat: 2, lean: 2, head: 0 }, { beat: 3, head: 10 }, { beat: 4, head: 0, lean: 0 }, ...anchorTorso(5, 6)],
  },
  links: [
    openLR(
      [
        { beat: 0, height: 'mid' },
        { beat: 1, height: 'waist' },
        { beat: 2, height: 'waist' },
        { beat: 3.5, height: 'mid' },
        { beat: 4, height: 'mid' },
        { beat: 5, height: 'waist' },
        { beat: 6, height: 'mid' },
      ],
      { verification: 'Documented', sourceIds: ['WW-LSP', 'RAL4'], note: 'Leader’s left hand to follower’s right hand, kept low; no release.' },
    ),
  ],
  cues: [
    { beat: 0, role: 'both', label: 'Start', essential: 'Face each other, joined hands low, arms long from the anchor.', say: 'Ready' },
    { beat: 1, role: 'leader', label: '1', essential: 'Step back on the left. Your body draws the follower forward; the joined hand stays low.', technique: 'Start opening your left side: shoulders begin to turn left with your feet.', mistake: 'Raising the hand here turns the pattern into an inside turn.', say: 'Back' },
    { beat: 1, role: 'follower', label: '1', essential: 'Walk forward on the right. Keep your right hand low and your arm light.', say: 'Walk' },
    { beat: 2, role: 'leader', label: '2', essential: 'Step off the slot to your right; you now face across the slot. Your left hand stays low, guiding the follower past your left side.', technique: 'Getting out of the way is the lead. The arm guides; it doesn’t pull.', mistake: 'Pulling the follower past with the arm.', say: 'Open' },
    { beat: 2, role: 'follower', label: '2', essential: 'Walk forward on the left, straight down the lane on the leader’s left. Start turning left (CCW).', technique: 'Walk a straight line; the leader moves out of your way.', say: 'Pass' },
    { beat: 3, role: 'leader', label: '3&4', essential: 'Side, close, then forward back onto the slot. Keep turning left until you face the follower at the new end.', technique: 'The joined hands rise a little as the distance grows — passively, not by lifting.', say: 'Turn' },
    { beat: 3, role: 'follower', label: '3&4', essential: 'Keep turning left through 3&, facing the leader by 4 as you step back into the new end.', technique: 'Your right arm lengthens as you drive back; elbow stays soft.', say: 'Turn' },
    { beat: 5, role: 'both', label: '5&6', essential: 'Anchor at the new ends; arms lengthen into the stretch, hands low.', say: 'Anchor' },
  ],
});

const RSP_UNC = [
  'Westie Wiki says the follower “turns right”; Roundalab and others say left (CCW). CCW is shown, matching the footwork.',
  'Hand heights and elbow bends are representative; sources give only words like “low” or “face height”.',
];

/**
 * Right Side Pass — Underarm Turn.
 * Rise timing is unresolved between sources (count 1 vs 1–2 vs 2); shown
 * rising across 1–2. No WCS source says when the hand lowers; shown lowering
 * in front of the follower on 4 and back to waist for the anchor. The over-the-
 * head path is described only in non-WCS sources (East Coast / ballroom).
 */
export const underarmTurnBody = defineTrack({
  patternId: 'underarm-turn',
  status: { body: 'Representative', hands: 'Unresolved', connection: 'Representative' },
  convention:
    'Leader’s left to follower’s right, held loosely so it can pivot. The hand rises across counts 1–2 to about the follower’s face height on the follower’s right side, passes just above the follower’s head on 3& as the follower turns CCW underneath, comes down in front of the follower on 4 and is back at waist height for the anchor. Elbows stay soft even when raised.',
  uncertainties: [
    'When the hand rises: count 1 (rounddancing.net), across 1–2 (Westie Wiki), on step 2 (Roundalab), “by 2” (Dance Flow). Shown rising across 1–2.',
    'No WCS source says when the hand lowers; shown lowering through 4 and at waist by 5.',
    'The over-the-head (“halo”) path appears only in East Coast / ballroom sources; it is drawn as a small arc above the follower’s head.',
    ...RSP_UNC,
  ],
  sourceIds: ['WW-RSP', 'RAL4', 'RDN-EUM', 'DFFM', 'KW-14', 'WCSO-CONN'],
  torso: {
    leader: [START_TORSO, { beat: 1, lean: -1 }, { beat: 2, lean: 0 }, { beat: 4, lean: 1 }, ...anchorTorso(5, 6)],
    follower: [START_TORSO, { beat: 1, lean: 2 }, { beat: 2, lean: 1 }, { beat: 2.6, shoulders: 0 }, { beat: 3, shoulders: 12, lean: 0 }, { beat: 3.6, shoulders: 0 }, { beat: 4, lean: 0 }, ...anchorTorso(5, 6)],
  },
  links: [
    openLR(
      [
        { beat: 0, height: 'mid' },
        { beat: 1, height: 'mid' },
        { beat: 2, height: 'raised', bias: 0.8 },
        { beat: 2.5, height: 'overhead', anchor: 'follower-head' },
        { beat: 3.5, height: 'overhead', anchor: 'follower-head' },
        { beat: 3.8, height: 'raised', anchor: 'follower-front' },
        { beat: 4.2, height: 'chest', anchor: 'follower-front' },
        { beat: 5, height: 'waist' },
        { beat: 6, height: 'mid' },
      ],
      { verification: 'Unresolved', sourceIds: ['WW-RSP', 'RAL4', 'RDN-EUM', 'DFFM', 'KW-14'], note: 'Leader’s left hand to follower’s right hand; raised for the turn, loose grip so it can pivot.' },
    ),
  ],
  events: [{ beat: 2.5, kind: 'over-head', hands: 'Leader’s left hand ↔ Follower’s right hand', note: 'Joined hands pass just above the follower’s head while the follower turns CCW underneath.', linkId: 'lead-hands' }],
  keyMoments: [
    { beat: 1.5, label: 'hand rising' },
    { beat: 3.2, label: 'under the arch' },
  ],
  cues: [
    { beat: 0, role: 'both', label: 'Start', essential: 'Face each other, joined hands low.', say: 'Ready' },
    { beat: 1, role: 'leader', label: '1', essential: 'Step back on the left and start raising the joined hand.', technique: 'Raise from the body and keep the elbow soft — the lift is a signal, not a lever.', mistake: 'Cranking the follower around with the raised hand.', say: 'Raise' },
    { beat: 1, role: 'follower', label: '1', essential: 'Walk forward on the right. Notice the hand rising: an underarm turn is coming.', say: 'Walk' },
    { beat: 2, role: 'leader', label: '2', essential: 'Cross off the slot to your left. The joined hand is up at about the follower’s face height, on the follower’s right side.', technique: 'Turn the wrist as if checking a watch so the follower’s hand can pivot inside yours.', say: 'Arch' },
    { beat: 2, role: 'follower', label: '2', essential: 'Walk forward on the left, starting to turn left (CCW) toward the arch.', technique: 'Keep a little slack in your right arm so it can travel over your head.', say: 'Under' },
    { beat: 3, role: 'leader', label: '3&', essential: 'Side, close as you turn right (CW). The joined hands pass just above the follower’s head.', technique: 'Keep the arch high enough to clear the follower’s head; don’t press down.', mistake: 'Letting the hand drop onto the follower’s head.', say: 'Turn' },
    { beat: 3, role: 'follower', label: '3&', essential: 'Turn left (CCW) under the joined hands. Turn the shoulders slightly so the hand clears your head.', technique: 'Loose grip: let the hand rotate around your fingers.', mistake: 'Ducking, or gripping so the arm twists.', say: 'Turn' },
    { beat: 4, role: 'leader', label: '4', essential: 'Step back onto the slot; the hand comes down in front of the follower.', technique: 'Lower only as fast as the follower finishes the turn.', say: 'Lower' },
    { beat: 4, role: 'follower', label: '4', essential: 'Step back into the new end facing the leader; your right hand comes down in front of you.', say: 'Back' },
    { beat: 5, role: 'both', label: '5&6', essential: 'Anchor with the hands back at waist height; arms lengthen into the stretch.', say: 'Anchor' },
  ],
});

export const rightSidePassBody = defineTrack({
  patternId: 'right-side-pass',
  status: { body: 'Representative', hands: 'Documented', connection: 'Representative' },
  convention: 'Same body movement as the underarm turn, but the joined hands stay low (about waist height) the whole time: the follower passes the leader’s right side without going under the arm.',
  uncertainties: [...RSP_UNC, 'Naming varies (side pass, outside pass, right side pass).'],
  sourceIds: ['WW-RSP', 'RAL4', 'WCSO-CONN'],
  torso: underarmTurnBody.torso,
  links: [
    openLR(
      [
        { beat: 0, height: 'mid' },
        { beat: 1, height: 'waist' },
        { beat: 2, height: 'waist' },
        { beat: 3.5, height: 'mid' },
        { beat: 4, height: 'mid' },
        { beat: 5, height: 'waist' },
        { beat: 6, height: 'mid' },
      ],
      { verification: 'Documented', sourceIds: ['WW-RSP'], note: 'Leader’s left hand to follower’s right hand, low; no arch.' },
    ),
  ],
  cues: [
    { beat: 0, role: 'both', label: 'Start', essential: 'Face each other, joined hands low.', say: 'Ready' },
    { beat: 1, role: 'leader', label: '1', essential: 'Step back on the left; keep the hand low.', say: 'Back' },
    { beat: 1, role: 'follower', label: '1', essential: 'Walk forward on the right; hand low.', say: 'Walk' },
    { beat: 2, role: 'leader', label: '2', essential: 'Cross off the slot to your left. The hand stays low and guides the follower past your right side.', say: 'Pass' },
    { beat: 2, role: 'follower', label: '2', essential: 'Walk forward past the leader’s right side, starting to turn left (CCW).', say: 'Pass' },
    { beat: 3, role: 'both', label: '3&4', essential: 'Keep turning (leader CW, follower CCW) to face each other at the new ends. Hands drift up a little as you separate.', say: 'Turn' },
    { beat: 5, role: 'both', label: '5&6', essential: 'Anchor; arms lengthen, hands low.', say: 'Anchor' },
  ],
});
