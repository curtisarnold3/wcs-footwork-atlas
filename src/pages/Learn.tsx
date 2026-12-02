import { Link } from 'react-router-dom';
import { LESSONS } from '../data/lessons';
import { CORE, LEVEL3 } from '../data/patterns';
import { usePrefs } from '../lib/prefs';

export function Learn() {
  const { progress } = usePrefs();
  const done = LESSONS.filter((l) => progress.lessons.includes(l.slug)).length;
  const levels: { n: 0 | 1; title: string; blurb: string }[] = [
    { n: 0, title: 'Level 0 · How to read the floor', blurb: 'The conventions every diagram in the atlas uses.' },
    { n: 1, title: 'Level 1 · Footwork fundamentals', blurb: 'The building blocks inside every pattern, as interactive drills.' },
  ];
  return (
    <section className="page">
      <p className="kicker">Curriculum</p>
      <h1>Learn</h1>
      <p className="lede">
        Work through the lessons in order. Level 0 and 1 take about an hour; then move on to the core patterns.{' '}
        <span className="mono">{done}/{LESSONS.length}</span> lessons marked complete.
      </p>
      <div className="progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={LESSONS.length} aria-valuenow={done} aria-label="Lessons completed">
        <span style={{ width: `${(done / LESSONS.length) * 100}%` }} />
      </div>
      {levels.map((lv) => (
        <section className="page-section" key={lv.n} aria-labelledby={`lv${lv.n}`}>
          <h2 id={`lv${lv.n}`}>{lv.title}</h2>
          <p className="muted">{lv.blurb}</p>
          <ol className="lesson-cards">
            {LESSONS.filter((l) => l.level === lv.n).map((l) => (
              <li key={l.slug} className="card lesson-card">
                <Link to={`/learn/${l.slug}`} className="card-link">
                  <p className="kicker">
                    {l.number}
                    {progress.lessons.includes(l.slug) && <span className="done"> · ✓ complete</span>}
                  </p>
                  <h3>{l.title}</h3>
                  <p className="card-sub">{l.summary}</p>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <section className="page-section">
        <h2>Level 2 · Core patterns</h2>
        <ol className="lesson-cards">
          {CORE.map((p) => (
            <li key={p.id} className="card lesson-card">
              <Link to={`/patterns/${p.id}`} className="card-link">
                <p className="kicker">{p.number} · {p.totalBeats}-count</p>
                <h3>{p.name}</h3>
                <p className="card-sub">{p.summary}</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <section className="page-section">
        <h2>Level 3 · Variations <span className="muted small">(Draft — thinner sources)</span></h2>
        <ol className="lesson-cards">
          {LEVEL3.map((p) => (
            <li key={p.id} className="card lesson-card">
              <Link to={`/patterns/${p.id}`} className="card-link">
                <p className="kicker">{p.number} · {p.totalBeats}-count</p>
                <h3>{p.name}</h3>
                <p className="card-sub">{p.summary}</p>
              </Link>
            </li>
          ))}
        </ol>
        <p className="muted">Continuous combinations live in the <Link to="/builder">Pattern Builder</Link>, which has preset sequences.</p>
      </section>
    </section>
  );
}
