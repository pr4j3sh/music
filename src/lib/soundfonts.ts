/**
 * General MIDI soundfonts for strudel.
 *
 * Port of @strudel/soundfonts' fontloader.mjs (AGPL-3.0-or-later,
 * © Strudel authors — https://codeberg.org/uzu/strudel), wired to
 * `@strudel/web`'s own exports instead of the npm `superdough` package.
 * The npm package registers into a *different* inlined audio engine than
 * the one `@strudel/web` uses, so `gm_*` sounds would silently never
 * trigger. See NOTICE for soundfont attribution.
 *
 * Fonts stream lazily from webaudiofontdata on first trigger (≈1 MB each,
 * cached per pitch+note in memory), same as upstream.
 */
import gm from './gm-fonts';

// Injected by the engine so this module stays out of the initial bundle.
export type StrudelWeb = typeof import('@strudel/web');

let soundfontUrl = 'https://felixroos.github.io/webaudiofontdata/sound';

export function setSoundfontUrl(value: string): void {
  soundfontUrl = value;
}

const loadCache = new Map<string, Promise<unknown>>();

async function loadFont(name: string): Promise<unknown> {
  const cached = loadCache.get(name);
  if (cached) return cached;
  const load = async () => {
    const url = `${soundfontUrl}/${name}.js`;
    const preset = await fetch(url).then((res) => {
      if (!res.ok) throw new Error(`could not load soundfont ${name}: ${res.status}`);
      return res.text();
    });
    const [, data] = preset.split('={');
    // webaudiofontdata ships fonts as `var x = { ... }`; eval is how upstream parses them.
    return (0, eval)('{' + data);
  };
  const promise = load();
  loadCache.set(name, promise);
  return promise;
}

interface MidiLikeValue {
  note?: string | number;
  freq?: number;
}
interface EnvelopeValue {
  note?: string | number;
  freq?: number;
  attack?: number;
  decay?: number;
  sustain?: number;
  release?: number;
  duration: number;
  n?: number;
  [key: string]: unknown;
}
interface Zone {
  keyRangeLow: number;
  keyRangeHigh: number;
  originalPitch: number;
  coarseTune: number;
  fineTune: number;
  loopStart: number;
  loopEnd: number;
  sampleRate: number;
  sample?: string;
  file?: string;
}
interface Preset extends Array<Zone> {}

function findZone(preset: Preset, pitch: number): Zone | undefined {
  return preset.find((zone) => zone.keyRangeLow <= pitch && zone.keyRangeHigh + 1 >= pitch);
}

async function getBuffer(zone: Zone, audioContext: AudioContext): Promise<AudioBuffer | undefined> {
  if (zone.sample) {
    const decoded = atob(zone.sample);
    const buffer = audioContext.createBuffer(1, decoded.length / 2, zone.sampleRate);
    const float32Array = buffer.getChannelData(0);
    for (let i = 0; i < decoded.length / 2; i++) {
      let b1 = decoded.charCodeAt(i * 2);
      let b2 = decoded.charCodeAt(i * 2 + 1);
      if (b1 < 0) b1 = 256 + b1;
      if (b2 < 0) b2 = 256 + b2;
      let n = b2 * 256 + b1;
      if (n >= 65536 / 2) n = n - 65536;
      float32Array[i] = n / 65536.0;
    }
    return buffer;
  }
  if (zone.file) {
    const datalen = zone.file.length;
    const arraybuffer = new ArrayBuffer(datalen);
    const view = new Uint8Array(arraybuffer);
    const decoded = atob(zone.file);
    for (let i = 0; i < decoded.length; i++) view[i] = decoded.charCodeAt(i);
    return new Promise((resolve, reject) =>
      audioContext.decodeAudioData(arraybuffer, resolve, () => reject(new Error(`failed to decode soundfont zone at pitch ${zone.keyRangeLow}–${zone.keyRangeHigh}`))),
    );
  }
}

const bufferCache = new Map<string, Promise<{ buffer: AudioBuffer; zone: Zone }>>();

async function getFontBufferSource(
  w: StrudelWeb,
  name: string,
  value: MidiLikeValue,
  ac: AudioContext,
): Promise<AudioBufferSourceNode> {
  let midi: number;
  const { note = 'c3', freq } = value;
  if (freq) midi = w.freqToMidi(freq);
  else if (typeof note === 'string') midi = w.noteToMidi(note);
  else midi = note;

  const key = `${name}:::${midi}`;
  let pending = bufferCache.get(key);
  if (!pending) {
    pending = (async () => {
      const preset = (await loadFont(name)) as Preset | undefined;
      if (!preset) throw new Error(`could not load soundfont ${name}`);
      const zone = findZone(preset, midi);
      if (!zone) throw new Error(`no soundfont zone found for preset ${name}, pitch ${midi}`);
      const buffer = await getBuffer(zone, ac);
      if (!buffer) throw new Error(`no soundfont buffer found for preset ${name}, pitch: ${midi}`);
      return { buffer, zone };
    })();
    bufferCache.set(key, pending);
  }
  const { buffer, zone } = await pending;

  const src = ac.createBufferSource();
  src.buffer = buffer;
  const baseDetune = zone.originalPitch - 100.0 * zone.coarseTune - zone.fineTune;
  src.playbackRate.value = Math.pow(2, (100.0 * midi - baseDetune) / 1200.0);
  const loop = zone.loopStart > 1 && zone.loopStart < zone.loopEnd;
  if (loop) {
    src.loop = true;
    src.loopStart = zone.loopStart / zone.sampleRate;
    src.loopEnd = zone.loopEnd / zone.sampleRate;
  }
  return src;
}

export function registerSoundfonts(w: StrudelWeb): void {
  Object.entries(gm).forEach(([name, fonts]) => {
    w.registerSound(
      name,
      async (time: number, value: EnvelopeValue, onended: () => void) => {
        const [attack, decay, sustain, release] = w.getADSRValues([
          value.attack,
          value.decay,
          value.sustain,
          value.release,
        ]);
        const { duration } = value;
        const n = w.getSoundIndex(value.n, fonts.length);
        const font = fonts[n];
        const ctx = w.getAudioContext();
        const bufferSource = await getFontBufferSource(w, font, value, ctx);
        bufferSource.start(time);
        const envGain = ctx.createGain();
        const node = bufferSource.connect(envGain) as GainNode;
        const holdEnd = time + duration;
        w.getParamADSR(node.gain, attack, decay, sustain, release, 0, 0.3, time, holdEnd, 'linear');
        const envEnd = holdEnd + release + 0.01;

        const vibratoHandle = w.getVibratoOscillator(bufferSource.detune, value, time);
        w.getPitchEnvelope(bufferSource.detune, value, time, holdEnd);

        bufferSource.stop(envEnd);
        const stop = () => {};
        w.onceEnded(bufferSource, () => {
          w.releaseAudioNode(bufferSource);
          vibratoHandle?.stop();
          onended();
        });
        return { node, stop, nodes: { source: [bufferSource], ...vibratoHandle?.nodes } };
      },
      { type: 'soundfont', prebake: true, fonts },
    );
  });
}
