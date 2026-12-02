import { Link, useParams } from 'react-router-dom';
import { DEFAULT_FLOOR, Floor } from '../components/floor/Floor';
import { Legend } from '../components/player/Legend';
import { Player } from '../components/player/Player';
import { LESSONS, lessonBySlug } from '../data/lessons';
import { byId } from '../data/patterns';
import { SOURCES } from '../data/sources';
import { usePrefs } from '../lib/prefs';
import { NotFound } from './NotFound';

function SlotDemo() {
  const p = byId('sugar-push')!;
  return (
    <figure className="lesson-figure">
      <Floor
        pattern={p}
        beat={0}
        options={{ ...DEFAULT_FLOOR, upcoming: false, connection: false, arrows: false }}
        aspect={2.4}
        fitPoints={[
          { x: -1.6, y: -0.62 },
          { x: 1.6, y: 0.62 },
        ]}
        label="Overhead view of the slot: a horizontal lane. The leader stands at the left end facing right; the follower at the right end facing left."
      />
      <figcaption className="muted small">The slot seen from above (the band between the dashed edges). Leader (blue, square heel) at the left end; follower (amber, round heel) at the right end.</figcaption>
    </figure>
  );
}

export function LessonPage() {
  const { slug = '' } = useParams();
  const lesson = lessonBySlug(slug);
  const { progress, toggleLesson } = usePrefs();
  if (!lesson) return <NotFound />;
  const i = LESSONS.indexOf(lesson);
  const prev = LESSONS[i - 1];
  const next = LESSONS[i + 1];
  const pattern = lesson.patternId ? byId(lesson.patternId) : undefined;
  const done = progress.lessons.includes(lesson.slug);
  return (
    <article className="page lesson">
      <nav className="crumbs small" aria-label="Breadcrumb">
        <Link to="/learn">Learn</Link> / Level {lesson.level}
      </nav>
      <p className="kicker">Lesson {lesson.number}</p>
      <h1>{lesson.title}</h1>
      <p className="lede">{lesson.summary}</p>
      <div className="lesson-grid">
        <div className="prose">
          {lesson.body.map((b, k) => (
            <p key={k}>{b}</p>
          ))}
          <h2 className="h3">Key points</h2>
          <ul className="list">
            {lesson.points.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <h2 className="h3">Try it</h2>
          <ul className="list">
            {lesson.tryIt.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>
      {lesson.demo === 'slot' && <SlotDemo />}
      {lesson.demo === 'feet' && (
        <div className="panel">
          <Legend />
        </div>
      )}
      {pattern && (
        <section className="page-section" aria-label={`Interactive drill: ${pattern.name}`}>
          <h2>
            Drill: {pattern.name} <span className="muted small">({pattern.rhythmLabel})</span>
          </h2>
          <p className="muted">{pattern.summary}</p>
          <Player pattern={pattern} id={`lesson-${lesson.slug}`} initial={pattern.soloRoles?.length === 1 ? { roleMode: pattern.soloRoles[0] } : undefined} />
          <p className="small">
            <Link to={`/patterns/${pattern.id}`}>Full count table and sources for this drill →</Link>
          </p>
        </section>
      )}
      <section className="page-section">
        <h2 className="h3">Sources</h2>
        <ul className="list small">
          {lesson.sources.map((k) => (
            <li key={k}>
              <a href={SOURCES[k].url} target="_blank" rel="noreferrer">
                {SOURCES[k].title}
              </a>
            </li>
          ))}
        </ul>
      </section>
      <div className="lesson-foot">
        <button className={`btn ${done ? 'on' : 'primary'}`} aria-pressed={done} onClick={() => toggleLesson(lesson.slug)}>
          {done ? '✓ Completed' : 'Mark complete'}
        </button>
        <nav className="pager" aria-label="Lesson navigation">
          {prev && <Link className="btn ghost" to={`/learn/${prev.slug}`}>← {prev.number} {prev.title}</Link>}
          {next ? (
            <Link className="btn ghost" to={`/learn/${next.slug}`}>{next.number} {next.title} →</Link>
          ) : (
            <Link className="btn ghost" to="/patterns/sugar-push">Next: Sugar Push →</Link>
          )}
        </nav>
      </div>
    </article>
  );
}
