import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MiniPreview } from '../components/MiniPreview';
import { StatusBadge } from '../components/StatusBadge';
import { PATTERNS } from '../data/patterns';
import type { PatternDefinition } from '../engine/types';
import { usePrefs } from '../lib/prefs';

const FILTERS: { id: string; label: string; test: (p: PatternDefinition) => boolean }[] = [
  { id: 'all', label: 'All', test: () => true },
  { id: '6', label: '6-count', test: (p) => p.totalBeats === 6 },
  { id: '8', label: '8-count', test: (p) => p.totalBeats === 8 },
  { id: 'foundation', label: 'Foundations', test: (p) => p.family === 'foundation' },
  { id: 'passing', label: 'Passing', test: (p) => p.family === 'passing' },
  { id: 'push', label: 'Push', test: (p) => p.family === 'push' },
  { id: 'whip', label: 'Whip', test: (p) => p.family === 'whip' },
  { id: 'turns', label: 'Turns', test: (p) => p.tags.includes('turn') || p.family === 'turn' },
];

export function PatternCard({ p }: { p: PatternDefinition }) {
  const { favorites, toggleFavorite } = usePrefs();
  const fav = favorites.includes(p.id);
  return (
    <li className="card pattern-card">
      <Link to={`/patterns/${p.id}`} className="card-link">
        <div className="card-preview">
          <MiniPreview pattern={p} />
        </div>
        <p className="kicker">
          {p.number} · L{p.level} · {p.totalBeats}-count
        </p>
        <h3>{p.name}</h3>
        <p className="card-sub">{p.summary}</p>
      </Link>
      <div className="card-foot">
        <span aria-label={`Difficulty ${p.difficulty} of 5`} className="diff">
          {'●'.repeat(p.difficulty)}
          {'○'.repeat(5 - p.difficulty)}
        </span>
        <StatusBadge status={p.status} />
        <button className={`icon-btn fav ${fav ? 'on' : ''}`} aria-pressed={fav} aria-label={fav ? `Remove ${p.name} from favorites` : `Add ${p.name} to favorites`} onClick={() => toggleFavorite(p.id)}>
          {fav ? '★' : '☆'}
        </button>
      </div>
    </li>
  );
}

export function Library() {
  const [params, setParams] = useSearchParams();
  const f = params.get('f') ?? 'all';
  const d = Number(params.get('d') ?? 0);
  const q = params.get('q') ?? '';
  const list = useMemo(() => {
    const filt = FILTERS.find((x) => x.id === f) ?? FILTERS[0];
    const qq = q.trim().toLowerCase();
    return PATTERNS.filter((p) => filt.test(p) && (!d || p.difficulty === d) && (!qq || [p.name, ...p.alternateNames].some((n) => n.toLowerCase().includes(qq))));
  }, [f, d, q]);
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(params);
    if (!v || v === 'all' || v === '0') n.delete(k);
    else n.set(k, v);
    setParams(n, { replace: true });
  };
  return (
    <section className="page">
      <p className="kicker">Pattern Library</p>
      <h1>
        Every pattern, <em className="accent-serif">from above</em>
      </h1>
      <div className="filters" role="group" aria-label="Filter patterns">
        <div className="seg wrap">
          {FILTERS.map((x) => (
            <button key={x.id} className={`seg-btn ${f === x.id ? 'on' : ''}`} aria-pressed={f === x.id} onClick={() => set('f', x.id)}>
              {x.label}
            </button>
          ))}
        </div>
        <label className="select">
          <span className="kicker">Difficulty</span>
          <select value={d} onChange={(e) => set('d', e.target.value)} aria-label="Difficulty">
            <option value={0}>Any</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="search">
          <span className="sr-only">Search patterns</span>
          <input type="search" placeholder="Search names…" value={q} onChange={(e) => set('q', e.target.value)} />
        </label>
      </div>
      <p className="muted" aria-live="polite">
        {list.length} pattern{list.length === 1 ? '' : 's'}
      </p>
      <ul className="card-grid">
        {list.map((p) => (
          <PatternCard key={p.id} p={p} />
        ))}
      </ul>
    </section>
  );
}
