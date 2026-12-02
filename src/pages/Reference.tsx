import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Legend } from '../components/player/Legend';
import { PATTERNS } from '../data/patterns';
import { netRotationText } from '../lib/describe';

const GLOSSARY: [string, string][] = [
  ['Slot', 'The long, narrow lane the dance travels along. The follower moves up and down it; the leader mostly stays near its middle.'],
  ['Leader / Follower', 'The two roles. Role names say nothing about the dancer; anyone can dance either role.'],
  ['Count', 'A numbered beat of the pattern: 1–6 for six-count patterns, 1–8 for eight-count.'],
  ['& (and)', 'The half-beat between two counts, used in triples: “3&4”.'],
  ['Walk', 'One step on one beat (counts 1 and 2 of most patterns).'],
  ['Triple step', 'Three weight changes in two beats (3&4).'],
  ['Anchor step', 'The triple that ends most patterns, danced in third position without travelling, settling back to stretch the connection.'],
  ['Third position', 'One foot slightly behind the other, its heel near the front foot’s instep.'],
  ['Weighted / free foot', 'The foot carrying your weight / the foot that can move. Solid vs outline prints.'],
  ['Weight transfer', 'Moving your weight from one foot to the other. A “step” is a full transfer.'],
  ['Touch / tap', 'Placing a foot without putting weight on it.'],
  ['Pivot / swivel', 'Turning on the ball of a weighted foot.'],
  ['CW / CCW', 'Clockwise / counter-clockwise, always as seen from above. CW = turning to your right; CCW = to your left.'],
  ['Inside / outside turn', 'For the follower in a left-to-right hold, an inside turn goes toward the leader (CCW, left); an outside turn goes away (CW, right).'],
  ['Open position', 'Partners facing each other at arm’s length, usually leader’s left hand to follower’s right.'],
  ['Closed position', 'Partners close, leader’s right hand on the follower’s back.'],
  ['Compression', 'Both partners press slightly toward each other through the arms.'],
  ['Stretch / leverage', 'Both partners lean slightly away from each other, extending the arms (typically during the anchor).'],
  ['Tuck', 'The leader brings the joined hand in toward the centre, winding the follower slightly before a turn.'],
  ['Whip', 'An eight-count rotation where both partners turn a full turn clockwise around each other.'],
  ['Pass', 'A pattern in which the follower travels past the leader to the other end of the slot.'],
  ['Push', 'A pattern in which the follower comes in and is sent back to the same end (e.g. Sugar Push).'],
];

export function Reference() {
  const [q, setQ] = useState('');
  const qq = q.trim().toLowerCase();
  const terms = GLOSSARY.filter(([t, d]) => !qq || t.toLowerCase().includes(qq) || d.toLowerCase().includes(qq));
  return (
    <section className="page">
      <p className="kicker">Reference</p>
      <h1>Glossary &amp; quick reference</h1>
      <section className="page-section" aria-labelledby="leg-h">
        <h2 id="leg-h">Reading the diagrams</h2>
        <div className="panel">
          <Legend />
        </div>
        <ul className="list small">
          <li>Every diagram is seen from directly above. Rotating the view never mirrors it.</li>
          <li>Angles: 0° faces along the slot toward the follower’s end; positive is counter-clockwise.</li>
          <li>Distances are in metres and are estimates; sources rarely give them.</li>
        </ul>
      </section>
      <section className="page-section" aria-labelledby="gl-h">
        <h2 id="gl-h">Glossary</h2>
        <label className="field">
          <span>Filter terms</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. anchor" />
        </label>
        <dl className="glossary">
          {terms.map(([t, d]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="page-section" aria-labelledby="qr-h">
        <h2 id="qr-h">Pattern quick reference</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Pattern</th>
                <th scope="col">Rhythm</th>
                <th scope="col">Leader turns</th>
                <th scope="col">Follower turns</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {PATTERNS.filter((p) => p.level >= 2).map((p) => (
                <tr key={p.id}>
                  <td className="mono">{p.number}</td>
                  <th scope="row">
                    <Link to={`/patterns/${p.id}`}>{p.name}</Link>
                  </th>
                  <td className="mono">{p.rhythmLabel}</td>
                  <td>{netRotationText(p, 'leader')}</td>
                  <td>{netRotationText(p, 'follower')}</td>
                  <td>{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="page-section">
        <h2>Keyboard shortcuts (player)</h2>
        <ul className="list mono small">
          <li>Space / k — play / pause</li>
          <li>← / → — previous / next count</li>
          <li>Home — restart</li>
          <li>b / l / f — both / leader / follower</li>
          <li>s — step mode · t — trail mode · r — rotate 180°</li>
          <li>+ / − / 0 — zoom in / out / fit</li>
        </ul>
      </section>
    </section>
  );
}
