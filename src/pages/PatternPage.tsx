import { useCallback, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CountTable } from '../components/CountTable';
import { DEFAULT_FLOOR, Floor, type RoleMode } from '../components/floor/Floor';
import { Player } from '../components/player/Player';
import { StatusBadge } from '../components/StatusBadge';
import { byId, PATTERNS } from '../data/patterns';
import { validatePattern } from '../engine/validate';
import type { Role } from '../engine/types';
import { endsText, netRotationText, roleName } from '../lib/describe';
import { usePrefs } from '../lib/prefs';
import { NotFound } from './NotFound';
import { bodyTrackFor } from '../body/tracks';
import { BodyCountTable, BodyStatus, HandTimeline } from '../components/body/BodyBreakdown';

const SECTIONS = [
  ['overview', 'Overview'],
  ['geometry', 'Geometry'],
  ['footwork', 'Footwork'],
  ['counts', 'Counts'],
  ['body', 'Body & hands'],
  ['connection', 'Connection'],
  ['mistakes', 'Mistakes'],
  ['drills', 'Drills'],
  ['print', 'Print'],
  ['sources', 'Sources'],
] as const;

export function PatternPage() {
  const { id = '' } = useParams();
  const pattern = byId(id);
  const { favorites, toggleFavorite } = usePrefs();
  const [beat, setBeat] = useState(0);
  const [seek, setSeek] = useState<{ beat: number; n: number } | null>(null);
  const [roleMode, setRoleMode] = useState<RoleMode>('combined');
  const issues = useMemo(() => (pattern ? validatePattern(pattern) : []), [pattern]);
  const onBeat = useCallback((b: number) => setBeat(b), []);
  const select = useCallback((b: number) => {
    setSeek((s) => ({ beat: b, n: (s?.n ?? 0) + 1 }));
    document.getElementById('footwork')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);
  if (!pattern) return <NotFound />;
  const track = bodyTrackFor(pattern.id);
  const fav = favorites.includes(pattern.id);
  const idx = PATTERNS.findIndex((p) => p.id === pattern.id);
  const prevP = PATTERNS[idx - 1];
  const nextP = PATTERNS[idx + 1];
  const roles: Role[] = pattern.soloRoles ?? ['leader', 'follower'];
  const tableRoles = roleMode === 'combined' ? roles : roles.filter((r) => r === roleMode);
  const errors = issues.filter((i) => i.severity === 'error');

  return (
    <article className="pattern-page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/patterns">Pattern Library</Link> <span aria-hidden>/</span> <span>{pattern.name}</span>
      </nav>

      <header className="pattern-head" id="overview">
        <p className="kicker">
          Level {pattern.level} · {pattern.number} · {pattern.family}
        </p>
        <h1>
          {pattern.name} <em className="accent-serif">{pattern.totalBeats}-count</em>
        </h1>
        <p className="lede">{pattern.summary}</p>
        <div className="head-actions">
          <button className={`btn ${fav ? 'on' : ''}`} aria-pressed={fav} onClick={() => toggleFavorite(pattern.id)}>
            {fav ? '★ Favorited' : '☆ Favorite'}
          </button>
          <Link className="btn ghost" to={`/practice?p=${pattern.id}`}>
            Practice this
          </Link>
          <StatusBadge status={pattern.status} />
        </div>
        <dl className="facts">
          <div>
            <dt>Also called</dt>
            <dd>{pattern.alternateNames.join(', ') || '—'}</dd>
          </div>
          <div>
            <dt>Rhythm</dt>
            <dd className="mono">{pattern.rhythmLabel}</dd>
          </div>
          <div>
            <dt>Difficulty</dt>
            <dd aria-label={`${pattern.difficulty} of 5`}>{'●'.repeat(pattern.difficulty) + '○'.repeat(5 - pattern.difficulty)}</dd>
          </div>
          <div>
            <dt>Start → end</dt>
            <dd>
              {pattern.start.relation} ({pattern.start.hold}) → {pattern.end.relation} ({pattern.end.hold})
            </dd>
          </div>
          <div>
            <dt>Ends</dt>
            <dd>{endsText(pattern)}</dd>
          </div>
          {roles.map((r) => (
            <div key={r}>
              <dt>{roleName(r)} turns</dt>
              <dd>{netRotationText(pattern, r)}</dd>
            </div>
          ))}
        </dl>
        <nav className="section-nav" aria-label="On this page">
          {SECTIONS.map(([sid, label]) => (
            <a key={sid} href={`#${sid}`}>
              {label}
            </a>
          ))}
        </nav>
        <div className="prose">
          {pattern.description.map((d, i) => (
            <p key={i}>{d}</p>
          ))}
        </div>
      </header>

      <section id="geometry" className="panel">
        <h2>
          <span className="kicker">02</span> Simplified geometry
        </h2>
        <div className="geometry-grid">
          <Floor pattern={pattern} beat={pattern.totalBeats} options={{ ...DEFAULT_FLOOR, mode: 'path', paths: true, detail: 'simple', upcoming: false, arrows: false }} aspect={2} className="geometry-floor" label={`Simplified geometry of ${pattern.name}. ${pattern.geometry}`} />
          <p>{pattern.geometry}</p>
        </div>
      </section>

      <section id="footwork" className="panel">
        <h2>
          <span className="kicker">03</span> Interactive footwork
        </h2>
        <Player pattern={pattern} seekRequest={seek} onBeat={onBeat} onRoleMode={setRoleMode} />
      </section>

      <section id="counts" className="panel">
        <h2>
          <span className="kicker">04</span> Count by count
        </h2>
        <p className="muted">Click a count to show it on the floor. Tables follow the role filter above{roleMode !== 'combined' ? ` (showing ${roleMode} only)` : ''}.</p>
        {tableRoles.map((r) => (
          <CountTable key={r} pattern={pattern} role={r} activeBeat={beat} onSelect={select} />
        ))}
      </section>

      <section id="body" className="panel">
        <h2>
          <span className="kicker">04b</span> Body &amp; hands, count by count
        </h2>
        {track ? (
          <>
            <p className="muted">Whole-body instructions for each role. Click a count to show that moment in every view above (footprints, figures, 3D, split). Tables follow the role filter.</p>
            {tableRoles.map((r) => (
              <BodyCountTable key={r} pattern={pattern} track={track} role={r} activeBeat={beat} onSelect={select} />
            ))}
            <h3>Hand connection timeline</h3>
            <HandTimeline pattern={pattern} track={track} onSelect={select} />
            <div className="head-actions">
              <Link className="btn" to={`/patterns/${pattern.id}/hands`}>
                Hand connection explorer
              </Link>
              <Link className="btn ghost" to={`/patterns/${pattern.id}/body-sheet`}>
                Full-body contact sheet
              </Link>
            </div>
            <BodyStatus pattern={pattern} track={track} />
          </>
        ) : (
          <p className="muted">
            Full-body choreography has not been authored for this pattern yet. The footwork above is complete; figure views stay switched off rather than show unverified upper-body movement. See the <Link to="/beyond">Beyond the Footprints</Link> lessons for the patterns that have it.
          </p>
        )}
      </section>

      <section id="connection" className="panel">
        <h2>
          <span className="kicker">05</span> Connection &amp; partnership
        </h2>
        <ul className="prose list">
          {pattern.partnership.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
        <ol className="conn-timeline" aria-label="Connection timeline">
          {pattern.connection.map((c, i) => (
            <li key={i} className={`conn-${c.kind}`} style={{ flexGrow: c.until - c.beat }}>
              <span className="mono">
                {c.beat}–{c.until}
              </span>
              <b>{c.kind}</b>
              <small>{c.note}</small>
            </li>
          ))}
        </ol>
      </section>

      <section id="mistakes" className="panel">
        <h2>
          <span className="kicker">06</span> Common mistakes
        </h2>
        {pattern.mistakes.length === 0 ? (
          <p className="muted">No source-backed mistakes recorded for this pattern yet.</p>
        ) : (
          <div className="mistakes">
            {pattern.mistakes.map((m, i) => (
              <div key={i} className="mistake">
                <div className="wrong">
                  <span className="kicker">Instead of</span>
                  <p>{m.wrong}</p>
                </div>
                <div className="right">
                  <span className="kicker">Try</span>
                  <p>{m.right}</p>
                </div>
                <p className="mono small">
                  {m.role === 'both' ? 'Both roles' : roleName(m.role)} · source: {m.sourceIds.join(', ')}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="drills" className="panel">
        <h2>
          <span className="kicker">07</span> Practice drills
        </h2>
        <div className="drills">
          {pattern.drills.map((d, i) => (
            <div key={i} className="drill">
              <span className="kicker">{d.kind.replace('-', ' ')}</span>
              <h3>{d.title}</h3>
              <ol>
                {d.steps.map((s, j) => (
                  <li key={j}>{s}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section id="print" className="panel">
        <h2>
          <span className="kicker">08</span> Printable sheets
        </h2>
        <p>Each sheet is drawn from the same data as the animation.</p>
        <div className="head-actions">
          <Link className="btn" to={`/patterns/${pattern.id}/print?role=leader`}>
            Leader sheet
          </Link>
          <Link className="btn" to={`/patterns/${pattern.id}/print?role=follower`}>
            Follower sheet
          </Link>
          <Link className="btn" to={`/patterns/${pattern.id}/print?role=combined`}>
            Combined sheet
          </Link>
          <Link className="btn ghost" to={`/patterns/${pattern.id}/contact`}>
            Contact sheet (every count)
          </Link>
        </div>
      </section>

      <section id="sources" className="panel">
        <h2>
          <span className="kicker">09</span> Sources, convention &amp; status
        </h2>
        <p>
          <StatusBadge status={pattern.status} /> {pattern.status !== 'Instructor-reviewed' && 'Not yet reviewed by a human instructor.'}
        </p>
        <h3>Convention used</h3>
        <p>{pattern.convention}</p>
        {pattern.notes.length > 0 && (
          <ul className="list">
            {pattern.notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        )}
        <h3>Known uncertainties</h3>
        <ul className="list">
          {pattern.uncertainties.map((u, i) => (
            <li key={i}>{u}</li>
          ))}
        </ul>
        {pattern.variations.length > 0 && (
          <>
            <h3>Variations</h3>
            <ul className="list">
              {pattern.variations.map((v, i) => (
                <li key={i}>
                  <b>{v.name}.</b> {v.description}
                </li>
              ))}
            </ul>
          </>
        )}
        <h3>Sources</h3>
        <ul className="sources">
          {pattern.sources.map((s) => (
            <li key={s.id}>
              <span className="mono">{s.id}</span>{' '}
              <a href={s.url} target="_blank" rel="noreferrer noopener">
                {s.title}
              </a>
              {s.note ? <small> — {s.note}</small> : null}
            </li>
          ))}
        </ul>
        <p className="muted small">
          Data checks: {errors.length === 0 ? 'all automated choreography checks pass' : `${errors.length} data problem(s)`}. Automated checks catch data mistakes (teleporting feet, missing counts, impossible weight changes); they do not prove the dance instruction is correct.
        </p>
      </section>

      <nav className="pager" aria-label="Other patterns">
        {prevP ? <Link to={`/patterns/${prevP.id}`}>← {prevP.number} {prevP.name}</Link> : <span />}
        {nextP ? <Link to={`/patterns/${nextP.id}`}>{nextP.number} {nextP.name} →</Link> : <span />}
      </nav>
    </article>
  );
}
