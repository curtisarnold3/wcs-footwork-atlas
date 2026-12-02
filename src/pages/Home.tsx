import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DEFAULT_FLOOR, Floor } from '../components/floor/Floor';
import { PatternCard } from './Library';
import { PATTERNS, byId } from '../data/patterns';
import { LESSONS } from '../data/lessons';
import { usePrefs } from '../lib/prefs';

function HeroFloor() {
  const { reducedMotion } = usePrefs();
  const p = byId('sugar-push')!;
  const [beat, setBeat] = useState(reducedMotion ? 3 : 0);
  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (t: number) => {
      const b = (((t - t0) / 1000) * (84 / 60)) % (p.totalBeats + 1);
      setBeat(Math.min(b, p.totalBeats));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, p.totalBeats]);
  return <Floor pattern={p} beat={beat} options={{ ...DEFAULT_FLOOR, upcoming: false, footLabels: false }} aspect={1.9} className="hero-floor" label="Animated overhead view of a Sugar Push: the follower (amber) walks toward the leader (blue) and is sent back." />;
}

export function Home() {
  const { progress } = usePrefs();
  const core = PATTERNS.filter((p) => p.level === 2);
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-copy">
          <p className="kicker">West Coast Swing · seen from directly above</p>
          <h1>
            Learn where your feet go — <em className="accent-serif">and why.</em>
          </h1>
          <p className="lede">
            SLOT is an interactive footwork atlas. Every count of every foundational pattern is drawn as real left and right footprints on the slot, for the leader in blue and the follower in amber — never mirrored, never guessed.
          </p>
          <div className="head-actions">
            <Link className="btn primary" to="/learn">
              Start with the floor
            </Link>
            <Link className="btn ghost" to="/patterns/sugar-push">
              Jump to the Sugar Push
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <HeroFloor />
        </div>
      </section>

      <section className="home-band">
        <div className="steps3">
          <div>
            <p className="kicker">01 · Floor</p>
            <h3>The slot, your feet, your weight</h3>
            <p>Four short lessons on reading an overhead footprint, weight transfer and musical timing.</p>
          </div>
          <div>
            <p className="kicker">02 · Fundamentals</p>
            <h3>Walks, triples, anchors</h3>
            <p>The building blocks that make up every 6- and 8-count pattern.</p>
          </div>
          <div>
            <p className="kicker">03 · Patterns</p>
            <h3>The five core patterns</h3>
            <p>Sugar Push, Left Side Pass, Underarm Turn, Sugar Tuck, Whip — count by count, for each role.</p>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="section-head">
          <h2>The fundamentals</h2>
          <Link to="/learn">All lessons →</Link>
        </div>
        <ol className="lesson-list">
          {LESSONS.map((l) => (
            <li key={l.slug}>
              <Link to={`/learn/${l.slug}`}>
                <span className="mono">{l.number}</span> {l.title}
                {progress.lessons.includes(l.slug) && <span className="done" aria-label="completed"> ✓</span>}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="page-section">
        <div className="section-head">
          <h2>Core patterns</h2>
          <Link to="/patterns">Pattern Library →</Link>
        </div>
        <ul className="card-grid">
          {core.map((p) => (
            <PatternCard key={p.id} p={p} />
          ))}
        </ul>
      </section>

      <section className="page-section honesty">
        <h2>How much to trust this</h2>
        <p>
          Every pattern was encoded from at least two published sources, with one convention chosen and documented where they disagree. Automated checks make sure no foot teleports, every count is present and weight changes are possible. None of that proves the teaching is right: no
          pattern has been reviewed by a human instructor yet, and the status badge on each pattern says so.
        </p>
        <Link to="/about">Sources and method →</Link>
      </section>
    </div>
  );
}
