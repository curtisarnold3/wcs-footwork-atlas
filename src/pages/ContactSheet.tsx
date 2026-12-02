import { Link, useParams, useSearchParams } from 'react-router-dom';
import { DEFAULT_FLOOR, Floor, type RoleMode } from '../components/floor/Floor';
import { byId } from '../data/patterns';
import { eventAtBeat, stopsOf } from '../engine/sampler';
import type { Orientation } from '../engine/view';
import { NotFound } from './NotFound';

/** Every discrete state of a pattern on one page — used for visual QA and study. */
export function ContactSheet() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const p = byId(id);
  if (!p) return <NotFound />;
  const role = (params.get('role') ?? 'combined') as RoleMode;
  const orientation = (params.get('o') ?? 'audience') as Orientation;
  const stops = stopsOf(p);
  return (
    <article className="contact-sheet" data-pattern={p.id}>
      <header className="no-print-pad">
        <Link className="no-print" to={`/patterns/${p.id}`}>
          ← {p.name}
        </Link>
        <h1>
          {p.name} — contact sheet <span className="mono small">{role} · {orientation}</span>
        </h1>
      </header>
      <div className="contact-grid">
        {stops.map((s, i) => {
          const le = eventAtBeat(p, 'leader', s.beat);
          const fe = eventAtBeat(p, 'follower', s.beat);
          return (
            <figure key={i} className="contact-cell" data-beat={s.beat}>
              <Floor pattern={p} beat={s.beat} options={{ ...DEFAULT_FLOOR, roleMode: role, orientation, upcoming: false }} aspect={1.6} label={`${p.name} ${s.label}`} />
              <figcaption>
                <b className="mono">{s.label}</b>
                {le && !p.soloRoles?.includes('follower') ? <span className="t-leader"> L: {le.instruction}</span> : null}
                {fe && !p.soloRoles?.includes('leader') ? <span className="t-follower"> F: {fe.instruction}</span> : null}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </article>
  );
}
