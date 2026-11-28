import { useEffect, useState } from 'react';
import { cycleNow } from '../../lib/engine';
import { usePlayer } from '../../context/PlayerContext';
import Screw from './Screw';

/**
 * CYCLES — a three-digit nixie-style counter with a phase progress bar,
 * glowing amber-orange on dark glass.
 */
export default function NixieCounter() {
  const { status } = usePlayer();
  const [digits, setDigits] = useState('000');
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (status !== 'playing') {
      if (status === 'stopped') {
        setDigits('000');
        setPhase(0);
      }
      return;
    }
    let raf = 0;
    let lastText = '';
    const tick = () => {
      raf = requestAnimationFrame(tick);
      void cycleNow().then((c) => {
        if (c == null) return;
        const whole = Math.floor(c);
        const next = String(Math.max(0, whole) % 1000).padStart(3, '0');
        if (next !== lastText) {
          lastText = next;
          setDigits(next);
        }
        setPhase(c - whole);
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status]);

  return (
    <div
      className="plate relative flex flex-col items-center justify-center h-full min-h-0 select-none px-3 py-2 gap-1.5"
      aria-label={`Cycle counter: ${digits}`}
    >
      <Screw slot={12} className="left-2 top-2 scale-90" />
      <Screw slot={70} className="right-2 top-2 scale-90" />
      <Screw slot={44} className="left-2 bottom-2 scale-90" />
      <Screw slot={83} className="right-2 bottom-2 scale-90" />

      <div
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md"
        style={{
          background: 'linear-gradient(180deg, #0a0908, #131009 60%, #0a0908)',
          boxShadow:
            'inset 0 2px 6px rgba(0,0,0,0.95), inset 0 -1px 2px rgba(255,180,80,0.06), 0 1px 0 rgba(255,255,255,0.04)',
        }}
      >
        {digits.split('').map((d, i) => (
          <span key={i} className="nixie-digit">{d}</span>
        ))}
      </div>

      {/* phase bar */}
      <div className="w-full max-w-[130px] h-[3px] rounded-full bg-black/70 overflow-hidden shadow-[inset_0_1px_2px_rgba(0,0,0,0.9)]">
        <div
          className="h-full rounded-full bg-[linear-gradient(90deg,#7a3c08,#ff9b3d,#ffd98a)]"
          style={{ width: `${(phase * 100).toFixed(1)}%`, boxShadow: '0 0 6px rgba(255,155,61,0.7)' }}
        />
      </div>

      <div className="font-mono text-[0.48rem] tracking-[0.4em] text-[#8a6a3a]">CYCLES</div>
    </div>
  );
}
