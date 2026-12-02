/**
 * Authoring helper. Pattern files describe each count compactly in the
 * DANCER's frame ("left foot back 25 cm"); the builder resolves every step to
 * absolute shared floor coordinates, fills in `from` values from the running
 * state, and records weight. The output is plain data (StepEvent[]) — the
 * renderer and validators never see the authoring shorthand.
 */
import { add, frameToFloor, round, roundVec, v } from './geometry';
import type {
  DancerState,
  Foot,
  Interpolation,
  Role,
  RotationDir,
  StepAction,
  StepEvent,
  TravelDir,
  Vec,
  WeightState,
} from './types';

export const FOOT_HALF_GAP = 0.09; // lateral distance from centre to each foot

/** A standing dancer centred at (x, y) facing `facing` with weight on `weighted`. */
export function standing(x: number, y: number, facing: number, weighted: Foot | 'both' = 'both', gap = FOOT_HALF_GAP): DancerState {
  const c = v(x, y);
  return {
    L: { pos: roundVec(add(c, frameToFloor(facing, 0, gap))), angle: facing },
    R: { pos: roundVec(add(c, frameToFloor(facing, 0, -gap))), angle: facing },
    body: facing,
    weightR: weighted === 'R' ? 1 : weighted === 'L' ? 0 : 0.5,
  };
}

export interface StepSpec {
  count: string;
  beat: number;
  foot: Foot;
  action?: StepAction;
  /** Move the foot by (fwd, left) metres in the dancer frame. */
  move?: [number, number];
  /** Place the foot at (fwd, left) relative to the OTHER foot, in the dancer frame. */
  toFoot?: [number, number];
  /** Absolute floor target. */
  to?: Vec;
  /** Which body angle defines the frame for move/toFoot. Default 'start'. */
  frame?: 'start' | 'end';
  /** Torso angle at the end of this count (absolute, unwrapped). Default: unchanged. */
  body?: number;
  /** Absolute foot angle at the end. Default: the end body angle + turnout. */
  angle?: number;
  /** Foot angle relative to the end body angle. */
  angleRel?: number;
  rot?: RotationDir;
  weight?: WeightState;
  /** When the foot leaves the floor (beat). Defaults to previous landing of this role. */
  startBeat?: number;
  transferBeat?: number;
  interp?: Interpolation;
  dir: TravelDir;
  place: string;
  say: string;
  cue?: string;
  note?: string;
}

function weightAfter(prev: number, foot: Foot, w: WeightState, action: StepAction): number {
  if (action === 'hold' || action === 'pivot' || action === 'touch' || action === 'tap') return prev;
  if (w === 'none') return prev;
  if (w === 'partial') return 0.5;
  return foot === 'R' ? 1 : 0;
}

export function buildTimeline(patternId: string, role: Role, start: DancerState, specs: StepSpec[]): { events: StepEvent[]; end: DancerState } {
  const s: DancerState = structuredClone(start);
  let lastBeat = 0;
  const events: StepEvent[] = specs.map((sp, i) => {
    const action: StepAction = sp.action ?? 'step';
    const foot = sp.foot;
    const other: Foot = foot === 'L' ? 'R' : 'L';
    const bodyFrom = s.body;
    const bodyTo = sp.body ?? s.body;
    const frameAngle = sp.frame === 'end' ? bodyTo : bodyFrom;
    const from = { ...s[foot].pos };
    let to: Vec = from;
    if (sp.to) to = sp.to;
    else if (sp.toFoot) to = add(s[other].pos, frameToFloor(frameAngle, sp.toFoot[0], sp.toFoot[1]));
    else if (sp.move) to = add(from, frameToFloor(frameAngle, sp.move[0], sp.move[1]));
    to = roundVec(to);
    const footAngleFrom = s[foot].angle;
    const footAngleTo = sp.angle ?? (action === 'hold' ? footAngleFrom : bodyTo + (sp.angleRel ?? 0));
    let rotation: RotationDir = sp.rot ?? 'none';
    if (!sp.rot) {
      const dBody = bodyTo - bodyFrom;
      const dFoot = footAngleTo - footAngleFrom;
      const d = Math.abs(dBody) > Math.abs(dFoot) ? dBody : dFoot;
      rotation = d > 0.01 ? 'ccw' : d < -0.01 ? 'cw' : 'none';
    }
    const weight: WeightState = sp.weight ?? (action === 'touch' || action === 'tap' || action === 'hold' || action === 'pivot' ? 'none' : 'full');
    const startBeat = sp.startBeat ?? (action === 'hold' ? sp.beat : lastBeat);
    const ev: StepEvent = {
      id: `${patternId}:${role}:${i}`,
      count: sp.count,
      beat: sp.beat,
      startBeat,
      role,
      foot,
      action,
      from: roundVec(from),
      to,
      footAngleFrom: round(footAngleFrom, 2),
      footAngleTo: round(footAngleTo, 2),
      bodyAngleFrom: round(bodyFrom, 2),
      bodyAngleTo: round(bodyTo, 2),
      rotation,
      weight,
      transferBeat: sp.transferBeat ?? sp.beat,
      interpolation: sp.interp ?? 'ease',
      direction: sp.dir,
      placement: sp.place,
      instruction: sp.say,
      cue: sp.cue,
      annotation: sp.note,
    };
    // advance running state
    s[foot] = { pos: to, angle: footAngleTo };
    s.body = bodyTo;
    s.weightR = weightAfter(s.weightR, foot, weight, action);
    lastBeat = sp.beat;
    return ev;
  });
  return { events, end: s };
}
