/**
 * Visualization selector shared by every Player: the original footprint floor
 * plus the full-body views. All panes render from the one transport beat the
 * Player passes in, so switching view, role or camera never resets playback.
 */
import { useMemo } from 'react';
import type { BodyTrack } from '../../body/types';
import { connectionAt } from '../../engine/sampler';
import type { PatternDefinition } from '../../engine/types';
import type { Orientation } from '../../engine/view';
import { usePrefs } from '../../lib/prefs';
import { Floor, type FloorOptions } from '../floor/Floor';
import { DEFAULT_BODY, FigureStage, ISOLATION_LABEL, viewDefaults, type BodyOptions, type FigureView, type HandId, type Isolation, type PartnerDisplay } from './FigureStage';

export type ViewChoice = 'footprints' | FigureView | 'split';
type PaneView = Exclude<ViewChoice, 'split'>;

export const VIEW_LABEL: Record<ViewChoice, string> = {
  footprints: 'Footprints',
  overhead: 'Overhead figures',
  front: 'Front',
  side: 'Side',
  '3d': '3D',
  combined: 'Combined',
  hands: 'Hands',
  split: 'Split',
};
const VIEW_HINT: Record<ViewChoice, string> = {
  footprints: 'The original overhead footprint floor',
  overhead: 'Both dancers as stick figures, seen from directly above',
  front: 'Front-on orthographic view: posture, hand height, elbows',
  side: 'Side-on orthographic view: distance, compression, stretch',
  '3d': 'Interactive 3D: drag to orbit, shift-drag to pan, presets',
  combined: 'Footprints, figures, paths and hand connections together',
  hands: 'Hand focus: connected hands, forearms and their path',
  split: 'Two synchronised views side by side',
};
export const VIEW_ORDER: ViewChoice[] = ['footprints', 'overhead', 'front', 'side', '3d', 'combined', 'hands', 'split'];

export function isViewChoice(v: string): v is ViewChoice {
  return (VIEW_ORDER as string[]).includes(v);
}

interface Props {
  pattern: PatternDefinition;
  track?: BodyTrack;
  beat: number;
  floorOptions: FloorOptions;
  zoom: number;
  pan: { x: number; y: number };
  onViewChange: (z: number, p: { x: number; y: number }) => void;
  orientation: Orientation;
  view: ViewChoice;
  partnerDisplay?: PartnerDisplay;
  children?: React.ReactNode; // HUD overlays for single panes
}

export function useBodyOptions(): [BodyOptions, (patch: Partial<BodyOptions>) => void] {
  const { prefs, setPrefs } = usePrefs();
  const opt = useMemo(() => ({ ...DEFAULT_BODY, ...(prefs.bodyOptions as Partial<BodyOptions>) }), [prefs.bodyOptions]);
  return [opt, (patch) => setPrefs({ bodyOptions: { ...prefs.bodyOptions, ...patch } })];
}

/** The options a pane actually uses: view defaults, then anything the user set explicitly. */
function paneOptions(view: FigureView, user: Partial<BodyOptions>): BodyOptions {
  return { ...DEFAULT_BODY, ...viewDefaults(view), ...user };
}

function Pane({ v, props, user }: { v: PaneView; props: Props; user: Partial<BodyOptions> }) {
  const { pattern, track, beat, floorOptions, zoom, pan, onViewChange, orientation, partnerDisplay } = props;
  if (v === 'footprints' || !track) {
    return <Floor pattern={pattern} beat={beat} options={floorOptions} zoom={zoom} pan={pan} onViewChange={onViewChange} />;
  }
  return <FigureStage pattern={pattern} track={track} beat={beat} view={v} options={paneOptions(v, user)} orientation={orientation} roleMode={floorOptions.roleMode} partnerDisplay={partnerDisplay} />;
}

export function StageArea(props: Props) {
  const { prefs, setPrefs } = usePrefs();
  const { view, track, pattern, beat } = props;
  const user = prefs.bodyOptions as Partial<BodyOptions>;
  const cs = connectionAt(pattern, beat);
  const badge = view !== 'footprints' && track && cs && cs.hold !== 'none' ? <div className="conn-badge" aria-hidden>{`${cs.kind} · qualitative`}</div> : null;
  if (view === 'split') {
    const [a, b] = prefs.splitViews as [PaneView, PaneView];
    const setPane = (i: 0 | 1, val: PaneView) => setPrefs({ splitViews: (i === 0 ? [val, b] : [a, val]) as [string, string] });
    return (
      <div className="stage-split">
        {([a, b] as PaneView[]).map((pv, i) => (
          <div className="split-pane" key={i} data-pane={i}>
            <div className="pane-head">
              <select aria-label={`Split view pane ${i + 1}`} value={pv} onChange={(e) => setPane(i as 0 | 1, e.target.value as PaneView)}>
                {VIEW_ORDER.filter((x) => x !== 'split').map((x) => (
                  <option key={x} value={x} disabled={x !== 'footprints' && !track}>
                    {VIEW_LABEL[x]}
                  </option>
                ))}
              </select>
            </div>
            <Pane v={pv} props={props} user={user} />
          </div>
        ))}
      </div>
    );
  }
  return (
    <>
      <Pane v={view} props={props} user={user} />
      {badge}
      {props.children}
    </>
  );
}

