/**
 * SLOT choreography data model.
 *
 * COORDINATE SYSTEM (shared by both dancers, never mirrored):
 *  - Units are metres on a normalized floor. The slot centerline is the x axis.
 *  - +x points toward the "far" end of the slot (where the follower starts),
 *    -x toward the "home" end (where the leader starts).
 *  - +y is to the LEFT of a dancer facing +x (standard maths axes seen from above).
 *  - Angles are degrees, 0 = facing +x, positive = counter-clockwise (CCW) seen
 *    from directly above. A leader facing the follower at the start has angle 0;
 *    the follower facing the leader has angle 180.
 *  - Time is measured in beats from the pattern start. Beat 0 is the start
 *    state; a step "on 1" lands (weight arrives) at beat 1. A 6-count pattern
 *    occupies beats [0, 6].
 */

export type Role = 'leader' | 'follower';
export type Foot = 'L' | 'R';
export type RotationDir = 'cw' | 'ccw' | 'none';

export interface Vec {
  x: number;
  y: number;
}

/** What the moving foot does on this count. */
export type StepAction =
  | 'step' // full weight transfer onto the moving foot
  | 'touch' // foot touches floor, no weight
  | 'tap' // alias of touch used in tap-step rhythms
  | 'pivot' // weight stays, body/foot rotates in place
  | 'hold' // nothing moves; the count is held
  | 'replace'; // step back onto a foot that only just left (rock step recovery)

/** Weight on the moving foot once the action completes. */
export type WeightState = 'full' | 'partial' | 'none';

export type Interpolation = 'linear' | 'ease' | 'ease-out' | 'arc-left' | 'arc-right';

export type TravelDir =
  | 'forward'
  | 'back'
  | 'side-left'
  | 'side-right'
  | 'in-place'
  | 'forward-diagonal-left'
  | 'forward-diagonal-right'
  | 'back-diagonal-left'
  | 'back-diagonal-right'
  | 'cross'
  | 'turning';

export interface StepEvent {
  id: string;
  /** Count label exactly as spoken: "1", "2", "3", "&", "4" ... */
  count: string;
  /** Beat at which the action lands (weight arrives). */
  beat: number;
  /** Beat at which the moving foot starts to move (≤ beat). */
  startBeat: number;
  role: Role;
  /** The foot that moves (or, for a hold/pivot, the foot that carries weight). */
  foot: Foot;
  action: StepAction;
  from: Vec;
  to: Vec;
  /** Foot (toe) orientation before and after, degrees. */
  footAngleFrom: number;
  footAngleTo: number;
  /** Torso orientation before and after, degrees. */
  bodyAngleFrom: number;
  bodyAngleTo: number;
  /** Direction the body/foot rotates while moving between the two angles. */
  rotation: RotationDir;
  weight: WeightState;
  /** Beat at which weight transfer onto the moving foot completes. */
  transferBeat: number;
  interpolation: Interpolation;
  /** Dancer-relative direction of the moving foot. */
  direction: TravelDir;
  /** Short placement note: "under body", "3rd position behind", ... */
  placement: string;
  /** Plain-language instruction for this count, for this role. */
  instruction: string;
  /** Optional connection cue felt on this count. */
  cue?: string;
  annotation?: string;
}

export type HandHold =
  | 'L-R' // leader's left hand holds follower's right hand
  | 'R-R'
  | 'R-L'
  | 'L-L'
  | 'two-hand'
  | 'closed'
  | 'none';

export type ConnectionKind =
  | 'neutral'
  | 'compression'
  | 'stretch'
  | 'leverage'
  | 'redirect'
  | 'release'
  | 'raise'
  | 'lower'
  | 'hand-change';

export interface ConnectionEvent {
  beat: number;
  /** End of this connection phase (exclusive). */
  until: number;
  kind: ConnectionKind;
  hold: HandHold;
  note: string;
}

export interface FootState {
  pos: Vec;
  angle: number;
}

export interface DancerState {
  L: FootState;
  R: FootState;
  body: number;
  /** Fraction of weight on the right foot, 0..1. */
  weightR: number;
}

/** Coarse description used for compatibility checks between patterns. */
export interface PatternBoundary {
  leader: DancerState;
  follower: DancerState;
  hold: HandHold;
  /** Leader's free foot at this boundary (the next step uses it). */
  leaderFree: Foot;
  followerFree: Foot;
  /** Where the follower is relative to the leader, in words. */
  relation: 'open-facing' | 'closed' | 'side-by-side' | 'passing';
}

export type VerificationStatus = 'Draft' | 'Source-reviewed' | 'Cross-referenced' | 'Instructor-reviewed';

export type Family =
  | 'foundation'
  | 'push'
  | 'passing'
  | 'turn'
  | 'whip'
  | 'combination';

export interface Source {
  id: string;
  title: string;
  url: string;
  note?: string;
}

export interface RhythmSlot {
  label: string;
  beat: number;
}

export interface Variation {
  name: string;
  description: string;
}

export interface Mistake {
  role: Role | 'both';
  wrong: string;
  right: string;
  sourceIds: string[];
}

export interface Drill {
  kind: 'solo-leader' | 'solo-follower' | 'partner' | 'slow-tempo' | 'repetition' | 'transition';
  title: string;
  steps: string[];
}

export interface PatternDefinition {
  id: string;
  number: string; // "10"
  name: string;
  alternateNames: string[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  level: 0 | 1 | 2 | 3;
  family: Family;
  tags: string[];
  totalBeats: 6 | 8 | number;
  /** Rhythm stops, e.g. 1, 2, 3, &, 4, 5, &, 6. Used for step mode. */
  rhythm: RhythmSlot[];
  rhythmLabel: string; // "1, 2, 3&4, 5&6"
  start: PatternBoundary;
  end: PatternBoundary;
  leader: StepEvent[];
  follower: StepEvent[];
  connection: ConnectionEvent[];
  summary: string;
  description: string[];
  geometry: string; // one-paragraph simplified-geometry explanation
  partnership: string[];
  mistakes: Mistake[];
  drills: Drill[];
  notes: string[];
  convention: string;
  uncertainties: string[];
  sources: Source[];
  status: VerificationStatus;
  variations: Variation[];
  /** Ids of patterns that commonly follow this one. */
  leadsInto?: string[];
  /** If true, show only one role (solo foundation drills). */
  soloRoles?: Role[];
}

export interface ValidationIssue {
  patternId: string;
  severity: 'error' | 'warning';
  code: string;
  message: string;
}
