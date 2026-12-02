import { Link, useParams, useSearchParams } from 'react-router-dom';
import { cueAt, describeHands } from '../body/derive';
import { bodyAt } from '../body/solve';
import { bodyTrackFor } from '../body/tracks';
import { DEFAULT_BODY, FigureStage, type FigureView } from '../components/body/FigureStage';
import { byId } from '../data/patterns';
import { stopsOf } from '../engine/sampler';
import { NotFound } from './NotFound';

const SHEET_VIEWS: { id: FigureView; label: string }[] = [
  { id: '3d', label: '3D three-quarter' },
  { id: 'overhead', label: 'Overhead' },
  { id: 'side', label: 'Side' },
  { id: 'front', label: 'Front' },
];

/**
 * Full-body contact sheet: the start position, every weight transfer, and the
 * extra in-between moments (hand rising, under the arch, swivel) on one
 * printable page. Every panel is drawn from the same data as the animation.
 */
export function BodyContactSheet() {
  const { id = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const p = byId(id);
  const track = p ? bodyTrackFor(p.id) : undefined;
  if (!p) return <NotFound />;
  if (!track)
    return (
      <article className="contact-sheet">
        <Link to={`/patterns/${p.id}`}>← {p.name}</Link>
        <p>Full-body choreography has not been authored for {p.name} yet.</p>
      </article>
    );
  const view = (params.get('view') ?? '3d') as FigureView;
  const moments = [...stopsOf(p), ...(track.keyMoments ?? []).map((k) => ({ label: k.label, beat: k.beat }))].sort((a, b) => a.beat - b.beat);
  const opt = { ...DEFAULT_BODY, footprints: view !== 'side' && view !== 'front', partnerState: true, trailConnected: view === 'overhead', handLabels: true };
  return (
    <article className="contact-sheet body-sheet" data-pattern={p.id}>
      <header className="no-print-pad">
        <Link className="no-print" to={`/patterns/${p.id}#body`}>
          ← {p.name}
        </Link>
        <h1>
          {p.name} — full-body contact sheet <span className="mono small">{SHEET_VIEWS.find((v) => v.id === view)?.label}</span>
        </h1>
        <p className="small muted">
          {moments.length} panels: the start position, every weight transfer and the in-between moments that matter for hands and turns. Heights and angles are representative drawings (body {track.status.body.toLowerCase()}, hands {track.status.hands.toLowerCase()}); not instructor-reviewed.
        </p>
        <div className="no-print head-actions">
          {SHEET_VIEWS.map((v) => (
            <button key={v.id} className={`btn ${view === v.id ? 'on' : 'ghost'}`} onClick={() => setParams({ view: v.id })} aria-pressed={view === v.id}>
              {v.label}
            </button>
          ))}
          <button className="btn" onClick={() => window.print()}>
            Print / save PDF
          </button>
        </div>
      </header>
      <div className="contact-grid">
        {moments.map((m, i) => {
          const lc = cueAt(track, 'leader', m.beat);
          const fc = cueAt(track, 'follower', m.beat);
          const f = bodyAt(p, track, m.beat);
          return (
            <figure key={i} className="contact-cell body-cell" data-beat={m.beat}>
              <div className="body-cell-stage">
                <FigureStage pattern={p} track={track} beat={m.beat} view={view} options={opt} static compact aspect={1.4} preset="three-quarter-front" label={`${p.name}, ${m.label}. ${describeHands(f)}`} />
              </div>
              <figcaption>
                <b className="mono">{m.label === 'Start' ? 'Start' : m.label}</b> <small className="muted">beat {m.beat}</small>
                {!p.soloRoles?.includes('follower') && lc && <span className="t-leader"> L: {lc.essential}</span>}
                {!p.soloRoles?.includes('leader') && fc && fc !== lc && <span className="t-follower"> F: {fc.essential}</span>}
                <small className="body-cell-hands">{describeHands(f)}</small>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </article>
  );
}
