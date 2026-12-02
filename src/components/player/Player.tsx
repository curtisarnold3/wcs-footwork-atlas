import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { eventAtBeat, poseAt, stopIndexAt, stopsOf } from '../../engine/sampler';
import { SPEEDS, MIN_BPM, MAX_BPM } from '../../engine/transport';
import type { PatternDefinition, Role, StepEvent } from '../../engine/types';
import { ORIENTATION_LABEL, type Orientation } from '../../engine/view';
import { usePrefs } from '../../lib/prefs';
import { DEFAULT_FLOOR, type FloorOptions, type RoleMode, type VizMode } from '../floor/Floor';
import { Legend } from './Legend';
import { BodyLegend } from '../body/BodyLegend';
import { BodyLayersMenu, isViewChoice, StageArea, ViewBar, type ViewChoice } from '../body/BodyViews';
import type { PartnerDisplay } from '../body/FigureStage';
import { bodyTrackFor } from '../../body/tracks';
import { cueAt, describeHands } from '../../body/derive';
import { bodyAt } from '../../body/solve';
import type { BodyTrack } from '../../body/types';
import { useTransport } from './useTransport';

interface Props {
  pattern: PatternDefinition;
  initial?: Partial<FloorOptions>;
  /** Controlled beat for "click a count in the table" integration. */
  seekRequest?: { beat: number; n: number } | null;
  onBeat?: (beat: number) => void;
  onRoleMode?: (m: RoleMode) => void;
  id?: string;
  /** Full-body track override (Builder chains). `null` = none; undefined = look up by pattern id. */
  bodyTrack?: BodyTrack | null;
  /** Start in this visualization instead of the saved preference. */
  initialView?: ViewChoice;
  /** Practice: how the role you are not practising is drawn. */
  partnerDisplay?: PartnerDisplay;
}

const MODES: { id: VizMode; label: string; hint: string }[] = [
  { id: 'animate', label: 'Animate', hint: 'Continuous motion' },
  { id: 'step', label: 'Step', hint: 'Freeze on every count' },
  { id: 'trail', label: 'Trail', hint: 'Numbered footprint history' },
  { id: 'path', label: 'Path', hint: 'Movement paths' },
];

const ROLE_MODES: { id: RoleMode; label: string }[] = [
  { id: 'combined', label: 'Both' },
  { id: 'leader', label: 'Leader' },
  { id: 'follower', label: 'Follower' },
];

/** Compact key that stays inside the floor on small screens (the full legend follows the controls). */
function MiniLegend() {
  return (
    <div className="mini-legend" aria-hidden>
      <span className="ml-item"><i className="ml-leader" />Leader</span>
      <span className="ml-item"><i className="ml-follower" />Follower</span>
      <span className="ml-item"><i className="ml-solid" />weighted</span>
      <span className="ml-item"><i className="ml-outline" />free</span>
      <span className="ml-item"><i className="ml-dashed" />next</span>
    </div>
  );
}

export function describeStep(e: StepEvent | undefined, role: Role): string {
  if (!e) return `${role === 'leader' ? 'Leader' : 'Follower'}: start position.`;
  return `${role === 'leader' ? 'Leader' : 'Follower'} ${e.count}: ${e.instruction}.`;
}

