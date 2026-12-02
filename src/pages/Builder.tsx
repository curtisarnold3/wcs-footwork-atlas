import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { handCompatible, mergeBodyTracks } from '../body/chain';
import { bodyTrackFor } from '../body/tracks';
import { Player } from '../components/player/Player';
import { byId, CORE, LEVEL3, PATTERNS } from '../data/patterns';
import { buildChain, mergeChain, randomSequence } from '../engine/chain';
import type { PatternDefinition } from '../engine/types';
import { load, save } from '../lib/storage';

/** Continuous combinations (Level 3) are presented as Builder presets. */
export const PRESETS: { name: string; ids: string[]; note: string }[] = [
  { name: 'Push · pass · push', ids: ['sugar-push', 'left-side-pass', 'sugar-push'], note: 'The most common beginner combination.' },
  { name: 'Pass there and back', ids: ['left-side-pass', 'left-side-pass'], note: 'Two passes return both dancers to their ends.' },
  { name: 'Turn and pass', ids: ['underarm-turn', 'left-side-pass'], note: 'Underarm turn to the other end, left side pass back.' },
  { name: 'Tuck then turn', ids: ['sugar-tuck', 'underarm-turn', 'left-side-pass'], note: 'Westie Wiki notes the hand often ends reversed after a tuck; an underarm turn commonly follows.' },
  { name: '6 → 8 → 6', ids: ['sugar-push', 'basic-whip', 'sugar-push'], note: 'Feel the two extra walking steps of the whip.' },
  { name: 'Closed start', ids: ['throwout-from-closed', 'sugar-push', 'left-side-pass'], note: 'Throwout from closed position into open patterns. (Draft)' },
];

const POOL = [...CORE, ...LEVEL3].filter((p) => p.start.relation === 'open-facing');

function chainHasTrack(chain: ReturnType<typeof buildChain>, name: string): boolean {
  const l = chain.links.find((x) => x.source.name === name);
  return !!l && !!bodyTrackFor(l.source.id);
}

