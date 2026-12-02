import { Link } from 'react-router-dom';
import { StatusBadge } from '../components/StatusBadge';
import { PATTERNS } from '../data/patterns';
import { ALL_SOURCES } from '../data/sources';
import { validatePattern } from '../engine/validate';

export function About() {
  const counts = PATTERNS.reduce<Record<string, number>>((m, p) => ((m[p.status] = (m[p.status] ?? 0) + 1), m), {});
  const issues = PATTERNS.flatMap((p) => validatePattern(p));
  return (
    <section className="page narrow">
      <p className="kicker">About &amp; sources</p>
      <h1>About SLOT</h1>
      <div className="prose">
        <p>
          SLOT is a visual footwork atlas for West Coast Swing. It shows, from directly above, where each dancer’s feet go on every count, which foot carries weight, which way each dancer faces and turns, and how the partners connect.
        </p>
        <h2>How the choreography was encoded</h2>
        <p>
          Every pattern is plain data — a list of step events per role — played by one deterministic engine. Positions were built from written descriptions (round-dance standards, teaching sites, wikis), choosing one convention where sources disagree. Each pattern page lists its sources, the convention chosen, and what remains uncertain.
        </p>
        <p>
          <strong>Distances and exact angles are estimates.</strong> Sources describe direction and timing far more often than distance.
        </p>
        <h2>Verification status</h2>
        <ul className="list">
          {(['Draft', 'Source-reviewed', 'Cross-referenced', 'Instructor-reviewed'] as const).map((s) => (
            <li key={s}>
              <StatusBadge status={s} /> {counts[s] ?? 0} pattern{(counts[s] ?? 0) === 1 ? '' : 's'}
            </li>
          ))}
        </ul>
        <p>
          No pattern is marked Instructor-reviewed, because no qualified instructor has reviewed this content yet. Automated checks (currently {issues.filter((i) => i.severity === 'error').length} errors and {issues.filter((i) => i.severity === 'warning').length} warnings across {PATTERNS.length} patterns) confirm internal consistency — feet alternate, weight is valid, nothing teleports, counts are complete — but{' '}
          <strong>they cannot prove that the dance instruction is correct</strong>.
        </p>
        <h2>Not a substitute for a teacher</h2>
        <p>
          West Coast Swing is a partner dance built on connection, which a diagram can only hint at. Use SLOT to prepare for and review lessons, not instead of them. If you are an instructor and spot an error, the pattern pages say exactly which convention was used so it can be corrected.
        </p>
        <h2>Privacy</h2>
        <p>No accounts, no tracking, no server. Preferences, favorites and practice history are stored in your browser’s local storage only.</p>
        <h2>Sources</h2>
        <ul className="list small">
          {ALL_SOURCES.map((s) => (
            <li key={s.id}>
              <span className="mono">[{s.id}]</span>{' '}
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.title}
              </a>
              {s.note ? <span className="muted"> — {s.note}</span> : null}
            </li>
          ))}
        </ul>
        <p className="small muted">
          Metronome sounds are synthesized in your browser; fonts are Inter, JetBrains Mono and Fraunces (SIL Open Font License), self-hosted. See <Link to="/reference">Reference</Link> for the glossary.
        </p>
      </div>
    </section>
  );
}
