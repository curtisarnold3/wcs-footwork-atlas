import type { BodyTrack } from '../types';
import { leftSidePassBody, rightSidePassBody, underarmTurnBody } from './passes';
import { starterStepBody } from './starter';
import { sugarPushBody } from './sugar-push';
import { basicWhipBody, sugarTuckBody } from './turns-whip';

export const CORE_BODY_TRACKS: BodyTrack[] = [starterStepBody, sugarPushBody, leftSidePassBody, underarmTurnBody, rightSidePassBody, sugarTuckBody, basicWhipBody];

/** All authored full-body tracks, keyed by pattern id. Patterns without one keep their footwork views only. */
export const BODY_TRACKS: Record<string, BodyTrack> = Object.fromEntries(CORE_BODY_TRACKS.map((t) => [t.patternId, t]));

export function bodyTrackFor(patternId: string): BodyTrack | undefined {
  return BODY_TRACKS[patternId];
}
