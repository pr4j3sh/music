import { usePlayer } from '../context/PlayerContext';
import Screw from './skeuo/Screw';

/** SIGNAL cell — jewel "signal present" lamp + track number. */
export default function LiveCell() {
  const { trackIndex, trackCount, status } = usePlayer();
  const live = status === 'playing';
  const paused = status === 'paused';

  return (
    <div className="plate relative flex flex-col items-center justify-center h-full min-h-0 gap-2 select-none px-2">
      <Screw slot={33} className="left-2 top-2 scale-90" />
      <Screw slot={71} className="right-2 top-2 scale-90" />
      <Screw slot={52} className="left-2 bottom-2 scale-90" />
      <Screw slot={9} className="right-2 bottom-2 scale-90" />

      {/* jewel lens lamp */}
      <div className="relative w-16 h-16 grid place-items-center">
        {/* bezel */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle at 38% 32%, #4c4c52, #22222a 60%, #0d0d10)',
            boxShadow: 'inset 0 2px 3px rgba(255,255,255,0.22), inset 0 -3px 6px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.7)',
          }}
        />
        <div
          className={`relative w-11 h-11 rounded-full transition-all duration-700 ${live ? 'animate-live-pulse' : ''}`}
          style={{
            background: live
              ? 'radial-gradient(circle at 38% 32%, #ff9d6b 0%, #ff5340 38%, #b3241a 78%, #5d0f08 100%)'
              : paused
                ? 'radial-gradient(circle at 38% 32%, #f6c96b 0%, #a87c22 55%, #4a360c 100%)'
                : 'radial-gradient(circle at 38% 32%, #40222c 0%, #260f14 60%, #140608 100%)',
            boxShadow: live
              ? '0 0 26px rgba(255,83,64,0.75), 0 0 60px rgba(255,83,64,0.4), inset 0 -4px 6px rgba(0,0,0,0.45), inset 0 3px 3px rgba(255,255,255,0.4)'
              : paused
                ? '0 0 12px rgba(232,196,89,0.35), inset 0 -4px 6px rgba(0,0,0,0.5), inset 0 3px 3px rgba(255,255,255,0.25)'
                : 'inset 0 -4px 6px rgba(0,0,0,0.6), inset 0 3px 3px rgba(255,255,255,0.08)',
          }}
        />
        {/* specular dot on the lens */}
        <div className="absolute top-[17px] left-[26px] w-3.5 h-2 rounded-[50%] bg-white/40 blur-[2px]" aria-hidden="true" />
      </div>

      <div className="text-center leading-none">
        <div className="font-mono text-[0.52rem] tracking-[0.4em] text-dim">{live ? 'SIGNAL' : 'NO SIGNAL'}</div>
        <div className="font-display text-2xl text-[#d8d2c2] mt-1.5 [text-shadow:0_-1px_1px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.08)]">
          No. {String(trackIndex + 1).padStart(2, '0')}<span className="text-dim text-base">/{String(trackCount).padStart(2, '0')}</span>
        </div>
      </div>
    </div>
  );
}
