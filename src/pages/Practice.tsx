import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { DEFAULT_FLOOR, Floor, type FloorOptions, type RoleMode } from '../components/floor/Floor';
import { cueAt } from '../body/derive';
import { bodyTrackFor } from '../body/tracks';
import { DEFAULT_BODY, FigureStage, viewDefaults, type FigureView, type PartnerDisplay } from '../components/body/FigureStage';
import { useTransport } from '../components/player/useTransport';
import { byId, PATTERNS } from '../data/patterns';
import { buildChain, linkAt, transformPattern } from '../engine/chain';
import { eventAtBeat, stopIndexAt, stopsOf } from '../engine/sampler';
import { MAX_BPM, MIN_BPM, SPEEDS } from '../engine/transport';
import { ORIENTATION_LABEL, type Orientation } from '../engine/view';
import { usePrefs } from '../lib/prefs';
import { load, save } from '../lib/storage';

interface PracticeSettings {
  playlist: string[];
  reps: number;
  roleMode: RoleMode;
  orientation: Orientation;
  detail: 'simple' | 'full';
  countIn: 0 | 4 | 8;
  announce: boolean;
  repeat: boolean;
  wakeLock: boolean;
  /** Full-body practice: which view the studio shows (footprints = the original floor). */
  bodyView?: 'footprints' | FigureView;
  /** How the role you are not practising is drawn in figure views. */
  partner?: PartnerDisplay;
  /** Speak the short body/hand cue on each count that has one. */
  bodyCues?: boolean;
}

const BODY_VIEWS: { id: 'footprints' | FigureView; label: string }[] = [
  { id: 'footprints', label: 'Footprints only' },
  { id: 'overhead', label: 'Overhead figures' },
  { id: '3d', label: '3D figures' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'hands', label: 'Hands focus' },
];

const PARTNER_LABEL: Record<PartnerDisplay, string> = {
  full: 'Full figure',
  ghost: 'Faded ghost',
  hands: 'Hand targets only',
  hidden: 'Hidden',
};

const DEFAULTS: PracticeSettings = {
  playlist: ['sugar-push'],
  reps: 4,
  roleMode: 'combined',
  orientation: 'audience',
  detail: 'simple',
  countIn: 4,
  announce: true,
  repeat: false,
  wakeLock: true,
  bodyView: 'footprints',
  partner: 'full',
  bodyCues: false,
};

type WakeLockSentinelLike = { release: () => Promise<void> };

function fmtTime(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}

