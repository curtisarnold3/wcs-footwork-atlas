import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bodyTrackFor } from '../body/tracks';
import { VIEW_LABEL } from '../components/body/BodyViews';
import { Player } from '../components/player/Player';
import { BEYOND, beyondBySlug } from '../data/beyond';
import { byId } from '../data/patterns';
import { SOURCES } from '../data/sources';
import { NotFound } from './NotFound';

export function BeyondIndex() {
  return (
    <article className="page beyond">
      <p className="kicker">Learning section</p>
      <h1>Beyond the Footprints</h1>
      <p className="lede">
        The same patterns, now with the whole body: posture, shoulders, arms, hands and the connection between partners. Every figure is drawn from the footwork you already know, on the same clock, so the feet never disagree with the body.
      </p>
      <p className="small muted">
        Upper-body detail is less settled in published sources than footwork. Each module says what is documented, what is a representative drawing, and what sources disagree on. Nothing here has been reviewed by a human instructor yet.
      </p>
      <ol className="lesson-list beyond-list">
        {BEYOND.map((m) => (
          <li key={m.slug}>
            <Link to={`/beyond/${m.slug}`} className="lesson-link">
              <span className="mono">{m.number}</span> <b>{m.title}</b>
              <br />
              <small className="muted">{m.summary}</small>
            </Link>
          </li>
        ))}
      </ol>
      <h2 className="h3">Full-body patterns</h2>
      <ul className="list">
        {['starter-step', 'sugar-push', 'left-side-pass', 'underarm-turn', 'right-side-pass', 'sugar-tuck', 'basic-whip'].map((id) => {
          const p = byId(id);
          return p ? (
            <li key={id}>
              <Link to={`/patterns/${id}#body`}>{p.name}</Link> · <Link to={`/patterns/${id}/hands`}>hands</Link> · <Link to={`/patterns/${id}/body-sheet`}>contact sheet</Link>
            </li>
          ) : null;
        })}
      </ul>
      <p className="small muted">Other patterns in the library keep their footwork views; their figure views are switched off and marked “not authored yet”.</p>
    </article>
  );
}

export function BeyondModulePage() {
  const { slug = '' } = useParams();
  const m = beyondBySlug(slug);
  const [seek, setSeek] = useState<{ beat: number; n: number } | null>(null);
  useEffect(() => {
    if (m) setSeek({ beat: m.beat, n: 0 });
  }, [m]);
  if (!m) return <NotFound />;
  const p = byId(m.patternId);
  const track = bodyTrackFor(m.patternId);
  const i = BEYOND.indexOf(m);
  const prev = BEYOND[i - 1];
  const next = BEYOND[i + 1];
  const seekTo = (b: number) => setSeek((s) => ({ beat: b, n: (s?.n ?? 0) + 1 }));
  return (
    <article className="page lesson beyond-module">
      <nav className="crumbs small" aria-label="Breadcrumb">
        <Link to="/beyond">Beyond the Footprints</Link> / Module {m.number}
      </nav>
      <p className="kicker">Module {m.number}</p>
      <h1>{m.title}</h1>
      <p className="lede">{m.summary}</p>
      <div className="prose">
        {m.body.map((b, k) => (
          <p key={k}>{b}</p>
        ))}
        <h2 className="h3">Key points</h2>
        <ul className="list">
          {m.points.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
      {p && track && (
        <section className="page-section" aria-label={`Demonstration: ${p.name}`}>
          <h2>
            Watch: {p.name} <span className="muted small">({VIEW_LABEL[m.view]} view to start)</span>
          </h2>
          <Player pattern={p} bodyTrack={track} initialView={m.view} seekRequest={seek} id={`beyond-${m.slug}`} />
          <h3 className="h3">Look for</h3>
          <ul className="list look-for">
            {m.look.map(([b, what]) => (
              <li key={b}>
                <button className="count-btn" onClick={() => seekTo(b)} aria-label={`Show beat ${b}`}>
                  {b}
                </button>{' '}
                {what}
              </li>
            ))}
          </ul>
          <p className="small">
            <Link to={`/patterns/${p.id}#body`}>Count-by-count body breakdown →</Link> · <Link to={`/patterns/${p.id}/hands`}>Hand explorer →</Link>
          </p>
        </section>
      )}
      <section className="page-section">
        <h2 className="h3">Try it</h2>
        <ul className="list">
          {m.tryIt.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        {m.uncertain && (
          <>
            <h2 className="h3">What sources don’t settle</h2>
            <ul className="list">
              {m.uncertain.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </>
        )}
        <h2 className="h3">Sources</h2>
        <ul className="list small">
          {m.sources.map((k) => (
            <li key={k}>
              <a href={SOURCES[k].url} target="_blank" rel="noreferrer">
                {SOURCES[k].title}
              </a>
            </li>
          ))}
        </ul>
      </section>
      <nav className="pager" aria-label="Module navigation">
        {prev && <Link className="btn ghost" to={`/beyond/${prev.slug}`}>← {prev.number} {prev.title}</Link>}
        {next && <Link className="btn ghost" to={`/beyond/${next.slug}`}>{next.number} {next.title} →</Link>}
      </nav>
    </article>
  );
}
