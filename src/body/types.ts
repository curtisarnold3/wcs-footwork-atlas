/**
 * Full-body choreography data model ("Beyond the Footprints").
 *
 * This layer EXTENDS a PatternDefinition; it never duplicates footwork. Foot
 * positions, weight and musical counts stay authoritative in the existing
 * StepEvent timelines. A BodyTrack only adds what feet cannot tell you:
 * upper-body orientation, posture, hands and partner contact.
 *
 * Everything here is expressed RELATIVE to the dancers (offsets from the
 * footwork body angle, anchors on a dancer's body), so a track survives the
 * rigid transforms the Pattern Builder applies, and every camera derives the
 * same pose from the same world coordinates.
 */
import type { Role } from '../engine/types';

export type Side = 'L' | 'R';

/**
 * Verification of one layer. Deliberately has no "Instructor-reviewed" value:
 * that can only be added after a qualified human instructor reviews it.
 *  - Documented: the source states it directly (which hand, which count).
 *  - Representative: a pose approximation consistent with sources, but the
 *    exact position/angle is drawn by us (heights, elbow bend, offsets).
 *  - Unresolved: sources disagree or are silent; we picked one option.
 */
export type BodyVerification = 'Documented' | 'Representative' | 'Unresolved';

export interface LayerStatus {
  body: BodyVerification;
  hands: BodyVerification;
  connection: BodyVerification;
}

/** Torso/posture keyframe for one role. Angles are degrees relative to the footwork body angle. */
export interface TorsoKey {
  beat: number;
  /** Shoulder-line yaw offset from the footwork body angle (+ = CCW / to the dancer's left). */
  shoulders?: number;
  /** Pelvis yaw offset from the footwork body angle. */
  pelvis?: number;
  /** Head yaw offset from the shoulder line. */
  head?: number;
  /** Forward (+) or backward (−) lean of the torso, degrees. */
  lean?: number;
  /** Knee flex 0 (straight) … 1 (deep). Posture, not choreography. */
  flex?: number;
}

/** Named hand heights; resolved relative to each dancer's own proportions. */
export type HeightLevel =
  | 'low' // relaxed, below the waist (free hands)
  | 'waist' // conventional open-position connection height
  | 'mid' // between waist and chest
  | 'chest'
  | 'shoulder'
  | 'raised' // turn preparation: around the follower's eye level
  | 'overhead'; // clears the follower's head

/** Where a joined hand point is placed horizontally. */
export type LinkAnchor =
  | 'between' // between the two connected shoulders (bias along that line)
  | 'follower-head' // above the follower's head (underarm turns)
  | 'leader-front' // in front of the leader's centre (tuck / compression in close)
  | 'follower-front';

export interface LinkKey {
  beat: number;
  height: HeightLevel;
  anchor?: LinkAnchor;
  /** 0 = at the leader's shoulder, 1 = at the follower's shoulder (for 'between'). Default 0.5. */
  bias?: number;
  /** Extra offset in the leader's frame (forward, left), metres. */
  offset?: [number, number];
}

/** Body parts a hand can contact. */
export type ContactPart =
  | 'L-hand'
  | 'R-hand'
  | 'L-scapula' // shoulder-blade (back) contact
  | 'R-scapula'
  | 'L-shoulder' // front/top of shoulder or upper arm
  | 'R-shoulder';

export type ConnectionType =
  | 'open-single' // one hand hold
  | 'open-two-hand'
  | 'closed' // closed / near-closed position (hand on back)
  | 'cross-hand'
  | 'hand-on-body';

/**
 * A partner connection active over [from, until). Hands arrive at the contact
 * point by `from` and leave after `until` — establishment and release are
 * explicit, never implied.
 */
export interface HandLink {
  id: string;
  leader: ContactPart;
  follower: ContactPart;
  type: ConnectionType;
  from: number;
  until: number;
  /** Beats taken to reach the contact before `from` / to leave after `until`. */
  approach?: number;
  depart?: number;
  keys: LinkKey[];
  verification: BodyVerification;
  sourceIds: string[];
  note: string;
}

/** Position for a hand that is not connected, in the dancer's own frame. */
export interface FreeKey {
  beat: number;
  /** forward, left (from the dancer's centre, in the shoulder frame), metres */
  at: [number, number];
  height: HeightLevel;
}

export type HandEventKind =
  | 'establish'
  | 'maintain'
  | 'release'
  | 'raise'
  | 'lower'
  | 'change'
  | 'establish-second'
  | 'release-second'
  | 'to-closed'
  | 'to-open'
  | 'reconnect'
  | 'over-head';

/** A named hand/connection event on the timeline (derived or authored). */
export interface HandEvent {
  beat: number;
  kind: HandEventKind;
  hands: string; // e.g. "Leader L ↔ Follower R"
  note: string;
  linkId?: string;
}

/** Progressive count instruction for one role at one moment. */
export interface BodyCue {
  beat: number;
  role: Role | 'both';
  /** Count label as spoken, or a name for an in-between moment ("prep", "swivel"). */
  label: string;
  essential: string;
  technique?: string;
  mistake?: string;
  advanced?: string;
  /** Short spoken cue for Practice ("Raise", "Turn", "Anchor"). */
  say?: string;
}

export interface BodyTrack {
  patternId: string;
  status: LayerStatus;
  convention: string;
  uncertainties: string[];
  /** Source ids (shared registry) supporting the body/hand choreography. */
  sourceIds: string[];
  torso: Record<Role, TorsoKey[]>;
  links: HandLink[];
  free: Record<Role, Partial<Record<Side, FreeKey[]>>>;
  cues: BodyCue[];
  /** Authored events that are not derivable from links (e.g. "hand passes over the head"). */
  events?: HandEvent[];
  /** Extra moments worth a contact-sheet panel (turn prep, swivels, hand changes). */
  keyMoments?: { beat: number; label: string }[];
  /** Representative-only tracks (e.g. solo drills) are labelled as such in the UI. */
  representativeOnly?: boolean;
}
