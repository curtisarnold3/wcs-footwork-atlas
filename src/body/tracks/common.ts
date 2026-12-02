import type { BodyTrack, HandLink, LinkKey, TorsoKey } from '../types';

/** Leader-left to follower-right open hold (the app's default hold). */
export function openLR(keys: LinkKey[], opts: Partial<HandLink> = {}): HandLink {
  return {
    id: 'lead-hands',
    leader: 'L-hand',
    follower: 'R-hand',
    type: 'open-single',
    from: 0,
    until: 999,
    keys,
    verification: 'Representative',
    sourceIds: ['RAL4', 'TULSA', 'WCSO-CONN'],
    note: 'Leader’s left hand to follower’s right hand.',
    ...opts,
  };
}

/**
 * Posture through an anchor (5&6 or 7&8): both dancers settle back over the
 * rear foot. Lean values are small, representative approximations.
 */
export function anchorTorso(b5: number, b6: number): TorsoKey[] {
  return [
    { beat: b5, lean: -1, flex: 0.35 },
    { beat: b6, lean: -2, flex: 0.3 },
  ];
}

/** Neutral open-position posture at the start of a pattern (end of the previous anchor). */
export const START_TORSO: TorsoKey = { beat: 0, shoulders: 0, pelvis: 0, head: 0, lean: -2, flex: 0.3 };

export type TrackSpec = Omit<BodyTrack, 'free'> & Partial<Pick<BodyTrack, 'free'>>;

export function defineTrack(spec: TrackSpec): BodyTrack {
  return { free: { leader: {}, follower: {} }, ...spec };
}
