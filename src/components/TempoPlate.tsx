import { usePlayer } from '../context/PlayerContext';

/** Tempo cell — engraved brass plate, tempo parsed from the track source. */
export default function TempoPlate() {
  const { track } = usePlayer();

  const tempo = (() => {
    if (!track) return null;
    const cpmMatch = track.code.match(/\bsetcpm\(\s*([\d.]+)\s*\)/i);
    if (cpmMatch) return Number(cpmMatch[1]);
    const cpsMatch = track.code.match(/\bsetcps\(\s*([\d.]+)\s*\)/i);
    if (cpsMatch) return Number(cpsMatch[1]) * 60;
    return null;
  })();

  return (
    <div className="plate relative flex items-center justify-center h-full min-h-0 p-2 select-none">
      <div
        className="relative flex flex-col items-center justify-center w-full h-full min-h-0 rounded-[6px] px-2"
        style={{
          background:
            'linear-gradient(165deg, #f8d878 0%, #e3b23c 30%, #c1912f 55%, #8f6a1d 80%, #6e4f10 100%)',
          boxShadow:
            'inset 0 1px 1px rgba(255,255,255,0.7), inset 0 -2px 4px rgba(60,40,5,0.65), inset 2px 0 3px rgba(255,255,255,0.28), inset -2px 0 3px rgba(60,40,5,0.4), 0 3px 8px rgba(0,0,0,0.55)',
        }}
      >
        {/* engraved border */}
        <div className="absolute inset-[5px] rounded-[4px] border border-[rgba(60,40,5,0.5)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35)]" aria-hidden="true" />

        <span
          className="relative font-mono text-[0.44rem] tracking-[0.42em] text-[#4a360c]"
          style={{ textShadow: '0 1px 0 rgba(255,255,255,0.45)' }}
        >
          MODEL SD-12
        </span>
        <span
          className="relative font-display text-[clamp(1.6rem,2.7vw,2.15rem)] leading-none text-[#3a2a05] my-0.5"
          style={{ textShadow: '0 -1px 1px rgba(60,40,5,0.7), 0 1px 0 rgba(255,255,255,0.5)' }}
        >
          {tempo == null ? '—' : tempo % 1 === 0 ? tempo : tempo.toFixed(1)}
          <span className="text-[0.34em] align-top ml-1 tracking-[0.1em]">CPM</span>
        </span>
        <span
          className="relative font-mono text-[0.42rem] tracking-[0.36em] text-[#4a360c]"
          style={{ textShadow: '0 1px 0 rgba(255,255,255,0.45)' }}
        >
          SIDE A · 33⅓ RPM
        </span>
      </div>
    </div>
  );
}
