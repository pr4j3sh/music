import { useEffect, useRef } from 'react';
import { getAnalyser } from '../../lib/engine';
import { usePlayer } from '../../context/PlayerContext';

const SEGMENTS = 17;

/**
 * PROGRAM BUS — twin LED ladder meters (L/R), 1970s console style.
 * Fed from the master analyser; right channel is driven with a slight
 * phase offset for a richer stereo picture.
 */
export default function LedLadder() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { status } = usePlayer();
  const statusRef = useRef(status);
  statusRef.current = status;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const freq = new Uint8Array(128);
    let levelL = 0, levelR = 0, peakL = 0, peakR = 0;
    let peakTL = 0, peakTR = 0;
    let phase = 0;

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      ctx2d.clearRect(0, 0, w, h);

      const analyser = getAnalyser();
      const active = statusRef.current === 'playing' && analyser;
      if (active) analyser.getByteFrequencyData(freq);

      // split spectrum: bass+low-mid for body, presence for top segments
      const avg = (from: number, to: number) => {
        let s = 0;
        for (let i = from; i < to; i++) s += freq[i];
        return s / ((to - from) * 255);
      };
      phase += dt * 7;
      const wobble = (Math.sin(phase) * 0.5 + 0.5) * 0.18 + 0.82;
      const targetL = active ? Math.min(1, avg(1, 24) * 1.7 + avg(24, 60) * 0.5) : 0;
      const targetR = active ? Math.min(1, (avg(1, 24) * 1.7 + avg(24, 60) * 0.5) * wobble + avg(60, 90) * 0.2) : 0;

      levelL += (targetL - levelL) * (targetL > levelL ? 0.5 : 0.08);
      levelR += (targetR - levelR) * (targetR > levelR ? 0.5 : 0.08);

      // peak hold ~0.9s then slow falloff
      peakTL += dt; peakTR += dt;
      if (levelL >= peakL || peakTL > 0.9) { if (levelL >= peakL) peakTL = 0; peakL = levelL >= peakL ? levelL : Math.max(0, peakL - dt * 0.35); }
      if (levelR >= peakR || peakTR > 0.9) { if (levelR >= peakR) peakTR = 0; peakR = levelR >= peakR ? levelR : Math.max(0, peakR - dt * 0.35); }

      drawMeter(ctx2d, w, h, 0, levelL, peakL);
      drawMeter(ctx2d, w, h, 1, levelR, peakR);
    };

    function segColor(i: number, lit: boolean): string {
      if (!lit) return 'rgba(38, 38, 44, 1)';
      if (i < 11) return '#39d353';
      if (i < 14) return '#ffb340';
      return '#ff5340';
    }

    function drawMeter(ctx: CanvasRenderingContext2D, w: number, h: number, col: 0 | 1, level: number, peak: number) {
      const pad = 8;
      const colW = (w - pad * 3) / 2;
      const x = col === 0 ? pad : pad * 2 + colW;
      const segH = (h - pad * 2 - (SEGMENTS - 1) * 2) / SEGMENTS;
      const litCount = Math.floor(level * SEGMENTS);

      // well
      ctx.fillStyle = '#0a0a0c';
      ctx.beginPath();
      ctx.roundRect(x - 4, pad - 4, colW + 8, h - pad * 2 + 8, 8);
      ctx.fill();

      for (let i = 0; i < SEGMENTS; i++) {
        const y = pad + (SEGMENTS - 1 - i) * (segH + 2);
        const lit = i < litCount;
        const isPeak = peak > 0.02 && Math.round(peak * SEGMENTS) - 1 === i && level < peak;
        ctx.fillStyle = isPeak ? '#ffe9ad' : segColor(i, lit);
        ctx.shadowColor = lit || isPeak ? (i >= 14 ? '#ff5340' : i >= 11 ? '#ffb340' : '#39d353') : 'transparent';
        ctx.shadowBlur = lit || isPeak ? 6 : 0;
        ctx.beginPath();
        ctx.roundRect(x, y, colW, segH, 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="relative flex flex-col h-full min-h-0 p-3 select-none" aria-label="Program bus meters">
      <div className="flex items-center justify-between px-1 pb-1.5">
        <span className="font-mono text-[0.5rem] tracking-[0.32em] text-dim">PROGRAM</span>
        <span className="font-mono text-[0.5rem] tracking-[0.32em] text-dim">BUS</span>
      </div>
      <div className="relative flex-1 min-h-0">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />
      </div>
      <div className="flex items-center justify-between px-1 pt-1.5">
        <span className="font-mono text-[0.52rem] tracking-[0.3em] text-dim">L</span>
        <span className="font-mono text-[0.52rem] tracking-[0.3em] text-gold/80">dB</span>
        <span className="font-mono text-[0.52rem] tracking-[0.3em] text-dim">R</span>
      </div>
    </div>
  );
}
