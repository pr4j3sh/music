// @strudel/web ships no type declarations. These cover only what this app uses.
declare module '@strudel/web' {
  export interface StrudelRepl {
    scheduler: {
      now: () => number;
      cps: number;
      start: () => Promise<void>;
      stop: () => void;
      pause: () => void;
      setCps: (value: number) => void;
    };
    evaluate: (code: string, autostart?: boolean, reset?: boolean) => Promise<unknown>;
    start: () => Promise<void>;
    stop: () => void;
    pause: () => void;
    state: { value: { activeCode?: string; evalError?: Error } };
  }

  export function initStrudel(options?: Record<string, unknown>): Promise<StrudelRepl>;
  export function evaluate(code: string, autostart?: boolean): Promise<unknown>;
  export function hush(): void;
  export function getAudioContext(): AudioContext;
  export function getSuperdoughAudioController(): {
    output: {
      destinationGain: GainNode;
    };
  };
  export function processSampleMap(
    map: Record<string, unknown>,
    callback: (name: string, value: unknown) => void,
    base?: string,
  ): void;
  export function registerSampleSource(name: string, samples: unknown, options?: { prebake?: boolean; tag?: string }): void;
  export function noteToMidi(x: any): number;
  export function freqToMidi(x: any): number;
  export function registerSound(name: string, onTrigger: (time: number, value: any, onended: () => void) => any, data?: Record<string, unknown>): void;
  export function getSoundIndex(n: any, length: number): number;
  export function getADSRValues(values: any): [number, number, number, number];
  export function getParamADSR(param: any, attack: number, decay: number, sustain: number, release: number, min: number, max: number, time: number, holdEnd: number, curve?: string): void;
  export function getPitchEnvelope(detune: any, value: any, time: number, holdEnd: number): void;
  export function getVibratoOscillator(detune: any, value: any, time: number): any;
  export function onceEnded(node: any, callback: () => void): void;
  export function releaseAudioNode(node: any): void;
}
