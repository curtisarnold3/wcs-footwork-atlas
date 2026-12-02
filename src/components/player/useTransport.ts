import { useEffect, useMemo, useRef, useState } from 'react';
import { Transport, type TransportState } from '../../engine/transport';
import type { RhythmSlot } from '../../engine/types';
import { Metronome } from '../../lib/audio';
import { usePrefs } from '../../lib/prefs';

const perfClock = () => performance.now() / 1000;

export function useTransport(duration: number, rhythm: RhythmSlot[]) {
  const { prefs, setPrefs } = usePrefs();
  const transport = useMemo(() => new Transport(perfClock, { duration, bpm: prefs.bpm }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const metro = useMemo(() => new Metronome(transport), [transport]);
  const [state, setState] = useState<TransportState>(transport.state);
  const raf = useRef<number | null>(null);

  useEffect(() => transport.subscribe(setState), [transport]);

  useEffect(() => {
    metro.rhythm = rhythm;
  }, [metro, rhythm]);

  useEffect(() => {
    if (Math.abs(transport.state.duration - duration) > 1e-6) transport.setDuration(duration);
  }, [transport, duration]);

  useEffect(() => {
    metro.setOptions({ enabled: prefs.metronome, subdivisions: prefs.subdivisions, speak: prefs.speak, volume: prefs.volume, muted: prefs.muted });
  }, [metro, prefs.metronome, prefs.subdivisions, prefs.speak, prefs.volume, prefs.muted]);

  useEffect(() => {
    if (transport.state.bpm !== prefs.bpm) transport.setBpm(prefs.bpm);
  }, [transport, prefs.bpm]);

  useEffect(() => {
    if (!state.playing) {
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = null;
      return;
    }
    const loop = () => {
      transport.tick();
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = null;
    };
  }, [state.playing, transport]);

  useEffect(() => {
    metro.start();
    return () => metro.stop();
  }, [metro]);

  // Pause when the tab is hidden so audio and visuals don't race ahead.
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) transport.pause();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [transport]);

  const api = useMemo(
    () => ({
      play: (countIn = 0) => {
        if (prefs.metronome || prefs.speak) metro.ensure();
        metro.resync();
        transport.play(countIn);
      },
      pause: () => transport.pause(),
      toggle: () => {
        if (prefs.metronome || prefs.speak) metro.ensure();
        metro.resync();
        transport.toggle();
      },
      seek: (b: number) => {
        metro.resync();
        transport.seek(b);
      },
      restart: () => {
        metro.resync();
        transport.restart();
      },
      setBpm: (bpm: number) => setPrefs({ bpm }),
      setSpeed: (s: number) => transport.setSpeed(s),
      setLoop: (l: boolean) => transport.setLoop(l),
      setRange: (r: { start: number; end: number } | null) => transport.setRange(r),
      enableAudio: () => metro.ensure(),
      announce: (t: string) => metro.announce(t),
    }),
    [transport, metro, prefs.metronome, prefs.speak, setPrefs],
  );

  return { state, transport, metro, ...api };
}
