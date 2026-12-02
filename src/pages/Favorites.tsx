import { Link } from 'react-router-dom';
import { LESSONS } from '../data/lessons';
import { byId, PATTERNS } from '../data/patterns';
import { usePrefs } from '../lib/prefs';
import { PatternCard } from './Library';

function fmtSecs(s: number) {
  if (s < 60) return `${s}s`;
  const m = Math.round(s / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
}

export function Favorites() {
  const { favorites, progress } = usePrefs();
  const favs = PATTERNS.filter((p) => favorites.includes(p.id));
  const history = Object.entries(progress.practiced)
    .map(([id, r]) => ({ id, p: byId(id), ...r }))
    .filter((r) => r.p)
    .sort((a, b) => b.last.localeCompare(a.last));
  const total = history.reduce((n, r) => n + r.seconds, 0);
  return (
    <section className="page">
      <p className="kicker">Saved on this device</p>
      <h1>Favorites &amp; progress</h1>
      <p className="lede">Nothing here leaves your browser. Clear it any time from Display settings.</p>
      <section className="page-section" aria-labelledby="fav-h">
        <h2 id="fav-h">Favorite patterns</h2>
        {favs.length ? (
          <ul className="card-grid">
            {favs.map((p) => (
              <PatternCard key={p.id} p={p} />
            ))}
          </ul>
        ) : (
          <p className="muted">
            No favorites yet. Tap ☆ on any pattern in the <Link to="/patterns">library</Link>.
          </p>
        )}
      </section>
      <section className="page-section" aria-labelledby="prog-h">
        <h2 id="prog-h">Practice history</h2>
        {history.length ? (
          <>
            <p className="muted">Total practice: {fmtSecs(total)}</p>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Pattern</th>
                    <th scope="col">Reps</th>
                    <th scope="col">Time</th>
                    <th scope="col">Last practised</th>
                    <th scope="col"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((r) => (
                    <tr key={r.id}>
                      <th scope="row">
                        <Link to={`/patterns/${r.id}`}>{r.p!.name}</Link>
                      </th>
                      <td className="mono">{r.reps}</td>
                      <td className="mono">{fmtSecs(r.seconds)}</td>
                      <td>{new Date(r.last).toLocaleDateString()}</td>
                      <td>
                        <Link className="btn small" to={`/practice?p=${r.id}`}>
                          Practise
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="muted">
            No sessions yet. Start one in the <Link to="/practice">Practice Studio</Link>.
          </p>
        )}
      </section>
      <section className="page-section" aria-labelledby="les-h">
        <h2 id="les-h">Lessons</h2>
        <ul className="list">
          {LESSONS.map((l) => (
            <li key={l.slug}>
              <Link to={`/learn/${l.slug}`}>
                {l.number} {l.title}
              </Link>{' '}
              {progress.lessons.includes(l.slug) ? <span className="done">✓ complete</span> : <span className="muted">not yet</span>}
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
