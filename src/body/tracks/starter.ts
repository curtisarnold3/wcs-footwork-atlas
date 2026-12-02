import { defineTrack, openLR } from './common';

/**
 * Starter Step. The atlas uses West Coast Swing Online's 4-count triple pair.
 * Hold: open L-R at waist height is the default here; a closed-position
 * starter (UCWDC, Westie Wiki) is a documented alternative not drawn.
 */
export const starterStepBody = defineTrack({
  patternId: 'starter-step',
  status: { body: 'Representative', hands: 'Unresolved', connection: 'Representative' },
  convention:
    'Open position, leader’s left to follower’s right at about waist height, shoulders square to each other. The first triple is danced in place; the second settles back like an anchor, so the arms lengthen into a light stretch ready for the first pattern.',
  uncertainties: [
    'Whether the starter is danced open or closed varies by school (closed: UCWDC, Westie Wiki; open hold is the app’s default).',
    'Westie Wiki’s closed starter releases the hand on the back during the second triple; no source gives an exact count. Not drawn.',
    'No source gives arm angles or exact hand height for the starter.',
    'The footwork page treats the starter as a solo drill (no hold); the figure view shows it danced with a partner.',
  ],
  sourceIds: ['WCSO-BEG', 'WCSO-P2', 'WW-START', 'UCWDC', 'WCSO-CONN'],
  torso: {
    leader: [{ beat: 0, lean: 0, flex: 0.2 }, { beat: 2, lean: 0, flex: 0.3 }, { beat: 3, lean: -1, flex: 0.35 }, { beat: 4, lean: -2, flex: 0.3 }],
    follower: [{ beat: 0, lean: 0, flex: 0.2 }, { beat: 2, lean: 0, flex: 0.3 }, { beat: 3, lean: -1, flex: 0.35 }, { beat: 4, lean: -2, flex: 0.3 }],
  },
  links: [
    openLR(
      [
        { beat: 0, height: 'waist' },
        { beat: 2, height: 'waist' },
        { beat: 4, height: 'mid' },
      ],
      { verification: 'Representative', sourceIds: ['WCSO-CONN', 'TULSA'], note: 'Leader’s left hand to follower’s right hand at about waist height.' },
    ),
  ],
  cues: [
    { beat: 0, role: 'both', label: 'Start', essential: 'Stand facing your partner, joined hands at about waist height, elbows soft and in front of you.', technique: 'Weight on the leader’s right / follower’s left foot so the first step is free.', say: 'Ready' },
    { beat: 1, role: 'leader', label: '1&2', essential: 'Triple in place, left-right-left. Hands stay quiet at waist height.', say: 'Triple' },
    { beat: 1, role: 'follower', label: '1&2', essential: 'Triple in place, right-left-right. Hands stay quiet at waist height.', say: 'Triple' },
    { beat: 3, role: 'both', label: '3&4', essential: 'Second triple settles back like an anchor; the arms lengthen into a light stretch, ready for the first pattern.', say: 'Settle' },
  ],
});
