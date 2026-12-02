/**
 * Count-by-count full-body instructions for each role, the hand-connection
 * timeline and the per-layer verification block. Every row is derived from
 * the same footwork + body data the animation uses; selecting a row seeks
 * every visualization panel to that moment.
 */
import { Link } from 'react-router-dom';
import { cueAt, EVENT_WORD, handEvents, linkLabel } from '../../body/derive';
import { bodyAt, isHandPart } from '../../body/solve';
import type { BodyTrack, BodyVerification } from '../../body/types';
import { connectionAt, eventAtBeat, stopsOf } from '../../engine/sampler';
import type { PatternDefinition, Role } from '../../engine/types';
import { ALL_SOURCES } from '../../data/sources';
import { countRows, roleName } from '../../lib/describe';
import { StatusBadge } from '../StatusBadge';

function heightWord(z: number, H: number, followerH: number): string {
  if (z > followerH) return 'over the follower’s head';
  if (z > 0.88 * H) return 'raised (face height)';
  if (z > 0.76 * H) return 'shoulder height';
  if (z > 0.68 * H) return 'chest height';
  if (z > 0.62 * H) return 'between waist and chest';
  if (z > 0.55 * H) return 'about waist height';
  return 'low';
}

function shouldersWord(offset: number): string {
  if (Math.abs(offset) < 4) return 'Square over the feet';
  return `Turned about ${Math.round(Math.abs(offset) / 5) * 5}° to the ${offset > 0 ? 'left' : 'right'} of the feet`;
}

export interface BodyRow {
  beat: number;
  label: string;
  moving: string;
  supporting: string;
  travel: string;
  facing: string;
  shoulders: string;
  hands: string[];
  events: string[];
  state: string;
  next: string;
  essential: string;
  technique?: string;
  mistake?: string;
  advanced?: string;
}

export function bodyRows(p: PatternDefinition, track: BodyTrack, role: Role): BodyRow[] {
  const stops = stopsOf(p);
  const extra = (track.keyMoments ?? []).map((k) => ({ label: k.label, beat: k.beat }));
  const moments = [...stops, ...extra].sort((a, b) => a.beat - b.beat);
  const foot = countRows(p, role);
  const evs = handEvents(p, track);
  const out: BodyRow[] = [];
  moments.forEach((m, i) => {
    const f = bodyAt(p, track, m.beat);
    const later = bodyAt(p, track, Math.min(p.totalBeats, m.beat + 0.35));
    const sk = f[role];
    const ev = eventAtBeat(p, role, m.beat);
    const fr = ev ? foot.find((r) => r.e.id === ev.id) : undefined;
    const prevBeat = i > 0 ? moments[i - 1].beat : -1;
    const hands: string[] = [];
    for (const a of f.links) {
      const mine = role === 'leader' ? a.link.leader : a.link.follower;
      const other = role === 'leader' ? a.link.follower : a.link.leader;
      if (!isHandPart(mine) && !isHandPart(other)) continue;
      const nextA = later.links.find((x) => x.link.id === a.link.id);
      const dz = nextA ? nextA.point.z - a.point.z : 0;
      const trend = !a.connected ? (a.phase === 'approach' ? 'connecting' : 'releasing') : dz > 0.04 ? 'rising' : dz < -0.04 ? 'lowering' : 'holding';
      const where = a.link.type === 'closed' || a.link.type === 'hand-on-body' ? 'on the body' : heightWord(a.point.z, f.leader.P.H, f.follower.P.H);
      hands.push(`${linkLabel(a.link)} — ${where}, ${trend}`);
    }
    const events = evs.filter((e) => e.beat > prevBeat + 1e-6 && e.beat <= m.beat + 1e-6 && e.kind !== 'maintain').map((e) => `${EVENT_WORD[e.kind]}: ${e.hands}`);
    const cue = cueAt(track, role, m.beat);
    const nextCue = moments[i + 1] ? cueAt(track, role, moments[i + 1].beat) : undefined;
    const cs = connectionAt(p, m.beat);
    const travelD = Math.hypot(later[role].pelvis.x - sk.pelvis.x, later[role].pelvis.y - sk.pelvis.y);
    const offset = sk.yaw.shoulders - sk.yaw.body;
    out.push({
      beat: m.beat,
      label: m.label,
      moving: fr ? fr.moving : m.beat === 0 ? '—' : 'between counts',
      supporting: sk.support === 'both' ? 'Weight shared' : `${sk.support === 'L' ? 'Left' : 'Right'} foot`,
      travel: travelD < 0.04 ? 'In place' : fr ? fr.direction : 'Travelling',
      facing: fr ? fr.facing : `${Math.round(((sk.yaw.body % 360) + 360) % 360)}°`,
      shoulders: shouldersWord(offset),
      hands: hands.length ? hands : ['No hand connection'],
      events,
      state: cs && cs.hold !== 'none' ? cs.kind : '—',
      next: nextCue && nextCue !== cue ? (nextCue.say ?? nextCue.essential.split('.')[0]) : moments[i + 1] ? 'Continue' : 'Next pattern starts on 1',
      essential: cue?.essential ?? '',
      technique: cue?.technique,
      mistake: cue?.mistake,
      advanced: cue?.advanced,
    });
  });
  return out;
}