export function Player({ pattern, initial, seekRequest, onBeat, onRoleMode, id, bodyTrack, initialView, partnerDisplay }: Props) {
  const { prefs, setPrefs, reducedMotion } = usePrefs();
  const track = bodyTrack === null ? undefined : (bodyTrack ?? bodyTrackFor(pattern.id));
  const [localView, setLocalView] = useState<ViewChoice | null>(initialView ?? null);
  const savedView: ViewChoice = isViewChoice(prefs.bodyView) ? prefs.bodyView : 'footprints';
  const wantView = localView ?? savedView;
  const view: ViewChoice = track ? wantView : 'footprints';
  const setView = (v: ViewChoice) => {
    setLocalView(v);
    setPrefs({ bodyView: v });
  };
  const [opt, setOpt] = useState<FloorOptions>(() => ({
    ...DEFAULT_FLOOR,
    footLabels: prefs.footLabels,
    // Portrait phones: turn the floor (rotation only, never a mirror) so the slot runs up the screen.
    ...(typeof window !== 'undefined' && window.innerWidth < 640 && window.innerHeight > window.innerWidth ? { orientation: 'leader' as Orientation } : {}),
    ...initial,
    ...(reducedMotion && !initial?.mode ? { mode: 'step' as VizMode } : {}),
  }));
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [fullscreen, setFullscreen] = useState(false);
  const [rangeSel, setRangeSel] = useState<[number, number] | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const t = useTransport(pattern.totalBeats, pattern.rhythm);
  const stops = useMemo(() => stopsOf(pattern), [pattern]);
  const rawBeat = t.state.beat;
  // Step mode snaps the shared transport beat to the last count reached.
  const beat = opt.mode === 'step' ? stops[stopIndexAt(pattern, rawBeat)].beat : rawBeat;
  const stopIdx = stopIndexAt(pattern, rawBeat);

  useEffect(() => onBeat?.(beat), [beat, onBeat]);
  useEffect(() => onRoleMode?.(opt.roleMode), [opt.roleMode, onRoleMode]);
  useEffect(() => {
    if (seekRequest) {
      t.pause();
      t.seek(seekRequest.beat);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seekRequest]);

  // Reset view when the pattern changes; keep the count when only options change.
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    t.seek(0);
    setRangeSel(null);
    t.setRange(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pattern.id]);

  const set = useCallback(<K extends keyof FloorOptions>(k: K, v: FloorOptions[K]) => setOpt((o) => ({ ...o, [k]: v })), []);
  const fit = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };
  const goStop = useCallback(
    (i: number) => {
      const idx = Math.max(0, Math.min(stops.length - 1, i));
      t.pause();
      t.seek(stops[idx].beat);
    },
    [stops, t],
  );
  const next = () => goStop(stopIdx + 1 >= stops.length ? 0 : stopIdx + 1);
  const prev = () => goStop(stopIdx - 1 < 0 ? stops.length - 1 : stopIdx - 1);

  const chipClick = (i: number, shift: boolean) => {
    if (shift && i > 0) {
      const a = rangeSel ? rangeSel[0] : stopIdx;
      const lo = Math.min(a, i);
      const hi = Math.max(a, i);
      const r: [number, number] = [lo, hi];
      setRangeSel(r);
      const startBeat = lo === 0 ? 0 : stops[lo - 1].beat;
      t.setRange({ start: startBeat, end: stops[hi].beat });
      t.setLoop(true);
      return;
    }
    goStop(i);
  };
  const clearRange = () => {
    setRangeSel(null);
    t.setRange(null);
  };

  // Keyboard shortcuts while the player has focus within.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          t.toggle();
          break;
        case 'ArrowRight':
          e.preventDefault();
          next();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          prev();
          break;
        case 'Home':
          e.preventDefault();
          t.restart();
          break;
        case 'b':
          set('roleMode', 'combined');
          break;
        case 'l':
          set('roleMode', 'leader');
          break;
        case 'f':
          set('roleMode', 'follower');
          break;
        case 't':
          set('mode', opt.mode === 'trail' ? 'animate' : 'trail');
          break;
        case 's':
          set('mode', opt.mode === 'step' ? 'animate' : 'step');
          break;
        case 'r':
          set('orientation', opt.orientation === 'audience' ? 'audience-180' : 'audience');
          break;
        case '+':
        case '=':
          setZoom((z) => Math.min(6, z * 1.2));
          break;
        case '-':
          setZoom((z) => Math.max(0.5, z / 1.2));
          break;
        case '0':
          fit();
          break;
        case 'v': {
          if (!track) break;
          const order: ViewChoice[] = ['footprints', 'overhead', 'front', 'side', '3d', 'combined', 'hands', 'split'];
          setView(order[(order.indexOf(view) + 1) % order.length]);
          break;
        }
      }
    };
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  });

  // Fullscreen practice view
  const toggleFullscreen = async () => {
    const el = rootRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      try {
        await el.requestFullscreen();
      } catch {
        /* fall back to CSS full screen */
      }
      setFullscreen(true);
    } else {
      await document.exitFullscreen().catch(() => undefined);
      setFullscreen(false);
    }
  };
  useEffect(() => {
    const on = () => {
      if (!document.fullscreenElement) setFullscreen(false);
    };
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);

  const cur = stops[stopIdx];
  const nextStop = stops[(stopIdx + 1) % stops.length];
  const visibleRoles: Role[] = (pattern.soloRoles ?? ['leader', 'follower']).filter((r) => opt.roleMode === 'combined' || opt.roleMode === r);
  const poses = visibleRoles.map((r) => poseAt(pattern, r, beat));
  const liveText =
    visibleRoles.map((r, i) => describeStep(beat === 0 ? undefined : (eventAtBeat(pattern, r, cur.beat) ?? poses[i].lastEvent), r)).join(' ') +
    (track && view !== 'footprints' ? ' ' + describeHands(bodyAt(pattern, track, beat)) : '');

  return (
    <section ref={rootRef} className={`player ${fullscreen ? 'is-fullscreen' : ''}`} aria-label={`${pattern.name} interactive footwork`} id={id} data-view={view}>
      <ViewBar view={view} onView={setView} hasTrack={!!track} patternName={pattern.name} />
      <div className="player-toolbar" role="toolbar" aria-label="View options">
        <div className="seg" role="radiogroup" aria-label="Role">
          {ROLE_MODES.filter((r) => !pattern.soloRoles || r.id === 'combined' || pattern.soloRoles.includes(r.id as Role)).map((r) => (
            <button key={r.id} role="radio" aria-checked={opt.roleMode === r.id} className={`seg-btn ${opt.roleMode === r.id ? 'on' : ''} seg-${r.id}`} onClick={() => set('roleMode', r.id)}>
              {r.label}
            </button>
          ))}
        </div>
        <div className="seg" role="radiogroup" aria-label="Visualization mode">
          {MODES.map((m) => (
            <button key={m.id} role="radio" aria-checked={opt.mode === m.id} title={m.hint} className={`seg-btn ${opt.mode === m.id ? 'on' : ''}`} onClick={() => set('mode', m.id)}>
              {m.label}
            </button>
          ))}
        </div>
        <label className="select">
          <span className="sr-only">Floor orientation</span>
          <select value={opt.orientation} onChange={(e) => set('orientation', e.target.value as Orientation)} aria-label="Floor orientation">
            {(Object.keys(ORIENTATION_LABEL) as Orientation[]).map((o) => (
              <option key={o} value={o}>
                {ORIENTATION_LABEL[o]}
              </option>
            ))}
          </select>
        </label>
        <details className="menu">
          <summary>Layers</summary>
          <div className="menu-body">
            {(
              [
                ['footLabels', 'L / R labels'],
                ['arrows', 'Arrows'],
                ['upcoming', 'Next step (dashed)'],
                ['connection', 'Connection'],
                ['torso', 'Torso'],
                ['paths', 'Paths'],
                ['trail', 'Numbered trail'],
                ['grid', 'Grid'],
              ] as [keyof FloorOptions, string][]
            ).map(([k, label]) => (
              <label key={k} className="check">
                <input type="checkbox" checked={!!opt[k]} onChange={(e) => set(k, e.target.checked as never)} /> {label}
              </label>
            ))}
            <label className="check">
              <input type="checkbox" checked={opt.detail === 'simple'} onChange={(e) => set('detail', e.target.checked ? 'simple' : 'full')} /> Simplified view
            </label>
          </div>
        </details>
        {view !== 'footprints' && <BodyLayersMenu view={view} />}
        <div className="zoom" role="group" aria-label="Zoom">
          <button className="icon-btn" onClick={() => setZoom((z) => Math.max(0.5, z / 1.2))} aria-label="Zoom out">
            −
          </button>
          <button className="icon-btn" onClick={fit} aria-label="Fit to view">
            Fit
          </button>
          <button className="icon-btn" onClick={() => setZoom((z) => Math.min(6, z * 1.2))} aria-label="Zoom in">
            +
          </button>
        </div>
        <button className="icon-btn" onClick={toggleFullscreen} aria-pressed={fullscreen} aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}>
          {fullscreen ? 'Exit' : '⛶'}
        </button>
      </div>

      <div className="player-stage">
        <div className={`stage-floor ${view === 'split' ? 'has-split' : ''}`}>
          <StageArea pattern={pattern} track={track} beat={beat} floorOptions={opt} zoom={zoom} pan={pan} onViewChange={(z, p) => (setZoom(z), setPan(p))} orientation={opt.orientation} view={view} partnerDisplay={partnerDisplay}>
            {view === 'footprints' && <MiniLegend />}
          </StageArea>
          <div className="count-hud" aria-hidden>
            <div className={`count-now ${t.state.countIn === 0 && cur.label === 'Start' ? 'is-word' : ''}`}>{t.state.countIn > 0 ? 9 - t.state.countIn : cur.label}</div>
            <div className="count-next">
              next <b>{nextStop.label}</b>
            </div>
          </div>
        </div>
        {view === 'footprints' ? <Legend compact={fullscreen} /> : <BodyLegend compact={fullscreen} />}
      </div>

      <p className="sr-only" aria-live="polite">
        {t.state.playing ? '' : liveText}
      </p>
      <div className="step-text" aria-hidden={t.state.playing ? undefined : true}>
        {visibleRoles.map((r) => {
          const e = beat === 0 ? undefined : (eventAtBeat(pattern, r, cur.beat) ?? poseAt(pattern, r, beat).lastEvent);
          return (
            <p key={r} className={`step-line t-${r}`}>
              <span className={`role-dot role-${r}`} aria-hidden />
              {describeStep(e, r)}
              {e?.cue ? <em className="cue"> · {e.cue}</em> : null}
              {track && view !== 'footprints' && (() => {
                const c = cueAt(track, r, beat);
                return c ? <span className="body-cue">Body &amp; hands: {c.essential}</span> : null;
              })()}
            </p>
          );
        })}
      </div>

      <div className="count-strip" role="group" aria-label="Counts (shift-click to loop a range)">
        {stops.map((s, i) => {
          const inRange = rangeSel && i >= rangeSel[0] && i <= rangeSel[1];
          return (
            <button
              key={i}
              className={`chip ${i === stopIdx ? 'on' : ''} ${inRange ? 'in-range' : ''} ${s.label === '&' ? 'chip-and' : ''}`}
              aria-current={i === stopIdx ? 'step' : undefined}
              aria-label={s.label === 'Start' ? 'Start position' : `Count ${s.label === '&' ? 'and' : s.label}, beat ${s.beat}`}
              onClick={(e) => chipClick(i, e.shiftKey)}
            >
              {s.label}
            </button>
          );
        })}
        {rangeSel && (
          <button className="chip chip-clear" onClick={clearRange}>
            Clear loop
          </button>
        )}
      </div>

      <input
        className="scrubber"
        type="range"
        min={0}
        max={pattern.totalBeats}
        step={0.01}
        value={rawBeat}
        onChange={(e) => {
          t.pause();
          t.seek(Number(e.target.value));
        }}
        aria-label="Scrub through the pattern"
        aria-valuetext={`Beat ${rawBeat.toFixed(2)} of ${pattern.totalBeats}, count ${cur.label}`}
      />

      <div className="transport" role="group" aria-label="Playback">
        <button className="icon-btn" onClick={() => t.restart()} aria-label="Restart">
          ⏮
        </button>
        <button className="icon-btn" onClick={prev} aria-label="Previous count">
          ◀
        </button>
        <button className="play-btn" onClick={() => t.toggle()} aria-label={t.state.playing ? 'Pause' : 'Play'}>
          {t.state.playing ? '❚❚' : '▶'}
        </button>
        <button className="icon-btn" onClick={next} aria-label="Next count">
          ▶︎|
        </button>
        <label className="check">
          <input type="checkbox" checked={t.state.loop} onChange={(e) => t.setLoop(e.target.checked)} /> Loop
        </label>
        <label className="bpm">
          <span className="kicker">BPM</span>
          <input type="range" min={MIN_BPM} max={MAX_BPM} step={1} value={prefs.bpm} onChange={(e) => t.setBpm(Number(e.target.value))} aria-label="Tempo in beats per minute" />
          <output className="mono">{prefs.bpm}</output>
        </label>
        <label className="select">
          <span className="kicker">Speed</span>
          <select value={t.state.speed} onChange={(e) => t.setSpeed(Number(e.target.value))} aria-label="Playback speed">
            {SPEEDS.map((s) => (
              <option key={s} value={s}>
                {s === 1 ? '100%' : `${s * 100}% slow-mo`}
              </option>
            ))}
          </select>
        </label>
        <details className="menu">
          <summary>Sound</summary>
          <div className="menu-body">
            <label className="check">
              <input
                type="checkbox"
                checked={prefs.metronome}
                onChange={(e) => {
                  setPrefs({ metronome: e.target.checked });
                  if (e.target.checked) t.enableAudio();
                }}
              />{' '}
              Metronome
            </label>
            <label className="check">
              <input type="checkbox" checked={prefs.subdivisions} onChange={(e) => setPrefs({ subdivisions: e.target.checked })} /> Half-beat clicks
            </label>
            <label className="check">
              <input type="checkbox" checked={prefs.speak} onChange={(e) => setPrefs({ speak: e.target.checked })} /> Spoken counts
            </label>
            <label className="check">
              <input type="checkbox" checked={prefs.muted} onChange={(e) => setPrefs({ muted: e.target.checked })} /> Mute
            </label>
            <label className="range-row">
              Volume
              <input type="range" min={0} max={1} step={0.05} value={prefs.volume} onChange={(e) => setPrefs({ volume: Number(e.target.value) })} aria-label="Volume" />
            </label>
          </div>
        </details>
      </div>
      <p className="hint">
        Keys: <kbd>Space</kbd> play · <kbd>←</kbd>/<kbd>→</kbd> count · <kbd>B</kbd>/<kbd>L</kbd>/<kbd>F</kbd> role · <kbd>S</kbd> step · <kbd>T</kbd> trail · <kbd>R</kbd> rotate · <kbd>+</kbd>/<kbd>−</kbd>/<kbd>0</kbd> zoom. Drag to pan; pinch or Ctrl+scroll to zoom.
      </p>
    </section>
  );
}
