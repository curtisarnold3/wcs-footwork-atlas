import { useEffect, useRef } from 'react';
import { clearAll } from '../lib/storage';
import { usePrefs } from '../lib/prefs';

export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const { prefs, setPrefs } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button, input, select')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="settings" id="settings" role="dialog" aria-label="Display settings" ref={ref}>
      <div className="settings-head">
        <h2 className="kicker">Display</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Close display settings">
          ✕
        </button>
      </div>
      <fieldset>
        <legend>Theme</legend>
        <div className="seg">
          {(['dark', 'light'] as const).map((t) => (
            <button key={t} className={`seg-btn ${prefs.theme === t ? 'on' : ''}`} aria-pressed={prefs.theme === t} onClick={() => setPrefs({ theme: t })}>
              {t === 'dark' ? 'Dark' : 'Light'}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="check">
        <input type="checkbox" checked={prefs.contrast === 'high'} onChange={(e) => setPrefs({ contrast: e.target.checked ? 'high' : 'normal' })} /> High contrast
      </label>
      <label className="range-row">
        Text size <output className="mono">{Math.round(prefs.textScale * 100)}%</output>
        <input type="range" min={0.9} max={1.5} step={0.05} value={prefs.textScale} onChange={(e) => setPrefs({ textScale: Number(e.target.value) })} aria-label="Text size" />
      </label>
      <fieldset>
        <legend>Motion</legend>
        <select value={prefs.motion} onChange={(e) => setPrefs({ motion: e.target.value as typeof prefs.motion })} aria-label="Motion preference">
          <option value="system">Follow system setting</option>
          <option value="reduce">Reduce motion (start in Step mode)</option>
          <option value="full">Full animation</option>
        </select>
      </fieldset>
      <label className="check">
        <input type="checkbox" checked={prefs.footLabels} onChange={(e) => setPrefs({ footLabels: e.target.checked })} /> Show L / R on footprints by default
      </label>
      <button
        className="btn ghost small"
        onClick={() => {
          if (confirm('Clear saved preferences, favorites and practice progress on this device?')) {
            clearAll();
            location.reload();
          }
        }}
      >
        Reset saved data
      </button>
    </div>
  );
}
