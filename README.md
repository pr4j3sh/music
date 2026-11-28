# music

creating beats using [strudel](https://strudel.cc/)

a website where every track is a **program** — the Strudel source is the score, played live in your browser. a skeuomorphic 1970s hi-fi console: turntable, phosphor CRT, nixie counter, LED ladder meters — all in a strict 100vh × 100vw bento grid.

![stack](https://img.shields.io/badge/stack-vite%20%C2%B7%20react%20%C2%B7%20tailwind%20v4%20%C2%B7%20%40strudel%2Fweb-e3b23c?style=flat-square)

## run it

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production bundle → dist/
npm run preview  # serve the production build
```

## ui tour

- **bento grid, strict 100vh × 100vw** — every element lives in its own cell, separated by 2px hairline seams.
- **the cells are the design statement** — brushed-metal nameplate masthead · grooved TRACKS column with brass position pin · platter turntable with a tonearm that *drops onto the record when you press play* · phosphor CRT running the code (scanlines, vignette, power LED) · PROGRAM BUS twin LED ladder meters · CYCLES nixie counter with phase bar · engraved brass `SD-12` tempo plate · `SIGNAL` jewel lamp · engraved `pr4j3sh` plate · `SOURCE` brass GitHub button.
- **control deck** — sculpted gold transport domes (`PREV` · `PLAY/PAUSE` · `NEXT`), a **draggable rotary volume knob** (drag vertical, arrow keys, double-click = mute), and a metal-bat `MUTE` lever.
- **keyboard** — `space` play/pause · `←`/`→` switch · `M` mute · `T` tracks · `C` code. collapse states persist.
- **top links folded into cells** — [pr4j3sh.github.io/pr4j3sh](https://pr4j3sh.github.io/pr4j3sh/) (engraved plate) · [source on GitHub](https://github.com/pr4j3sh/music) (brass pinstripe button) · `AGPL-3.0` etched in the corner.
- **keyboard** — `space` play/pause · `←`/`→` switch · `M` mute · `T` tracks · `C` code.

## adding a track

drop a folder into `src/tracks/<slug>/`:

```
src/tracks/my-beat/
  index.js    # the Strudel code (required) — setcpm(), note(), sound(), …
  meta.json   # optional: { "title", "author", "description", "tags": [] }
  media/      # optional: samples for samples({ … }, url)
```

that's it — no manifest, no imports to edit. vite's `import.meta.glob` discovers it at build time and it appears in the list.

## sounds

what plays, and where it comes from:

| sound | source |
| --- | --- |
| built-in synths (`sawtooth`, `square`, `triangle`, `sine`, `sbd`, `supersaw`, `bytebeat`) | bundled with `@strudel/webaudio` / superdough |
| `.sound("piano")` | **Salamander Grand Piano V3** (Alexander Holm, CC-BY 3.0), self-hosted in `public/samples/piano/` — see [NOTICE](NOTICE) |
| `gm_*` GM instruments (`gm_piano`, `gm_violin`, …) | GM soundfonts, streamed lazily on first trigger from `felixroos.github.io/webaudiofontdata` via `@strudel/soundfonts` |

none of this is optional: a bare `initStrudel()` registers only the built-in synths, everything else is silent (with just a `sound not loaded` console warning). `src/lib/engine.ts` prebakes both banks above.

### samples

two reliable options for track-specific samples:

1. **remote packs** (simplest, works out of the box):
   ```js
   samples('github:tidalcycles/dirt-samples');
   s("bd sd, hh*8");
   ```
2. **local files**: put them in `public/samples/` and reference the absolute path — vite copies `public/` verbatim:
   ```js
   samples({ myloop: '/samples/my-loop.wav' });
   sound("myloop");
   ```
   files placed in a track's `media/` folder are also bundled and exposed on `Track.media` (`src/lib/tracks.ts`) if you prefer wiring them up yourself.

## how it works

- `@strudel/web` (pinned) is initialized lazily on first play; `repl.evaluate(code)` compiles & runs a track, replacing whatever was playing.
- the UI is Tailwind v4 (CSS-first config in `src/index.css` `@theme`) — utilities in JSX; only genuinely non-utility CSS (Shiki gutters, volume slider chrome, grain overlay) remains hand-written.
- the engine prebakes its sound banks (see "Sounds" below) — without this step, only a few built-in synths would produce audio.
- pause/resume freeze the live scheduler (position preserved); stop resets the clock.
- volume is a master `GainNode` between superdough and your speakers (`getSuperdoughAudioController().output.destinationGain`).
- code is highlighted with [shiki](https://shiki.style/), read-only, with copy + "open in strudel.cc" buttons.
- the engine taps an `AnalyserNode` off the master chain to drive the PROGRAM BUS LED ladder meters.
- collapse states persist in `localStorage`.
- keyboard: `space` play/pause · `←`/`→` prev/next · `M` mute.

## license

Strudel is [AGPL-3.0](LICENSE), so this project is too — if you deploy or fork it, keep it open source and offer the source to your users (§13).
