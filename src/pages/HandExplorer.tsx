import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { linkLabel } from '../body/derive';
import { isHandPart } from '../body/solve';
import { bodyTrackFor } from '../body/tracks';
import { HandTimeline } from '../components/body/BodyBreakdown';
import { useBodyOptions } from '../components/body/BodyViews';
import { DEFAULT_BODY, FigureStage, type HandId } from '../components/body/FigureStage';
import { Player } from '../components/player/Player';
import { byId } from '../data/patterns';
import { NotFound } from './NotFound';

const HANDS: { id: HandId | ''; label: string }[] = [
  { id: '', label: 'None' },
  { id: 'leader-L', label: 'Leader left' },
  { id: 'leader-R', label: 'Leader right' },
  { id: 'follower-L', label: 'Follower left' },
  { id: 'follower-R', label: 'Follower right' },
];

/**
 * Hand connection explorer: the connected hands and arms isolated in the main
 * player, a synced side view that shows hand height, "follow the hand" path,
 * and every connection event with its verification level.
 */
export function HandExplorer() {
  const { id = '' } = useParams();
  const p = byId(id);
  const track = p ? bodyTrackFor(p.id) : undefined;
  const [beat, setBeat] = useState(0);
  const [seek, setSeek] = useState<{ beat: number; n: number } | null>(null);
  const [opt, setOpt] = useBodyOptions();
  const onBeat = useCallback((b: number) => setBeat(b), []);
  if (!p) return <NotFound />;
  if (!track)
    return (
      <article className="page">
        <Link to={`/patterns/${p.id}`}>← {p.name}</Link>
        <h1>{p.name} — hands</h1>
        <p>Hand and arm choreography has not been authored for this pattern yet. Its footwork views are unchanged.</p>
      </article>
    );
  const seekTo = (b: number) => setSeek((s) => ({ beat: b, n: (s?.n ?? 0) + 1 }));
  return (
    <article className="page hand-explorer" data-pattern={p.id}>
      <p>
        <Link to={`/patterns/${p.id}#body`}>← {p.name}</Link>
      </p>
      <h1>{p.name} — hand connection explorer</h1>
      <p className="lede">
        Only the arms and hands that are connected are drawn at full strength; everything else fades back. The side view below stays on the same count and shows how high the joined hands are.
      </p>
      <fieldset className="seg follow-hand" aria-label="Follow the hand">
        <legend className="small muted">Follow the hand (draws its path through the whole pattern)</legend>
        {HANDS.map((h) => (
          <button key={h.id || 'none'} className={`btn ${opt.followHand === h.id ? 'on' : 'ghost'}`} aria-pressed={opt.followHand === h.id} onClick={() => setOpt({ followHand: h.id })}>
            {h.label}
          </button>
        ))}
      </fieldset>
      <Player pattern={p} bodyTrack={track} initialView="hands" seekRequest={seek} onBeat={onBeat} />
      <section className="hand-side" aria-label="Side view of hand height, synced">
        <h2>Side view — hand height</h2>
        <div className="hand-side-stage">
          <FigureStage pattern={p} track={track} beat={beat} view="side" options={{ ...DEFAULT_BODY, footprints: false, isolate: 'connected', trailConnected: true, followHand: opt.followHand }} static aspect={2.2} label={`${p.name} side view at beat ${beat.toFixed(1)}`} />
        </div>
      </section>
      <section>
        <h2>Connection events</h2>
        <p className="small muted">Select a beat to move every view there.</p>
        <HandTimeline pattern={p} track={track} onSelect={seekTo} />
      </section>
      <section>
        <h2>Connections in this pattern</h2>
        <div className="table-wrap">
          <table className="count-table">
            <thead>
              <tr>
                <th scope="col">Connection</th>
                <th scope="col">Kind</th>
                <th scope="col">Beats</th>
                <th scope="col">Status</th>
                <th scope="col">Note</th>
              </tr>
            </thead>
            <tbody>
              {track.links.map((l) => (
                <tr key={l.id}>
                  <th scope="row">{linkLabel(l)}</th>
                  <td>{isHandPart(l.leader) && isHandPart(l.follower) ? 'hand to hand' : 'hand on body'}</td>
                  <td className="mono">
                    <button className="count-btn" onClick={() => seekTo(l.from)}>
                      {l.from}
                    </button>
                    –{l.until}
                  </td>
                  <td>
                    <span className={`status-chip st-${l.verification}`}>{l.verification}</span>
                  </td>
                  <td>
                    {l.note} <small className="muted mono">{l.sourceIds.join(', ')}</small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small muted">Connections are shown qualitatively. No force values are given: the lines mark where the contact is, not how hard it is.</p>
      </section>
    </article>
  );
}
