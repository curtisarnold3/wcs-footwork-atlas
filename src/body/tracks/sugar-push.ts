import { anchorTorso, defineTrack, openLR, START_TORSO } from './common';

/**
 * Sugar Push — the reference full-body implementation.
 * Hand: L-R throughout, low. Hands fall as partners come together (3&) and
 * rise as they separate into the anchor stretch (telephone-wire image,
 * WCSO-CONN). Compression comes from the body, not the arms (WW-SP, WCSO-COMP).
 */
export const sugarPushBody = defineTrack({
  patternId: 'sugar-push',
  status: { body: 'Representative', hands: 'Documented', connection: 'Documented' },
  convention:
    'One-hand hold, leader’s left to follower’s right, kept low (about waist height) the whole time. Hands are lowest and elbows most folded at the compression on 3&; arms lengthen into the stretch on 5&6. Both dancers stay square to each other; nobody turns.',
  uncertainties: [
    'No source gives hand heights or elbow angles as numbers; heights and bends shown are representative.',
    'Compression peak: 3& (West Coast Swing Online, Dance Manny) vs 3&4 (Westie Wiki). Shown building from 2 to a peak at 3&.',
    'Torso lean at compression is drawn small (about 5°) to show “centre forward of the feet”; sources give no angle.',
    'Free-hand position in open patterns is not described by any WCS source; drawn relaxed by the hip.',
    'Two-hand hold is common in classes (Westie Wiki); not shown here.',
  ],
  sourceIds: ['WCSO-CONN', 'WCSO-COMP', 'WW-SP', 'RAL4', 'TULSA', 'RDN-LF', 'MANNY', 'DFFM'],
  torso: {
    leader: [START_TORSO, { beat: 1, lean: -1 }, { beat: 2, lean: 2 }, { beat: 3.5, lean: 5, flex: 0.35 }, { beat: 4, lean: 3, flex: 0.3 }, ...anchorTorso(5, 6)],
    follower: [START_TORSO, { beat: 1, lean: 1 }, { beat: 2, lean: 4 }, { beat: 3.5, lean: 6, flex: 0.35 }, { beat: 4, lean: 1, flex: 0.3 }, ...anchorTorso(5, 6)],
  },
  links: [
    openLR(
      [
        { beat: 0, height: 'mid' },
        { beat: 1, height: 'mid' },
        { beat: 2, height: 'waist' },
        { beat: 3.5, height: 'waist', bias: 0.5 },
        { beat: 4, height: 'waist' },
        { beat: 5, height: 'waist' },
        { beat: 6, height: 'mid' },
      ],
      { verification: 'Documented', sourceIds: ['RAL4', 'WW-SP', 'WCSO-CONN', 'TULSA'], note: 'Leader’s left hand to follower’s right hand, low throughout; no release.' },
    ),
  ],
  cues: [
    { beat: 0, role: 'both', label: 'Start', essential: 'Face your partner, joined hands low (about waist height), arms long from the last anchor.', technique: 'Elbows soft and a little in front of you, never locked straight or pulled behind your body.', say: 'Ready' },
    { beat: 1, role: 'leader', label: '1', essential: 'Step back small with the left foot. Your body draws the follower forward; the joined hand travels with your body.', technique: 'Keep the hand still relative to your chest: the lead is your centre moving, not your arm pulling.', mistake: 'Yanking the hand back toward your hip.', say: 'Back' },
    { beat: 1, role: 'follower', label: '1', essential: 'Walk forward on the right foot. Your right hand stays low; let your arm stay light, not limp.', technique: 'Walk from your centre; don’t wait to be pulled.', say: 'Walk' },
    { beat: 2, role: 'leader', label: '2', essential: 'Right foot in place. Start to receive the follower: your elbow begins to fold as the distance closes.', technique: 'Hands drop a little as you come together, like a sagging telephone wire.', say: 'Receive' },
    { beat: 2, role: 'follower', label: '2', essential: 'Walk forward on the left. Arrive into compression; your elbow starts to bend in front of you.', technique: 'Your centre stays slightly forward of your feet; your frame takes the energy into your body.', say: 'Arrive' },
    { beat: 3, role: 'both', label: '3&', essential: 'Compression: both elbows folded in front of the body, hands at their lowest, still below the elbows.', technique: 'The arm is a spring between two bodies. Both centres lean very slightly toward each other.', mistake: 'Pushing with the hand or letting the hand rise above the elbow (a “W” shape).', advanced: 'Compression is a body connection; the hand only tells your partner it is there.', say: 'Compress' },
    { beat: 4, role: 'leader', label: '4', essential: 'Left foot steps forward a little. The compression releases into the follower’s step back.', technique: 'Your forward step is part of sending the follower; don’t follow them down the slot.', mistake: 'Shoving with the arm to send the follower back.', say: 'Send' },
    { beat: 4, role: 'follower', label: '4', essential: 'Right foot steps back toward your end. Your arm starts to lengthen as you travel away.', technique: 'Wait for the redirect; don’t leave compression early.', mistake: 'Leaving on 3, so the leader has to push.', say: 'Back' },
    { beat: 5, role: 'both', label: '5&6', essential: 'Anchor: settle back over the rear foot. The arms lengthen into the stretch; hands stay low.', technique: 'Stretch comes from your centre moving back while the hand stays still.', mistake: 'Inching toward your partner on 5&, or over-extending the arm.', say: 'Anchor' },
  ],
  keyMoments: [{ beat: 2.75, label: 'compression builds' }],
});
