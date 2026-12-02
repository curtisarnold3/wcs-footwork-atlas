import { buildTimeline, type StepSpec } from '../engine/builder';
import { add, frameToFloor, roundVec, v } from '../engine/geometry';
import type { DancerState, Foot, HandHold, PatternBoundary, PatternDefinition, RhythmSlot } from '../engine/types';

/** Leader and follower centres in open position (about 1.2 m apart). */
export const LEADER_HOME = -0.6;
export const FOLLOWER_HOME = 0.6;

export const SIX: RhythmSlot[] = [
  { label: '1', beat: 1 },
  { label: '2', beat: 2 },
  { label: '3', beat: 3 },
  { label: '&', beat: 3.5 },
  { label: '4', beat: 4 },
  { label: '5', beat: 5 },
  { label: '&', beat: 5.5 },
  { label: '6', beat: 6 },
];

export const EIGHT: RhythmSlot[] = [
  { label: '1', beat: 1 },
  { label: '2', beat: 2 },
  { label: '3', beat: 3 },
  { label: '&', beat: 3.5 },
  { label: '4', beat: 4 },
  { label: '5', beat: 5 },
  { label: '6', beat: 6 },
  { label: '7', beat: 7 },
  { label: '&', beat: 7.5 },
  { label: '8', beat: 8 },
];

/**
 * Anchor stance (end of an anchor, start of the next pattern): weight on the
 * back foot in 3rd position, the back foot slightly turned out; the free
 * front foot points at the partner.
 * Leader: back foot R, free L. Follower: back foot L, free R.
 */
export function anchorStance(x: number, y: number, facing: number, back: Foot): DancerState {
  const c = v(x, y);
  const front: Foot = back === 'R' ? 'L' : 'R';
  const side = back === 'R' ? 1 : -1; // front foot toward the dancer's left for a leader
  const frontPos = roundVec(add(c, frameToFloor(facing, 0.05, 0.06 * side)));
  const backPos = roundVec(add(c, frameToFloor(facing, -0.06, -0.07 * side)));
  const turnout = back === 'R' ? -15 : 15; // toes of back foot turn out (away from the front foot)
  const st: DancerState = {
    L: { pos: front === 'L' ? frontPos : backPos, angle: front === 'L' ? facing : facing + turnout },
    R: { pos: front === 'R' ? frontPos : backPos, angle: front === 'R' ? facing : facing + turnout },
    body: facing,
    weightR: back === 'R' ? 1 : 0,
  };
  return st;
}

export const LEADER_START = anchorStance(LEADER_HOME, 0, 0, 'R');
export const FOLLOWER_START = anchorStance(FOLLOWER_HOME, 0, 180, 'L');

/** Mirror of the anchor-stance offsets for anchor steps: positions relative to the front foot. */
export const ANCHOR_BACK = { fwd: -0.11, side: 0.11 };

type Meta = Omit<PatternDefinition, 'leader' | 'follower' | 'start' | 'end' | 'rhythm' | 'totalBeats'> & {
  rhythm?: RhythmSlot[];
  totalBeats?: number;
  startHold: HandHold;
  endHold: HandHold;
  startRelation?: PatternBoundary['relation'];
  endRelation?: PatternBoundary['relation'];
  leaderStart?: DancerState;
  followerStart?: DancerState;
};

export function definePattern(meta: Meta, leader: StepSpec[], follower: StepSpec[]): PatternDefinition {
  const rhythm = meta.rhythm ?? SIX;
  const totalBeats = meta.totalBeats ?? rhythm[rhythm.length - 1].beat;
  const ls = meta.leaderStart ?? LEADER_START;
  const fs = meta.followerStart ?? FOLLOWER_START;
  const L = buildTimeline(meta.id, 'leader', ls, leader);
  const F = buildTimeline(meta.id, 'follower', fs, follower);
  const free = (d: DancerState): Foot => (d.weightR > 0.5 ? 'L' : 'R');
  const { startHold, endHold, startRelation, endRelation, leaderStart: _ls, followerStart: _fs, ...rest } = meta;
  void _ls;
  void _fs;
  return {
    ...rest,
    rhythm,
    totalBeats,
    start: { leader: ls, follower: fs, hold: startHold, leaderFree: free(ls), followerFree: free(fs), relation: startRelation ?? 'open-facing' },
    end: { leader: L.end, follower: F.end, hold: endHold, leaderFree: free(L.end), followerFree: free(F.end), relation: endRelation ?? 'open-facing' },
    leader: L.events,
    follower: F.events,
  };
}

/** Standard leader anchor (R-L-R) at the given beats, finishing in anchor stance relative to the front L foot. */
export function leaderAnchor(b5: number, b56: number, b6: number, labels: [string, string, string] = ['5', '&', '6']): StepSpec[] {
  return [
    { count: labels[0], beat: b5, foot: 'R', toFoot: [-0.11, -0.13], angleRel: -15, dir: 'back', place: '3rd position, behind the left heel', say: 'Right foot steps back behind the left (3rd position), toes slightly out', cue: 'Stretch begins' },
    { count: labels[1], beat: b56, foot: 'L', action: 'replace', move: [0, 0], dir: 'in-place', place: 'in place', say: 'Replace weight onto the left foot in place' },
    { count: labels[2], beat: b6, foot: 'R', action: 'replace', move: [0, 0], angleRel: -15, dir: 'in-place', place: 'in place, settled', say: 'Settle onto the right foot; keep the stretch', cue: 'Settle and stretch' },
  ];
}

/** Standard follower anchor (L-R-L). */
export function followerAnchor(b5: number, b56: number, b6: number, labels: [string, string, string] = ['5', '&', '6']): StepSpec[] {
  return [
    { count: labels[0], beat: b5, foot: 'L', toFoot: [-0.11, 0.13], angleRel: 15, dir: 'back', place: '3rd position, behind the right heel', say: 'Left foot steps back behind the right (3rd position), toes slightly out', cue: 'Stretch begins' },
    { count: labels[1], beat: b56, foot: 'R', action: 'replace', move: [0, 0], dir: 'in-place', place: 'in place', say: 'Replace weight onto the right foot in place' },
    { count: labels[2], beat: b6, foot: 'L', action: 'replace', move: [0, 0], angleRel: 15, dir: 'in-place', place: 'in place, settled', say: 'Settle onto the left foot; keep the stretch', cue: 'Settle and stretch' },
  ];
}
