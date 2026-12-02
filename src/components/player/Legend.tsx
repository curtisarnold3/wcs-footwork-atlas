import { Footprint } from '../floor/Footprint';

/** Always-visible key for every visual encoding on the floor. */
export function Legend({ compact = false }: { compact?: boolean }) {
  const fp = (role: 'leader' | 'follower', state: 'weighted' | 'unweighted' | 'history' | 'upcoming', glow = false) => (
    <svg viewBox="-16 -9 32 18" className="legend-swatch" aria-hidden>
      <Footprint foot="R" role={role} x={0} y={0} angle={0} state={state} glow={glow} />
    </svg>
  );
  return (
    <aside className={`legend ${compact ? "legend-compact" : ""}`} aria-label="Legend" tabIndex={0}>
      <h3 className="kicker">Legend</h3>
      <ul>
        <li>
          {fp('leader', 'weighted')}
          <span>
            <b className="t-leader">Leader</b> — blue, hatched, square heel mark
          </span>
        </li>
        <li>
          {fp('follower', 'weighted')}
          <span>
            <b className="t-follower">Follower</b> — amber, dotted, round heel mark
          </span>
        </li>
        <li>
          {fp('leader', 'weighted')}
          <span>Solid = weighted (supporting) foot</span>
        </li>
        <li>
          {fp('leader', 'unweighted')}
          <span>Outline = free foot (no weight)</span>
        </li>
        <li>
          {fp('leader', 'unweighted', true)}
          <span>Glow = foot moving now</span>
        </li>
        <li>
          {fp('leader', 'history')}
          <span>Faded = earlier step (trail)</span>
        </li>
        <li>
          {fp('leader', 'upcoming')}
          <span>Dashed = next step</span>
        </li>
      </ul>
      {!compact && (
        <ul className="legend-arrows">
          <li>
            <svg viewBox="0 0 40 14" className="legend-swatch" aria-hidden>
              <line x1={3} y1={7} x2={34} y2={7} className="move-arrow move-leader" markerEnd="url(#lg-arrow)" />
            </svg>
            <span>Thin arrow = foot movement</span>
          </li>
          <li>
            <svg viewBox="0 0 40 14" className="legend-swatch" aria-hidden>
              <path d="M2,4 L28,4 L28,1 L38,7 L28,13 L28,10 L2,10 Z" className="travel-legend" />
            </svg>
            <span>Wide arrow = body travel</span>
          </li>
          <li>
            <svg viewBox="0 0 40 14" className="legend-swatch" aria-hidden>
              <line x1={14} y1={1} x2={14} y2={13} className="torso-legend" />
              <path d="M16,4 L21,7 L16,10" className="torso-legend-nose" />
            </svg>
            <span>Shoulder bar + chevron = torso facing</span>
          </li>
          <li>
            <svg viewBox="0 0 40 14" className="legend-swatch" aria-hidden>
              <line x1={8} y1={7} x2={30} y2={7} className="orient-legend" markerEnd="url(#lg-open)" />
            </svg>
            <span>Open chevron = toe direction</span>
          </li>
          <li>
            <span className="glyph-rot">↻</span>
            <span>Solid arc = clockwise (CW, seen from above)</span>
          </li>
          <li>
            <span className="glyph-rot">↺</span>
            <span>Dashed arc = counter-clockwise (CCW)</span>
          </li>
          <li>
            <svg viewBox="0 0 40 14" className="legend-swatch" aria-hidden>
              <line x1={3} y1={7} x2={37} y2={7} className="conn-legend" />
              <circle cx={3} cy={7} r={2.5} className="conn-legend-dot" />
              <circle cx={37} cy={7} r={2.5} className="conn-legend-dot" />
            </svg>
            <span>Hand connection (labelled compression / stretch)</span>
          </li>
          <li>
            <svg viewBox="0 0 40 14" className="legend-swatch" aria-hidden>
              <line x1={2} y1={3} x2={38} y2={3} className="slot-edge" />
              <line x1={2} y1={7} x2={38} y2={7} className="slot-center" />
              <line x1={2} y1={11} x2={38} y2={11} className="slot-edge" />
            </svg>
            <span>Slot edges (dashed) and centerline (dotted)</span>
          </li>
        </ul>
      )}
    </aside>
  );
}
