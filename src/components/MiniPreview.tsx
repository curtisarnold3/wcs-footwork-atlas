import type { PatternDefinition } from '../engine/types';
import { DEFAULT_FLOOR, Floor } from './floor/Floor';

/** Static overhead thumbnail: movement paths plus final footprints. */
export function MiniPreview({ pattern, beat }: { pattern: PatternDefinition; beat?: number }) {
  return (
    <Floor
      pattern={pattern}
      beat={beat ?? pattern.totalBeats}
      options={{ ...DEFAULT_FLOOR, mode: 'path', paths: true, connection: false, arrows: false, upcoming: false, torso: false, footLabels: false, grid: false, detail: 'simple' }}
      compact
      aspect={2.2}
      label={`Overhead preview of ${pattern.name}: movement paths of both dancers.`}
      className="mini"
    />
  );
}