export function BodyCountTable({ pattern, track, role, activeBeat, onSelect }: { pattern: PatternDefinition; track: BodyTrack; role: Role; activeBeat?: number; onSelect?: (b: number) => void }) {
  const rows = bodyRows(pattern, track, role);
  return (
    <div className={`table-wrap table-${role}`}>
      <table className="count-table body-table">
        <caption>
          <span className={`role-dot role-${role}`} aria-hidden /> {roleName(role)} — whole body, {pattern.name}
        </caption>
        <thead>
          <tr>
            <th scope="col">Count</th>
            <th scope="col">Feet</th>
            <th scope="col">Body</th>
            <th scope="col">Hands</th>
            <th scope="col">Connection</th>
            <th scope="col">What to do</th>
            <th scope="col">Next</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const active = activeBeat !== undefined && Math.abs(activeBeat - r.beat) < 1e-6;
            return (
              <tr key={`${r.beat}-${r.label}`} className={active ? 'active' : ''} aria-current={active ? 'step' : undefined}>
                <th scope="row">
                  {onSelect ? (
                    <button className="count-btn" onClick={() => onSelect(r.beat)} aria-label={`Show ${roleName(role).toLowerCase()} ${r.label} in every view`}>
                      {r.label}
                    </button>
                  ) : (
                    <span className="count-btn">{r.label}</span>
                  )}
                </th>
                <td>
                  <b>{r.moving}</b>
                  <br />
                  <small>Supporting: {r.supporting}</small>
                </td>
                <td>
                  {r.travel}; {r.facing}
                  <br />
                  <small>Shoulders: {r.shoulders}</small>
                </td>
                <td>
                  {r.hands.map((h, i) => (
                    <div key={i}>{h}</div>
                  ))}
                  {r.events.map((e, i) => (
                    <div key={`e${i}`} className="hand-event">
                      ◆ {e}
                    </div>
                  ))}
                </td>
                <td>{r.state}</td>
                <td className="instr">
                  {r.essential}
                  {(r.technique || r.mistake || r.advanced) && (
                    <details>
                      <summary>More detail</summary>
                      {r.technique && (
                        <p>
                          <b>Technique.</b> {r.technique}
                        </p>
                      )}
                      {r.mistake && (
                        <p>
                          <b>Common mistake.</b> {r.mistake}
                        </p>
                      )}
                      {r.advanced && (
                        <p>
                          <b>Advanced.</b> {r.advanced}
                        </p>
                      )}
                    </details>
                  )}
                </td>
                <td>{r.next}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function HandTimeline({ pattern, track, onSelect }: { pattern: PatternDefinition; track: BodyTrack; onSelect?: (b: number) => void }) {
  const evs = handEvents(pattern, track);
  return (
    <ol className="hand-timeline" aria-label="Hand connection events">
      {evs.map((e, i) => (
        <li key={i} className={`hev hev-${e.kind}`}>
          <button className="count-btn" onClick={() => onSelect?.(e.beat)} aria-label={`Show beat ${e.beat}`}>
            {e.beat}
          </button>
          <span>
            <b>{EVENT_WORD[e.kind]}</b> — {e.hands}. <small>{e.note}</small>
          </span>
        </li>
      ))}
    </ol>
  );
}

const STATUS_HELP: Record<BodyVerification, string> = {
  Documented: 'sources state it directly',
  Representative: 'drawn to agree with sources; exact angles and heights are ours',
  Unresolved: 'sources disagree or are silent; one option shown',
};

export function BodyStatus({ pattern, track }: { pattern: PatternDefinition; track: BodyTrack }) {
  const src = ALL_SOURCES.filter((s) => track.sourceIds.includes(s.id));
  const layers: [string, BodyVerification][] = [
    ['Body movement', track.status.body],
    ['Hand placement', track.status.hands],
    ['Partner connection', track.status.connection],
  ];
  return (
    <div className="body-status">
      <h3>Full-body choreography status</h3>
      <ul className="list">
        <li>
          Footwork: <StatusBadge status={pattern.status} />
        </li>
        {layers.map(([k, v]) => (
          <li key={k}>
            {k}: <span className={`status-chip st-${v}`}>{v}</span> <small className="muted">{STATUS_HELP[v]}</small>
          </li>
        ))}
        <li>
          Complete pattern: <span className="status-chip st-Representative">Not instructor-reviewed</span>
        </li>
      </ul>
      <h4>Convention shown</h4>
      <p>{track.convention}</p>
      <h4>Upper-body uncertainties</h4>
      <ul className="list">
        {track.uncertainties.map((u, i) => (
          <li key={i}>{u}</li>
        ))}
      </ul>
      <h4>Sources for body and hands</h4>
      <ul className="sources">
        {src.map((s) => (
          <li key={s.id}>
            <span className="mono">{s.id}</span>{' '}
            <a href={s.url} target="_blank" rel="noreferrer noopener">
              {s.title}
            </a>
            {s.note ? <small> — {s.note}</small> : null}
          </li>
        ))}
      </ul>
      <p className="muted small">
        Software checks (limb lengths, joint limits, planted feet, hand contact, no body overlap) pass for this pattern. They show the drawing is physically coherent; they do not show the dance instruction is correct. See <Link to="/beyond">Beyond the Footprints</Link> for how to read the figures.
      </p>
    </div>
  );
}
