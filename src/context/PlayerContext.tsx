import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { tracks } from '../lib/tracks';
import type { Track } from '../lib/tracks';
import * as engine from '../lib/engine';

export type PlayerStatus = 'stopped' | 'playing' | 'paused';

export interface PlayerContextValue {
  track: Track | null;
  trackIndex: number;
  trackCount: number;
  status: PlayerStatus;
  volume: number; // 0..1 (persisted logical level; mute is separate)
  muted: boolean;
  error: string | null;
  tracksOpen: boolean;
  codeCollapsed: boolean;
  toggleTracks: () => void;
  setTracksOpen: (open: boolean) => void;
  toggleCode: () => void;
  playTrack: (slug: string) => Promise<void>;
  toggle: () => Promise<void>;
  next: () => Promise<void>;
  prev: () => Promise<void>;
  setVolume: (value: number) => void;
  toggleMute: () => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

function readStoredBool(key: string, fallback: boolean): boolean {
  try {
    const value = window.localStorage.getItem(key);
    return value == null ? fallback : value === '1';
  } catch {
    return fallback;
  }
}

function writeStoredBool(key: string, value: boolean): void {
  try {
    window.localStorage.setItem(key, value ? '1' : '0');
  } catch {
    // Storage unavailable — ignore.
  }
}

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within <PlayerProvider>');
  return ctx;
}

function errorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  return String(e);
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentSlug, setCurrentSlug] = useState<string | null>(tracks[0]?.slug ?? null);
  const [status, setStatus] = useState<PlayerStatus>('stopped');
  const [volume, setVolumeState] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracksOpen, setTracksOpenState] = useState(() => readStoredBool('music.tracksOpen', true));
  const [codeCollapsed, setCodeCollapsedState] = useState(() => readStoredBool('music.codeCollapsed', false));

  const trackIndex = useMemo(
    () => Math.max(0, tracks.findIndex((t) => t.slug === currentSlug)),
    [currentSlug],
  );
  const track = tracks[trackIndex] ?? null;

  // Keep latest values for async callbacks without re-creating them.
  const statusRef = useRef(status);
  const trackRef = useRef(track);
  statusRef.current = status;
  trackRef.current = track;

  const playTrack = useCallback(async (slug: string) => {
    const target = tracks.find((t) => t.slug === slug);
    if (!target) return;
    setCurrentSlug(slug);
    setError(null);
    try {
      await engine.playCode(target.code);
      setStatus('playing');
    } catch (e) {
      setError(errorMessage(e));
      setStatus('stopped');
    }
  }, []);

  const toggle = useCallback(async () => {
    const current = trackRef.current;
    if (!current) return;
    setError(null);
    try {
      if (statusRef.current === 'playing') {
        await engine.pause();
        setStatus('paused');
      } else if (statusRef.current === 'paused') {
        await engine.resume();
        setStatus('playing');
      } else {
        await engine.playCode(current.code);
        setStatus('playing');
      }
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  const step = useCallback(
    async (direction: 1 | -1) => {
      if (tracks.length === 0) return;
      const nextIndex = (trackIndex + direction + tracks.length) % tracks.length;
      await playTrack(tracks[nextIndex].slug);
    },
    [trackIndex, playTrack],
  );

  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  const setVolume = useCallback((value: number) => {
    const v = Math.min(1, Math.max(0, value));
    setVolumeState(v);
    // Dragging the slider is an explicit intent to hear audio — unmute.
    setMuted(false);
    void engine.setMasterVolume(v);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const nextMuted = !m;
      void engine.setMasterVolume(nextMuted ? 0 : volume);
      return nextMuted;
    });
  }, [volume]);

  const setTracksOpen = useCallback((open: boolean) => {
    setTracksOpenState(open);
    writeStoredBool('music.tracksOpen', open);
  }, []);
  const toggleTracks = useCallback(() => {
    setTracksOpenState((v) => {
      writeStoredBool('music.tracksOpen', !v);
      return !v;
    });
  }, []);
  const toggleCode = useCallback(() => {
    setCodeCollapsedState((v) => {
      writeStoredBool('music.codeCollapsed', !v);
      return !v;
    });
  }, []);

  // Keyboard shortcuts: space = play/pause, ←/→ = prev/next, m = mute, t = tracks, c = code, esc closes.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      switch (e.code) {
        case 'Space':
          e.preventDefault();
          void toggle();
          break;
        case 'ArrowRight':
          e.preventDefault();
          void next();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          void prev();
          break;
        case 'KeyM':
          toggleMute();
          break;
        case 'KeyT':
          toggleTracks();
          break;
        case 'KeyC':
          toggleCode();
          break;
        case 'Escape':
          setTracksOpen(false);
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggle, next, prev, toggleMute, toggleTracks, toggleCode, setTracksOpen]);

  const value: PlayerContextValue = {
    track,
    trackIndex,
    trackCount: tracks.length,
    status,
    volume,
    muted,
    error,
    tracksOpen,
    codeCollapsed,
    toggleTracks,
    setTracksOpen,
    toggleCode,
    playTrack,
    toggle,
    next,
    prev,
    setVolume,
    toggleMute,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}
