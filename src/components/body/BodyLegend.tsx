/** Key for the stick-figure views. Every encoding has a non-colour cue too. */
export function BodyLegend({ compact = false }: { compact?: boolean }) {
  const sw = (node: React.ReactNode) => (
    <svg viewBox="0 0 40 18" className="legend-swatch" aria-hidden>
      {node}
    </svg>
  );
  return (
    <aside className={`legend ${compact ? 'legend-compact' : ''}`} aria-label="Figure legend" tabIndex={0}>
      <h3 className="kicker">Figure legend</h3>
      <ul>
        <li>
          {sw(<line x1={4} y1={9} x2={36} y2={9} className="bf-seg side-R bf-leader" strokeWidth={4} />)}
          <span>
            <b className="t-leader">Leader</b> — blue figure, labelled “Leader”
          </span>
        </li>
        <li>
          {sw(<line x1={4} y1={9} x2={36} y2={9} className="bf-seg side-R bf-follower" strokeWidth={4} />)}
          <span>
            <b className="t-follower">Follower</b> — amber figure, labelled “Follower”
          </span>
        </li>
        <li>
          {sw(
            <g className="bf-leader">
              <line x1={4} y1={9} x2={18} y2={9} className="bf-seg side-L" strokeWidth={4} />
              <line x1={22} y1={9} x2={36} y2={9} className="bf-seg side-R" strokeWidth={4} />
            </g>,
          )}
          <span>Darker limb = anatomical LEFT side; brighter = RIGHT</span>
        </li>
        <li>
          {sw(
            <g className="bf-leader">
              <circle cx={12} cy={9} r={4} className="bf-hand side-L" />
              <circle cx={28} cy={9} r={4} className="bf-hand side-R" />
            </g>,
          )}
          <span>Hands, labelled L / R</span>
        </li>
        <li>
          {sw(
            <g className="bf-conn is-on">
              <circle cx={20} cy={9} r={6} strokeWidth={2} />
            </g>,
          )}
          <span>Teal ring = hands connected (“L–R” = leader’s left, follower’s right)</span>
        </li>
        <li>
          {sw(
            <g className="bf-conn is-pending">
              <circle cx={20} cy={9} r={6} strokeWidth={2} />
            </g>,
          )}
          <span>Dashed ring = connecting or releasing</span>
        </li>
        <li>
          {sw(<path d="M7 4 L13 9 L7 14 M33 4 L27 9 L33 14" className="bf-state-chev" strokeWidth={2} />)}
          <span>Chevrons in = compression; out = stretch (qualitative, not a force)</span>
        </li>
        <li>
          {sw(
            <g className="bf-head bf-leader">
              <circle cx={16} cy={9} r={6} strokeWidth={2} />
              <line x1={16} y1={9} x2={26} y2={9} className="bf-nose" strokeWidth={2} />
            </g>,
          )}
          <span>Head with nose tick = where the head faces</span>
        </li>
        <li>
          {sw(
            <g className="bf-rot bf-leader rot-cw">
              <polyline points="6,13 12,6 22,4 32,8" strokeWidth={2} />
            </g>,
          )}
          <span>Arc over the head = turning; dashed = clockwise (from above)</span>
        </li>
        <li>
          {sw(
            <g className="bf-travel bf-leader">
              <line x1={4} y1={9} x2={30} y2={9} strokeWidth={2.4} />
              <path d="M36 9 L28 4 L28 14 Z" />
            </g>,
          )}
          <span>Floor arrow = body travel over the next half beat</span>
        </li>
      </ul>
      <p className="small muted">Heights, elbow bends and leans are representative drawings; see Sources for what is documented.</p>
    </aside>
  );
}
