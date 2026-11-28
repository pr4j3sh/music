/**
 * Thin wrapper around @strudel/web.
 *
 * - @strudel/web is imported dynamically so the UI paints before the
 *   (large) audio engine finishes downloading.
 * - initStrudel() is lazy (first play) — browsers require a user gesture.
 * - pause/resume uses the live scheduler, so position is preserved.
 * - stop() resets the clock; pressing play re-evaluates the track from cycle 0.
 * - volume is a master GainNode between superdough and the speakers.
 */
import type { StrudelRepl } from '@strudel/web';

type WebModule = typeof import('@strudel/web');

let webModulePromise: Promise<WebModule> | null = null;
let replPromise: Promise<StrudelRepl> | null = null;
let lastVolume = 0.8;
let analyser: AnalyserNode | null = null;

function loadWeb(): Promise<WebModule> {
  if (!webModulePromise) webModulePromise = import('@strudel/web');
  return webModulePromise;
}

/**
 * A bare initStrudel() registers only a handful of built-in synths
 * (saw/square/triangle/sine, sbd, supersaw, bytebeat) — everything else,
 * including "piano", silently produces no sound. Mirror the upstream REPL's
 * prebake: GM soundfonts + the self-hosted Salamander piano bank.
 */
import { registerSoundfonts } from './soundfonts';

async function prebake(): Promise<void> {
  const web = await loadWeb();

  // GM soundfonts (gm_piano etc), registered into @strudel/web's own engine.
  // Fonts themselves lazy-load on first trigger (≈1 MB each, cached).
  registerSoundfonts(web);

  // Salamander Grand Piano bank (CC-BY, see NOTICE) — self-hosted.
  const piano = await fetch('/samples/piano/piano.json').then((r) => {
    if (!r.ok) throw new Error(`failed to load piano.json: ${r.status}`);
    return r.json();
  });
  web.processSampleMap(piano, (name, value) => {
    web.registerSampleSource(name, value, { prebake: true });
  });
}

export function getRepl(): Promise<StrudelRepl> {
  if (!replPromise) {
    replPromise = loadWeb().then((web) => web.initStrudel({ prebake }));
  }
  return replPromise;
}

async function applyVolume(v: number): Promise<void> {
  try {
    const web = await loadWeb();
    const ctx = web.getAudioContext();
    const controller = web.getSuperdoughAudioController();
    controller.output.destinationGain.gain.setTargetAtTime(v, ctx.currentTime, 0.03);
  } catch {
    // Engine not ready yet — lastVolume is re-applied on next play.
  }
}

/** Insert (once) an analyser between superdough's master gain and the speakers. */
function ensureAnalyser(web: WebModule): void {
  if (analyser) return;
  try {
    const ctx = web.getAudioContext();
    const controller = web.getSuperdoughAudioController();
    const gain = controller.output.destinationGain;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.82;
    analyser.minDecibels = -82;
    analyser.maxDecibels = -12;
    gain.disconnect();
    gain.connect(analyser);
    analyser.connect(ctx.destination);
  } catch {
    // Non-fatal — visualizer just won't light up.
    analyser = null;
  }
}

/** Live FFT of the master output, or null before audio is initialized. */
export function getAnalyser(): AnalyserNode | null {
  return analyser;
}

/** Call from a user gesture. Resolves once the AudioContext is running. */
export async function ensureAudio(): Promise<StrudelRepl> {
  const [web, repl] = await Promise.all([loadWeb(), getRepl()]);
  try {
    const ctx = web.getAudioContext();
    if (ctx.state !== 'running') await ctx.resume();
  } catch {
    // Non-fatal: some browsers report state before the context exists.
  }
  await applyVolume(lastVolume);
  ensureAnalyser(web);
  return repl;
}

/** hush previous pattern(s), then evaluate the given code from the top. */
export async function playCode(code: string): Promise<void> {
  const repl = await ensureAudio();
  await repl.evaluate(code);
}

/** Freeze the scheduler — keeps the current cycle position. */
export async function pause(): Promise<void> {
  const repl = await getRepl();
  repl.scheduler.pause();
}

/** Resume a paused scheduler. */
export async function resume(): Promise<void> {
  const repl = await getRepl();
  await repl.scheduler.start();
}

/** Stop playback and reset the clock. */
export async function stop(): Promise<void> {
  const repl = await getRepl();
  repl.scheduler.stop();
}

/** Current cycle position, or null if the engine isn't up yet. */
export async function cycleNow(): Promise<number | null> {
  try {
    const repl = await getRepl();
    return typeof repl.scheduler.now === 'function' ? repl.scheduler.now() : null;
  } catch {
    return null;
  }
}

/** Master volume, 0..1. Smoothly ramped. */
export async function setMasterVolume(value: number): Promise<void> {
  lastVolume = Math.min(1, Math.max(0, value));
  await applyVolume(lastVolume);
}