export function ViewBar({ view, onView, hasTrack, patternName }: { view: ViewChoice; onView: (v: ViewChoice) => void; hasTrack: boolean; patternName: string }) {
  return (
    <div className="view-bar">
      <div className="seg" role="radiogroup" aria-label="Visualization">
        {VIEW_ORDER.map((v) => (
          <button
            key={v}
            role="radio"
            aria-checked={view === v}
            disabled={v !== 'footprints' && !hasTrack}
            title={v !== 'footprints' && !hasTrack ? 'Full-body choreography has not been authored for this pattern yet' : VIEW_HINT[v]}
            className={`seg-btn ${view === v ? 'on' : ''}`}
            onClick={() => onView(v)}
            data-view={v}
          >
            {VIEW_LABEL[v]}
          </button>
        ))}
      </div>
      {!hasTrack && <p className="body-incomplete">Full-body choreography is not yet authored for {patternName}. Verified footwork is shown; figure views stay off rather than guess at upper-body movement.</p>}
    </div>
  );
}

const HAND_IDS: { id: HandId | ''; label: string }[] = [
  { id: '', label: 'Off' },
  { id: 'leader-L', label: 'Leader left hand' },
  { id: 'leader-R', label: 'Leader right hand' },
  { id: 'follower-L', label: 'Follower left hand' },
  { id: 'follower-R', label: 'Follower right hand' },
];

export function BodyLayersMenu({ view }: { view: ViewChoice }) {
  const { prefs } = usePrefs();
  const [, set] = useBodyOptions();
  const fv: FigureView = view === 'footprints' || view === 'split' ? 'overhead' : view;
  const opt = paneOptions(fv, prefs.bodyOptions as Partial<BodyOptions>);
  const checks: [keyof BodyOptions, string][] = [
    ['footprints', 'Footprints under figures'],
    ['floor', 'Floor and slot'],
    ['handLabels', 'Hand and connection labels'],
    ['expandedLabels', 'Expanded labels (Leader’s left hand ↔ …)'],
    ['roleTags', 'Role names'],
    ['connection', 'Connection markers'],
    ['partnerState', 'Connection state (compression / stretch)'],
    ['rotation', 'Rotation arrows'],
    ['travel', 'Travel arrows'],
    ['trailCentre', 'Body-centre paths'],
    ['trailFeet', 'Foot paths'],
    ['trailHands', 'Hand paths'],
    ['trailConnected', 'Connected-hand path'],
    ['trailShoulders', 'Shoulder orientation at each count'],
    ['ghostRest', 'Ghost the rest when isolating'],
  ];
  return (
    <details className="menu">
      <summary>Body layers</summary>
      <div className="menu-body">
        {checks.map(([k, label]) => (
          <label key={k} className="check">
            <input type="checkbox" checked={!!opt[k]} onChange={(e) => set({ [k]: e.target.checked } as Partial<BodyOptions>)} /> {label}
          </label>
        ))}
        <label className="range-row">
          Isolate
          <select value={opt.isolate} onChange={(e) => set({ isolate: e.target.value as Isolation })} aria-label="Isolate body part">
            {(Object.keys(ISOLATION_LABEL) as Isolation[]).map((k) => (
              <option key={k} value={k}>
                {ISOLATION_LABEL[k]}
              </option>
            ))}
          </select>
        </label>
        <label className="range-row">
          Follow a hand
          <select value={opt.followHand} onChange={(e) => set({ followHand: e.target.value as HandId | '' })} aria-label="Follow a hand">
            {HAND_IDS.map((h) => (
              <option key={h.id} value={h.id}>
                {h.label}
              </option>
            ))}
          </select>
        </label>
        <label className="range-row">
          Ghost poses
          <select value={opt.ghosts} onChange={(e) => set({ ghosts: e.target.value as BodyOptions['ghosts'] })} aria-label="Ghost poses">
            <option value="off">Off</option>
            <option value="adjacent">Previous and next count</option>
            <option value="counts">Every count</option>
          </select>
        </label>
        <label className="range-row">
          Front view from
          <select value={opt.frontFrom} onChange={(e) => set({ frontFrom: e.target.value as BodyOptions['frontFrom'] })} aria-label="Front view camera end">
            <option value="follower-end">Follower’s end (see the leader’s front)</option>
            <option value="leader-end">Leader’s end (see the follower’s front)</option>
          </select>
        </label>
      </div>
    </details>
  );
}
