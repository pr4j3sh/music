import { usePlayer } from '../context/PlayerContext';
import Screw from './skeuo/Screw';

/** MASTHEAD — engraved nameplate for the site. */
export default function Masthead() {
  const { trackCount } = usePlayer();

  return (
    <div className="plate relative flex flex-col items-center justify-center h-full min-h-0 overflow-hidden select-none">
      <Screw slot={25} className="left-2.5 top-2.5" />
      <Screw slot={70} className="right-2.5 top-2.5" />
      <Screw slot={43} className="left-2.5 bottom-2.5" />
      <Screw slot={84} className="right-2.5 bottom-2.5" />

      {/* engraved horizontal groove lines, like a milled nameplate */}
      <div className="absolute inset-x-0 top-[22%] h-px bg-black/60 shadow-[0_1px_0_rgba(255,255,255,0.06)]" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-[22%] h-px bg-black/60 shadow-[0_1px_0_rgba(255,255,255,0.06)]" aria-hidden="true" />

      <div className="flex flex-col items-center leading-none">
        <span className="font-mono text-[0.52rem] tracking-[0.52em] text-[#8f8b7e] mb-2.5 [text-shadow:0_-1px_1px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.06)]">
          EST. MMXXVI
        </span>
        <h1
          className="font-display text-[clamp(3rem,5.6vw,4.4rem)] text-[#d8d2c2] tracking-[0.01em] leading-[0.95]"
          style={{ textShadow: '0 -2px 2px rgba(0,0,0,0.85), 0 2px 1px rgba(255,255,255,0.09), 0 0 44px rgba(227,178,60,0.13)' }}
        >
          music
        </h1>
        <span className="font-mono text-[0.55rem] tracking-[0.4em] text-gold/80 mt-3 [text-shadow:0_0_12px_rgba(227,178,60,0.35)]">
          STRUDEL BEATS
        </span>
        <span className="font-mono text-[0.44rem] tracking-[0.3em] text-dim mt-1.5">
          LIVE-CODED · {String(trackCount).padStart(2, '0')} TRACKS
        </span>
      </div>
    </div>
  );
}