export function Builder() {
  const [params, setParams] = useSearchParams();
  const [ids, setIdsState] = useState<string[]>(() => {
    const q = params.get('seq');
    const fromUrl = q ? q.split(',').filter((x) => byId(x)) : [];
    return fromUrl.length ? fromUrl : load<string[]>('builder', ['sugar-push', 'left-side-pass', 'sugar-push']);
  });
  const [seed, setSeed] = useState(1);
  const [length, setLength] = useState(4);
  const setIds = (n: string[]) => {
    setIdsState(n);
    save('builder', n);
    const p = new URLSearchParams(params);
    if (n.length) p.set('seq', n.join(','));
    else p.delete('seq');
    setParams(p, { replace: true });
  };

  const seq = useMemo(() => ids.map((id) => byId(id)).filter((p): p is PatternDefinition => !!p), [ids]);
  const chain = useMemo(() => buildChain(seq), [seq]);
  const merged = useMemo(() => mergeChain(chain, 'builder'), [chain]);
  const mergedTrack = useMemo(() => (merged ? mergeBodyTracks(chain, merged) : null), [chain, merged]);
  const handJoins = useMemo(() => chain.links.map((l, i) => (i > 0 ? handCompatible(chain.links[i - 1].source, l.source) : null)), [chain]);
  const missingBody = chain.links.filter((l, i, a) => !mergedTrack && a.findIndex((x) => x.source.id === l.source.id) === i).map((l) => l.source.name);

  const move = (i: number, d: number) => {
    const n = [...ids];
    const j = i + d;
    if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j], n[i]];
    setIds(n);
  };
  const randomize = () => {
    const s = seed + 1;
    setSeed(s);
    setIds(randomSequence(POOL, length, s * 7919).map((p) => p.id));
  };

  return (
    <section className="page builder">
      <p className="kicker">Pattern Builder</p>
      <h1>Build a sequence</h1>
      <p className="lede">
        Chain patterns on one continuous beat. Each pattern is turned and moved (never mirrored) so it starts where the previous one ended. Transitions that don’t join cleanly are flagged, not hidden.
      </p>

      <div className="builder-grid">
        <div className="panel">
          <h2 className="h3">Sequence · {chain.totalBeats} beats</h2>
          {seq.length === 0 && <p className="muted">Add a pattern to start.</p>}
          <ol className="seq-list">
            {chain.links.map((l, i) => (
              <li key={`${l.source.id}-${i}`}>
                {l.compat && (
                  <div className={`seq-join ${l.compat.ok ? 'ok' : 'bad'}`} role={l.compat.ok ? undefined : 'alert'}>
                    {l.compat.ok ? (
                      <span>✓ joins cleanly{l.compat.notes.length ? ` — ${l.compat.notes.join('; ')}` : ''}</span>
                    ) : (
                      <span>
                        ⚠ Incompatible transition: {l.compat.problems.join('; ')}
                      </span>
                    )}
                  </div>
                )}
                {handJoins[i] && (handJoins[i]!.problems.length > 0 || handJoins[i]!.notes.length > 0) && (
                  <div className={`seq-join hand-join ${handJoins[i]!.ok ? 'ok' : 'bad'}`} role={handJoins[i]!.ok ? undefined : 'alert'}>
                    {handJoins[i]!.ok ? <span>✋ {handJoins[i]!.notes.join('; ')}</span> : <span>✋ Hand configuration doesn’t match: {handJoins[i]!.problems.join('; ')}</span>}
                  </div>
                )}
                <div className="seq-item">
                  <span className="mono muted">{String(i + 1).padStart(2, '0')}</span>
                  <Link to={`/patterns/${l.source.id}`}>{l.source.name}</Link>
                  <span className="muted small">
                    {l.source.totalBeats}-count{l.source.status === 'Draft' ? ' · Draft' : ''}
                  </span>
                  <span className="seq-actions">
                    <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${l.source.name} earlier`}>
                      ↑
                    </button>
                    <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === ids.length - 1} aria-label={`Move ${l.source.name} later`}>
                      ↓
                    </button>
                    <button className="icon-btn" onClick={() => setIds(ids.filter((_, k) => k !== i))} aria-label={`Remove ${l.source.name}`}>
                      ✕
                    </button>
                  </span>
                </div>
              </li>
            ))}
          </ol>
          <label className="field">
            <span>Add pattern</span>
            <select className="select" value="" onChange={(e) => e.target.value && setIds([...ids, e.target.value])}>
              <option value="">Choose…</option>
              {PATTERNS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.number} {p.name}
                </option>
              ))}
            </select>
          </label>
          <div className="row-actions">
            <button className="btn" onClick={() => setIds([])} disabled={!ids.length}>
              Clear
            </button>
            <Link className="btn" to={`/practice?p=${ids[0] ?? 'sugar-push'}`}>
              Practise first pattern
            </Link>
          </div>
          <p className={`small ${chain.ok ? 'muted' : 'warn'}`}>{chain.ok ? 'Every transition is compatible.' : 'This sequence has incompatible transitions. They play as visible jumps.'}</p>
        </div>

        <div className="panel">
          <h2 className="h3">Randomize</h2>
          <p className="muted small">Builds a sequence where every transition passes the compatibility check (open-position Level 2–3 patterns).</p>
          <label className="field">
            <span>Length: {length}</span>
            <input type="range" min={2} max={8} value={length} onChange={(e) => setLength(Number(e.target.value))} />
          </label>
          <button className="btn primary" onClick={randomize}>
            Random compatible sequence
          </button>
          <h2 className="h3">Presets</h2>
          <ul className="preset-list">
            {PRESETS.map((p) => (
              <li key={p.name}>
                <button className="btn ghost" onClick={() => setIds(p.ids)}>
                  {p.name}
                </button>
                <span className="muted small">{p.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {merged && (
        <section className="page-section" aria-label="Sequence playback">
          <h2>Playback</h2>
          {!mergedTrack && missingBody.length > 0 && (
            <p className="muted small">Figure views are off for this sequence: full-body choreography isn’t authored yet for some patterns in it ({missingBody.filter((n) => !chainHasTrack(chain, n)).join(', ')}).</p>
          )}
          <Player pattern={merged} id="builder-player" bodyTrack={mergedTrack} />
        </section>
      )}
      <p className="muted small">
        Compatibility checks free feet, partner relation, spacing and (where full-body choreography exists) which hands are joined. They do not prove a transition is how an instructor would lead it.
      </p>
    </section>
  );
}