export function Practice() {
  const [params] = useSearchParams();
  const { prefs, setPrefs, logPractice } = usePrefs();
  const [cfg, setCfg] = useState<PracticeSettings>(() => {
    const saved = { ...DEFAULTS, ...load<PracticeSettings>('practice', DEFAULTS) };
    const p = params.get('p');
    return p && byId(p) ? { ...saved, playlist: [p] } : saved;
  });
  useEffect(() => save('practice', cfg), [cfg]);
  const set = <K extends keyof PracticeSettings>(k: K, v: PracticeSettings[K]) => setCfg((c) => ({ ...c, [k]: v }));

  const sequence = useMemo(() => cfg.playlist.map((id) => byId(id)).filter((p) => !!p).flatMap((p) => Array.from({ length: cfg.reps }, () => p!)), [cfg.playlist, cfg.reps]);
  const chain = useMemo(() => buildChain(sequence), [sequence]);
  // Each link rendered in its own beat space (0..its length) but placed on the shared floor.
  const local = useMemo(() => chain.links.map((l, i) => transformPattern(l.source, l.transform, 0, `p${i}`)), [chain]);
  const total = Math.max(chain.totalBeats, 1);
  const rhythm = useMemo(() => chain.links.flatMap((l) => l.pattern.rhythm), [chain]);
  const t = useTransport(total, rhythm);
  const beat = t.state.beat;
  const li = linkAt(chain, beat);
  const link = chain.links[li];
  const lp = local[li];
  const localBeat = link ? Math.min(beat - link.offset, link.source.totalBeats) : 0;

  useEffect(() => t.setLoop(cfg.repeat), [cfg.repeat]); // eslint-disable-line react-hooks/exhaustive-deps

  // Session timer
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!t.state.playing) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [t.state.playing]);

  // Screen wake lock while playing (where supported)
  const lock = useRef<WakeLockSentinelLike | null>(null);
  const [wakeState, setWakeState] = useState<'off' | 'on' | 'unsupported'>('off');
  useEffect(() => {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinelLike> } };
    if (!cfg.wakeLock || !t.state.playing) {
      lock.current?.release().catch(() => {});
      lock.current = null;
      setWakeState('off');
      return;
    }
    if (!nav.wakeLock) {
      setWakeState('unsupported');
      return;
    }
    nav.wakeLock
      .request('screen')
      .then((l) => {
        lock.current = l;
        setWakeState('on');
      })
      .catch(() => setWakeState('unsupported'));
  }, [t.state.playing, cfg.wakeLock]);

  // Transition announcements: once per link, two beats before it ends.
  const announced = useRef(-1);
  useEffect(() => {
    if (!t.state.playing || !cfg.announce || !link) return;
    const next = chain.links[li + 1];
    const remaining = link.source.totalBeats - localBeat;
    if (remaining <= 2 && announced.current !== li) {
      announced.current = li;
      if (next && next.source.id !== link.source.id) t.announce(`Next: ${next.source.name}`);
      else if (!next) t.announce(cfg.repeat ? 'From the top' : 'Last one');
    }
  }, [localBeat, li, link, chain, cfg.announce, cfg.repeat, t]);
  useEffect(() => {
    if (beat < 0.01) announced.current = -1;
  }, [beat]);

  // Log the session when it finishes (or when leaving the page mid-session).
  const logged = useRef(false);
  const doLog = () => {
    if (logged.current || seconds < 5) return;
    logged.current = true;
    const per = Math.round(seconds / Math.max(cfg.playlist.length, 1));
    cfg.playlist.forEach((id) => logPractice(id, cfg.reps, per));
  };
  useEffect(() => {
    if (!t.state.playing && beat >= total - 1e-6 && !cfg.repeat) doLog();
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const stops = lp ? stopsOf(lp) : [];
  const si = lp ? stopIndexAt(lp, localBeat) : 0;
  const track = link ? bodyTrackFor(link.source.id) : undefined;
  const bodyView = cfg.bodyView ?? 'footprints';
  const showFigures = bodyView !== 'footprints' && !!track;
  const cueRole = cfg.roleMode === 'follower' ? 'follower' : 'leader';
  const stopBeat = stops[si]?.beat ?? -1;
  const bodyCue = track ? cueAt(track, cueRole, stopBeat) : undefined;
  // Spoken body cues: once per stop that starts a new cue.
  const spokenAt = useRef('');
  useEffect(() => {
    if (!cfg.bodyCues || !t.state.playing || t.state.countIn > 0 || !bodyCue?.say) return;
    if (Math.abs(bodyCue.beat - stopBeat) > 1e-6) return;
    const key = `${li}:${si}`;
    if (spokenAt.current === key) return;
    spokenAt.current = key;
    t.announce(bodyCue.say);
  }, [cfg.bodyCues, t, bodyCue, stopBeat, li, si]);
  const countLabel = t.state.countIn > 0 ? String(9 - t.state.countIn) : (stops[si]?.label ?? '');
  const repInBlock = (li % cfg.reps) + 1;
  const nextLink = chain.links[li + 1];

  const floorOpt: FloorOptions = {
    ...DEFAULT_FLOOR,
    roleMode: cfg.roleMode,
    orientation: cfg.orientation,
    detail: cfg.detail,
    ...(cfg.detail === 'simple' ? { connection: false, arrows: false, footLabels: true, torso: true, upcoming: true, grid: false } : {}),
  };

  const rootRef = useRef<HTMLDivElement>(null);
  const [fs, setFs] = useState(false);
  useEffect(() => {
    const on = () => setFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);
  const toggleFs = async () => {
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
    else await rootRef.current?.requestFullscreen().catch(() => setFs((f) => !f));
  };

  const start = () => {
    logged.current = false;
    if (beat >= total - 1e-6) t.seek(0);
    t.play(beat < 0.01 ? cfg.countIn : 0);
  };
  const stop = () => {
    t.pause();
    t.seek(0);
    doLog();
    setSeconds(0);
  };
  const jump = (d: number) => {
    const target = chain.links[Math.max(0, Math.min(chain.links.length - 1, li + d))];
    if (target) t.seek(target.offset);
  };

  const addPattern = (id: string) => setCfg((c) => ({ ...c, playlist: [...c.playlist, id] }));
  const removeAt = (i: number) => setCfg((c) => ({ ...c, playlist: c.playlist.filter((_, k) => k !== i) }));

  const leaderEv = lp && link ? eventAtBeat(lp, 'leader', stops[si]?.beat ?? -1) : undefined;
  const followerEv = lp && link ? eventAtBeat(lp, 'follower', stops[si]?.beat ?? -1) : undefined;

  return (
    <section className="page practice">
      <p className="kicker">Practice Studio</p>
      <h1>Practice</h1>
      <p className="lede">Set up a drill, prop your device up where you can see it, and dance along. Controls are large enough to tap from arm’s length; the count is readable from across a room.</p>

      <div className="practice-setup panel">
        <fieldset>
          <legend>Patterns</legend>
          <ol className="playlist">
            {cfg.playlist.map((id, i) => (
              <li key={`${id}-${i}`}>
                <span>{byId(id)?.name ?? id}</span>
                <button className="icon-btn" onClick={() => removeAt(i)} aria-label={`Remove ${byId(id)?.name}`} disabled={cfg.playlist.length <= 1}>
                  ✕
                </button>
              </li>
            ))}
          </ol>
          <label className="field">
            <span>Add pattern</span>
            <select className="select" value="" onChange={(e) => e.target.value && addPattern(e.target.value)}>
              <option value="">Choose…</option>
              {PATTERNS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.number} {p.name}
                </option>
              ))}
            </select>
          </label>
          {!chain.ok && (
            <p className="warn small" role="alert">
              Some transitions in this playlist don’t join cleanly (see the Pattern Builder for details). They will show as jumps.
            </p>
          )}
        </fieldset>
        <fieldset>
          <legend>Session</legend>
          <label className="field">
            <span>Repetitions each</span>
            <input type="number" min={1} max={32} value={cfg.reps} onChange={(e) => set('reps', Math.max(1, Math.min(32, Number(e.target.value) || 1)))} />
          </label>
          <label className="field">
            <span>Tempo: {prefs.bpm} BPM</span>
            <input type="range" min={MIN_BPM} max={MAX_BPM} value={prefs.bpm} onChange={(e) => setPrefs({ bpm: Number(e.target.value) })} />
          </label>
          <label className="field">
            <span>Speed</span>
            <select className="select" value={t.state.speed} onChange={(e) => t.setSpeed(Number(e.target.value))}>
              {SPEEDS.map((s) => (
                <option key={s} value={s}>
                  {s === 1 ? 'Normal' : `${s * 100}% (slow motion)`}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Count-in</span>
            <select className="select" value={cfg.countIn} onChange={(e) => set('countIn', Number(e.target.value) as 0 | 4 | 8)}>
              <option value={0}>None</option>
              <option value={4}>4 beats (5, 6, 7, 8)</option>
              <option value={8}>8 beats</option>
            </select>
          </label>
        </fieldset>
        <fieldset>
          <legend>View</legend>
          <div className="seg" role="radiogroup" aria-label="Role">
            {(['combined', 'leader', 'follower'] as RoleMode[]).map((r) => (
              <button key={r} role="radio" aria-checked={cfg.roleMode === r} className={`seg-btn ${cfg.roleMode === r ? 'on' : ''}`} onClick={() => set('roleMode', r)}>
                {r === 'combined' ? 'Both' : r === 'leader' ? 'Leader' : 'Follower'}
              </button>
            ))}
          </div>
          <label className="field">
            <span>Orientation</span>
            <select className="select" value={cfg.orientation} onChange={(e) => set('orientation', e.target.value as Orientation)}>
              {(Object.keys(ORIENTATION_LABEL) as Orientation[]).map((o) => (
                <option key={o} value={o}>
                  {ORIENTATION_LABEL[o]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Detail</span>
            <select className="select" value={cfg.detail} onChange={(e) => set('detail', e.target.value as 'simple' | 'full')}>
              <option value="simple">Simple (feet only)</option>
              <option value="full">Full (arrows, connection)</option>
            </select>
          </label>
          <label className="field">
            <span>Body view</span>
            <select className="select" value={bodyView} onChange={(e) => set('bodyView', e.target.value as 'footprints' | FigureView)}>
              {BODY_VIEWS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
          {bodyView !== 'footprints' && (
            <label className="field">
              <span>Your partner</span>
              <select className="select" value={cfg.partner ?? 'full'} onChange={(e) => set('partner', e.target.value as PartnerDisplay)} disabled={cfg.roleMode === 'combined'}>
                {(Object.keys(PARTNER_LABEL) as PartnerDisplay[]).map((k) => (
                  <option key={k} value={k}>
                    {PARTNER_LABEL[k]}
                  </option>
                ))}
              </select>
            </label>
          )}
          {bodyView !== 'footprints' && cfg.roleMode === 'combined' && <p className="muted small">Pick Leader or Follower to change how your partner is drawn.</p>}
          {bodyView !== 'footprints' && link && !track && <p className="warn small">Full-body choreography isn’t authored for {link.source.name} yet; showing footprints for it.</p>}
        </fieldset>
        <fieldset>
          <legend>Sound &amp; device</legend>
          <label className="check">
            <input type="checkbox" checked={prefs.metronome} onChange={(e) => setPrefs({ metronome: e.target.checked })} /> Metronome
          </label>
          <label className="check">
            <input type="checkbox" checked={prefs.speak} onChange={(e) => setPrefs({ speak: e.target.checked })} /> Speak counts
          </label>
          <label className="check">
            <input type="checkbox" checked={cfg.announce} onChange={(e) => set('announce', e.target.checked)} /> Announce transitions
          </label>
          <label className="check">
            <input type="checkbox" checked={!!cfg.bodyCues} onChange={(e) => set('bodyCues', e.target.checked)} /> Speak body &amp; hand cues
          </label>
          <label className="check">
            <input type="checkbox" checked={cfg.repeat} onChange={(e) => set('repeat', e.target.checked)} /> Repeat session
          </label>
          <label className="check">
            <input type="checkbox" checked={cfg.wakeLock} onChange={(e) => set('wakeLock', e.target.checked)} /> Keep screen awake
          </label>
          {wakeState === 'unsupported' && <p className="muted small">This browser can’t keep the screen awake.</p>}
        </fieldset>
      </div>

      <div ref={rootRef} className={`studio ${fs ? 'is-fs' : ''}`}>
        <div className="studio-top">
          <div>
            <p className="studio-pattern">{link?.source.name ?? '—'}</p>
            <p className="studio-rep mono">
              Rep {repInBlock}/{cfg.reps} · {li + 1}/{chain.links.length} total
            </p>
          </div>
          <div className="studio-time mono" aria-label={`Session time ${fmtTime(seconds)}`}>
            {fmtTime(seconds)}
          </div>
        </div>
        <div className="studio-stage">
          {lp && showFigures && track ? (
            <FigureStage
              pattern={lp}
              track={track}
              beat={localBeat}
              view={bodyView as FigureView}
              options={{ ...DEFAULT_BODY, ...viewDefaults(bodyView as FigureView), ...(cfg.detail === 'simple' ? { handLabels: false, rotation: false, travel: false, partnerState: false } : {}) }}
              orientation={cfg.orientation}
              roleMode={cfg.roleMode}
              partnerDisplay={cfg.partner}
              label={`${link?.source.name}, count ${countLabel}, full-body view`}
            />
          ) : (
            lp && <Floor pattern={lp} beat={localBeat} options={floorOpt} label={`${link?.source.name}, count ${countLabel}`} />
          )}
          <div className={`studio-count ${t.state.countIn > 0 ? 'is-countin' : ''} ${countLabel === 'Start' ? 'is-word' : ''}`} aria-live="off">
            {countLabel === 'Start' ? 'Ready' : countLabel}
          </div>
        </div>
        <p className="studio-next" aria-live="polite">
          {nextLink && nextLink.source.id !== link?.source.id ? `Next: ${nextLink.source.name}` : nextLink ? '' : cfg.repeat ? 'Then from the top' : 'Last one'}
        </p>
        {showFigures && bodyCue && (
          <p className="studio-cue studio-body-cue small">
            <b>Body &amp; hands:</b> {bodyCue.essential}
          </p>
        )}
        <p className="studio-cue small">
          {cfg.roleMode !== 'follower' && leaderEv && (
            <span className="t-leader">
              Leader {leaderEv.count}: {leaderEv.instruction}.{' '}
            </span>
          )}
          {cfg.roleMode !== 'leader' && followerEv && (
            <span className="t-follower">
              Follower {followerEv.count}: {followerEv.instruction}.
            </span>
          )}
        </p>
        <div className="studio-controls">
          <button className="big-btn" onClick={() => jump(-1)} aria-label="Previous pattern">
            ⏮
          </button>
          <button className="big-btn primary" onClick={() => (t.state.playing ? t.pause() : start())} aria-label={t.state.playing ? 'Pause' : 'Play'}>
            {t.state.playing ? '❚❚' : '▶'}
          </button>
          <button className="big-btn" onClick={stop} aria-label="Stop and reset">
            ■
          </button>
          <button className="big-btn" onClick={() => jump(1)} aria-label="Next pattern">
            ⏭
          </button>
          <button className="big-btn" onClick={() => setPrefs({ bpm: Math.max(MIN_BPM, prefs.bpm - 5) })} aria-label="Slower by 5 BPM">
            −5
          </button>
          <span className="studio-bpm mono">{prefs.bpm}</span>
          <button className="big-btn" onClick={() => setPrefs({ bpm: Math.min(MAX_BPM, prefs.bpm + 5) })} aria-label="Faster by 5 BPM">
            +5
          </button>
          <button className="big-btn" onClick={toggleFs} aria-label={fs ? 'Exit full screen' : 'Full screen'}>
            {fs ? '⤡' : '⤢'}
          </button>
        </div>
      </div>
      <p className="muted small">
        Practice time is saved on this device only. <Link to="/favorites">See your history →</Link>
      </p>
    </section>
  );
}
