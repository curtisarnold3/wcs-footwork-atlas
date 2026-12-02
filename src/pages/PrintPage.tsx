import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CountTable } from '../components/CountTable';
import { DEFAULT_FLOOR, Floor, type RoleMode } from '../components/floor/Floor';
import { byId } from '../data/patterns';
import { stopsOf } from '../engine/sampler';
import type { Role } from '../engine/types';
import { endsText, netRotationText, roleName } from '../lib/describe';
import { NotFound } from './NotFound';

/** Printable sheet drawn from the same pattern data as the animation. */
export function PrintPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const p = byId(id);
  if (!p) return <NotFound />;
  const roleParam = (params.get('role') ?? 'combined') as RoleMode;
  const roles: Role[] = (p.soloRoles ?? ['leader', 'follower']).filter((r) => roleParam === 'combined' || r === roleParam);
  const stops = stopsOf(p).filter((s) => s.beat > 0);
  return (
    <article className="print-sheet">
      <div className="print-controls no-print">
        <Link to={`/patterns/${p.id}`}>← Back to {p.name}</Link>
        <div className="seg">
          {(['leader', 'follower', 'combined'] as RoleMode[]).map((r) => (
            <Link key={r} className={`seg-btn ${roleParam === r ? 'on' : ''}`} to={`?role=${r}`}>
              {r === 'combined' ? 'Combined' : roleName(r)}
            </Link>
          ))}
        </div>
        <button className="btn" onClick={() => window.print()}>
          Print
        </button>
      </div>
      <header className="print-head">
        <p className="kicker">SLOT · West Coast Swing footwork atlas · {roleParam === 'combined' ? 'Combined' : roleName(roleParam)} sheet</p>
        <h1>
          {p.number} {p.name}
        </h1>
        <p>
          <b className="mono">{p.rhythmLabel}</b> · {p.totalBeats} counts · {endsText(p)} · {roles.map((r) => `${roleName(r)}: ${netRotationText(p, r)}`).join(' · ')} · Status: {p.status}
        </p>
        <p className="small">{p.summary}</p>
      </header>
      <div className="print-overview">
        <Floor pattern={p} beat={p.totalBeats} options={{ ...DEFAULT_FLOOR, roleMode: roleParam, mode: 'trail', trail: true, upcoming: false, arrows: false, connection: false }} aspect={2.4} label={`Full numbered footprint trail for ${p.name}`} />
        <p className="small">Overhead view, leader’s start end on the left. Solid = weighted, outline = free. Leader: blue/hatched/square heel. Follower: amber/dotted/round heel. Numbers = order of steps.</p>
      </div>
      <div className="print-frames">
        {stops.map((s, i) => (
          <figure key={i} className="print-frame">
            <Floor pattern={p} beat={s.beat} options={{ ...DEFAULT_FLOOR, roleMode: roleParam, upcoming: false, connection: true, torso: true, footLabels: true }} compact={false} aspect={1.7} label={`${p.name} count ${s.label}`} />
            <figcaption className="mono">{s.label}</figcaption>
          </figure>
        ))}
      </div>
      {roles.map((r) => (
        <CountTable key={r} pattern={p} role={r} compact />
      ))}
      <footer className="small print-foot">
        Convention: {p.convention} Sources: {p.sources.map((s) => s.id).join(', ')}. Automated checks don’t prove the instruction is correct; confirm with a qualified instructor.
      </footer>
    </article>
  );
}
