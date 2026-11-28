import { useCallback, useEffect, useRef } from 'react';

interface KnobProps {
  value: number; // 0..1
  onChange: (value: number) => void;
  onToggleMute?: () => void;
  muted: boolean;
  label?: string;
}

const MIN_ANGLE = -135;
const MAX_ANGLE = 135;
const RANGE = MAX_ANGLE - MIN_ANGLE;

/**
 * Rotary volume knob — skeuomorphic, draggable.
 * Vertical drag adjusts value (standard for audio knobs); keyboard: ←/→/↑/↓, Home/End.
 * Double-click toggles mute.
 */
export default function Knob({ value, onChange, onToggleMute, muted, label = 'VOLUME' }: KnobProps) {
  const knobRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{ startY: number; startValue: number } | null>(null);

  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      dragState.current = { startY: e.clientY, startValue: value };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    },
    [value],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragState.current) return;
      const dy = dragState.current.startY - e.clientY; // drag up = louder
      onChange(clamp01(dragState.current.startValue + dy / 140));
    },
    [onChange],
  );

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    dragState.current = null;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // already released
    }
  }, []);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const step = e.shiftKey ? 0.1 : 0.04;
      switch (e.key) {
        case 'ArrowUp':
        case 'ArrowRight':
          e.preventDefault();
          onChange(clamp01(value + step));
          break;
        case 'ArrowDown':
        case 'ArrowLeft':
          e.preventDefault();
          onChange(clamp01(value - step));
          break;
        case 'Home':
          e.preventDefault();
          onChange(0);
          break;
        case 'End':
          e.preventDefault();
          onChange(1);
          break;
      }
    },
    [onChange, value],
  );

  const angle = MIN_ANGLE + value * RANGE;

  // disconnect drag if pointer leaves window mid-drag
  useEffect(() => {
    const clear = () => {
      dragState.current = null;
    };
    window.addEventListener('pointercancel', clear);
    return () => window.removeEventListener('pointercancel', clear);
  }, []);

  return (
    <div className="flex flex-col items-center select-none">
      <div
        ref={knobRef}
        role="slider"
        tabIndex={0}
        aria-label="Volume"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round((muted ? 0 : value) * 100)}
        aria-valuetext={`${Math.round((muted ? 0 : value) * 100)} percent${muted ? ', muted' : ''}`}
        className="relative outline-none focus-visible:ring-2 focus-visible:ring-gold/70 rounded-full touch-none cursor-ns-resize"
        style={{ width: 148, height: 148 }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={onToggleMute}
        onKeyDown={onKeyDown}
      >
        {/* tick ring */}
        <svg viewBox="0 0 148 148" className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 28 }, (_, i) => {
            const t = i / 27;
            const a = (MIN_ANGLE + t * RANGE) * (Math.PI / 180);
            const r1 = 62;
            const r2 = t % 4 === 0 ? 72 : 68;
            const x1 = 74 + Math.sin(a) * r1;
            const y1 = 74 - Math.cos(a) * r1;
            const x2 = 74 + Math.sin(a) * r2;
            const y2 = 74 - Math.cos(a) * r2;
            const major = t % 4 === 0;
            return (
              <line
                key={i}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={major ? 'rgba(236,231,221,0.4)' : 'rgba(236,231,221,0.18)'}
                strokeWidth={major ? 2.2 : 1.4}
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {/* knob body */}
        <div
          className="absolute inset-[18px] rounded-full"
          style={{
            background:
              'radial-gradient(circle at 34% 30%, #3d3d43 0%, #26262b 38%, #17171b 72%, #101013 100%)',
            boxShadow:
              '0 14px 28px rgba(0,0,0,0.65), inset 0 2px 3px rgba(255,255,255,0.16), inset 0 -6px 12px rgba(0,0,0,0.7), 0 0 0 1px rgba(0,0,0,0.9)',
          }}
        >
          {/* knurled outer ring */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                'repeating-conic-gradient(from 0deg, rgba(255,255,255,0.075) 0deg 3deg, rgba(0,0,0,0.28) 3deg 6deg)',
              maskImage: 'radial-gradient(circle, transparent 62%, black 63%)',
              WebkitMaskImage: 'radial-gradient(circle, transparent 62%, black 63%)',
            }}
          />
          {/* inner cap */}
          <div
            className="absolute inset-[13px] rounded-full"
            style={{
              background: 'radial-gradient(circle at 38% 32%, #2c2c31, #151519 85%)',
              boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.12), inset 0 -3px 6px rgba(0,0,0,0.6)',
            }}
          >
            {/* pointer dot — rotates with value */}
            <div className="absolute inset-0" style={{ transform: `rotate(${angle}deg)` }}>
              <div
                className="absolute left-1/2 top-[9%] w-[7px] h-[16px] -translate-x-1/2 rounded-full"
                style={{
                  background: muted ? '#5a4630' : '#e3b23c',
                  boxShadow: muted ? 'none' : '0 0 8px rgba(227,178,60,0.85), 0 0 2px rgba(255,233,173,0.9)',
                }}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="mt-2 font-mono text-[0.58rem] tracking-[0.34em] text-dim select-none">{label}</div>
      <div className="mt-0.5 font-mono text-[0.52rem] tracking-[0.18em] text-dim/70 select-none">
        {muted ? 'MUTED' : `${Math.round(value * 100)}`}
      </div>
    </div>
  );
}
