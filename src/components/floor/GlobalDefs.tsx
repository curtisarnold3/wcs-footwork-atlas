/** SVG definitions shared by every floor, legend and print view (rendered once per document). */
export function GlobalDefs() {
  return (
    <svg width="0" height="0" aria-hidden focusable="false" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
        <defs>
        <pattern id="grid-minor" width={25} height={25} patternUnits="userSpaceOnUse">
          <path d="M25 0H0V25" className="grid-line-minor" fill="none" />
        </pattern>
        <pattern id="grid-major" width={100} height={100} patternUnits="userSpaceOnUse">
          <rect width={100} height={100} fill="url(#grid-minor)" />
          <path d="M100 0H0V100" className="grid-line-major" fill="none" />
        </pattern>
        <pattern id="hatch-leader" width={4} height={4} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={4} className="hatch-line" />
        </pattern>
        <pattern id="dots-follower" width={4.5} height={4.5} patternUnits="userSpaceOnUse">
          <circle cx={2.25} cy={2.25} r={0.9} className="dot-mark" />
        </pattern>
        {(['leader', 'follower', 'neutral'] as const).map((k) => (
          <marker key={k} id={`arrow-${k}`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6.5} markerHeight={6.5} orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className={`marker-${k}`} />
          </marker>
        ))}
        {(['leader', 'follower'] as const).map((k) => (
          <marker key={k} id={`arrow-open-${k}`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path d="M1,1 L9,5 L1,9" className={`marker-open-${k}`} fill="none" />
          </marker>
        ))}
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <defs>
      <marker id="lg-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={5} markerHeight={5} orient="auto">
        <path d="M0,0 L10,5 L0,10 z" className="marker-leader" />
      </marker>
      <marker id="lg-open" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
        <path d="M1,1 L9,5 L1,9" className="marker-open-leader" fill="none" />
      </marker>
      </defs>
    </svg>
  );
}
