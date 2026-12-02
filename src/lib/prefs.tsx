import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { load, save } from './storage';

export interface Prefs {
  theme: 'dark' | 'light';
  contrast: 'normal' | 'high';
  textScale: number; // 0.9 .. 1.5
  motion: 'system' | 'reduce' | 'full';
  bpm: number;
  metronome: boolean;
  subdivisions: boolean;
  speak: boolean;
  volume: number;
  muted: boolean;
  footLabels: boolean;
  /** Beyond the Footprints: last visualization chosen on pattern pages. */
  bodyView: string;
  /** Layer choices for the figure views (merged over view defaults). */
  bodyOptions: Record<string, unknown>;
  splitViews: [string, string];
}

export const DEFAULT_PREFS: Prefs = {
  theme: 'dark',
  contrast: 'normal',
  textScale: 1,
  motion: 'system',
  bpm: 90,
  metronome: false,
  subdivisions: false,
  speak: false,
  volume: 0.6,
  muted: false,
  footLabels: true,
  bodyView: 'footprints',
  bodyOptions: {},
  splitViews: ['footprints', 'front'],
};

export interface Progress {
  /** pattern id → ISO date of last practice and rep count */
  practiced: Record<string, { reps: number; last: string; seconds: number }>;
  /** lesson ids marked complete */
  lessons: string[];
}

interface Ctx {
  prefs: Prefs;
  setPrefs: (p: Partial<Prefs>) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  progress: Progress;
  logPractice: (id: string, reps: number, seconds: number) => void;
  toggleLesson: (id: string) => void;
  reducedMotion: boolean;
}

const PrefsContext = createContext<Ctx | null>(null);

function systemReduced(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefsState] = useState<Prefs>(() => ({ ...DEFAULT_PREFS, ...load('prefs', DEFAULT_PREFS) }));
  const [favorites, setFavorites] = useState<string[]>(() => load('favorites', [] as string[]));
  const [progress, setProgress] = useState<Progress>(() => load('progress', { practiced: {}, lessons: [] }));
  const [sysReduced, setSysReduced] = useState(systemReduced);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const on = () => setSysReduced(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);

  useEffect(() => save('prefs', prefs), [prefs]);
  useEffect(() => save('favorites', favorites), [favorites]);
  useEffect(() => save('progress', progress), [progress]);

  const reducedMotion = prefs.motion === 'reduce' || (prefs.motion === 'system' && sysReduced);

  useEffect(() => {
    const el = document.documentElement;
    el.dataset.theme = prefs.theme;
    el.dataset.contrast = prefs.contrast;
    el.dataset.motion = reducedMotion ? 'reduce' : 'full';
    el.style.setProperty('--text-scale', String(prefs.textScale));
  }, [prefs.theme, prefs.contrast, prefs.textScale, reducedMotion]);

  const setPrefs = useCallback((p: Partial<Prefs>) => setPrefsState((s) => ({ ...s, ...p })), []);
  const toggleFavorite = useCallback((id: string) => setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])), []);
  const logPractice = useCallback(
    (id: string, reps: number, seconds: number) =>
      setProgress((p) => {
        const cur = p.practiced[id] ?? { reps: 0, last: '', seconds: 0 };
        return { ...p, practiced: { ...p.practiced, [id]: { reps: cur.reps + reps, seconds: cur.seconds + seconds, last: new Date().toISOString() } } };
      }),
    [],
  );
  const toggleLesson = useCallback((id: string) => setProgress((p) => ({ ...p, lessons: p.lessons.includes(id) ? p.lessons.filter((x) => x !== id) : [...p.lessons, id] })), []);

  const value = useMemo(
    () => ({ prefs, setPrefs, favorites, toggleFavorite, progress, logPractice, toggleLesson, reducedMotion }),
    [prefs, setPrefs, favorites, toggleFavorite, progress, logPractice, toggleLesson, reducedMotion],
  );
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): Ctx {
  const c = useContext(PrefsContext);
  if (!c) throw new Error('usePrefs outside provider');
  return c;
}
