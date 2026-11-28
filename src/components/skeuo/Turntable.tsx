import { usePlayer } from '../../context/PlayerContext';
import Screw from './Screw';

interface TurntableProps {
  monogram: string;
  title: string;
}

/**
 * Skeuomorphic turntable: platter with rubber mat, strobe dots, gold label,
 * and a tonearm that drops onto the record while playing. Everything is
 * SVG + CSS — no image assets.
 */
export default function Turntable({ monogram }: TurntableProps) {
  const { status } = usePlayer();
  const playing = status === 'playing';

  return (
    <div
      className="plate relative flex flex-col items-center justify-center h-full min-h-0 select-none"
      aria-label="Turntable"
    >
      <Screw slot={18} className="left-2.5 top-2.5" />
      <Screw slot={64} className="right-2.5 top-2.5" />
      <Screw slot={41} className="left-2.5 bottom-2.5" />
      <Screw slot={79} className="right-2.5 bottom-2.5" />

      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 340 340" className="h-[88%] aspect-square max-w-full" role="img" aria-label="Vinyl record on platter">
          <defs>
            {/* platter rim — knurled aluminium */}
            <radialGradient id="tt-rim" cx="50%" cy="46%" r="55%">
              <stop offset="0%" stopColor="#3c3c42" />
              <stop offset="78%" stopColor="#232329" />
              <stop offset="94%" stopColor="#141419" />
              <stop offset="100%" stopColor="#0a0a0d" />
            </radialGradient>
            {/* rubber mat */}
            <radialGradient id="tt-mat" cx="50%" cy="48%" r="52%">
              <stop offset="0%" stopColor="#201f24" />
              <stop offset="55%" stopColor="#17161a" />
              <stop offset="88%" stopColor="#121116" />
              <stop offset="100%" stopColor="#0c0b10" />
            </radialGradient>
            {/* brass label */}
            <radialGradient id="tt-label" cx="42%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#f6d36e" />
              <stop offset="45%" stopColor="#e3b23c" />
              <stop offset="85%" stopColor="#c9952c" />
              <stop offset="100%" stopColor="#8a5f16" />
            </radialGradient>
            {/* specular sweep across the record */}
            <linearGradient id="tt-sheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="30%" stopColor="#ffffff" stopOpacity="0.055" />
              <stop offset="45%" stopColor="#ffffff" stopOpacity="0.12" />
              <stop offset="57%" stopColor="#ffffff" stopOpacity="0.03" />
              <stop offset="70%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            {/* tonearm aluminium */}
            <linearGradient id="tt-arm" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6b6b73" />
              <stop offset="30%" stopColor="#3a3a41" />
              <stop offset="55%" stopColor="#54545c" />
              <stop offset="80%" stopColor="#232329" />
              <stop offset="100%" stopColor="#101014" />
            </linearGradient>
            <radialGradient id="tt-pivot" cx="38%" cy="34%" r="70%">
              <stop offset="0%" stopColor="#4b4b52" />
              <stop offset="60%" stopColor="#26262c" />
              <stop offset="100%" stopColor="#121216" />
            </radialGradient>
            <radialGradient id="tt-rest" cx="50%" cy="40%" r="70%">
              <stop offset="0%" stopColor="#3f3f46" />
              <stop offset="100%" stopColor="#141419" />
            </radialGradient>
          </defs>

          {/* ── platter assembly (spins while playing) ── */}
          <g className={playing ? 'animate-disc-spin [animation-duration:3.6s]' : ''} style={{ transformOrigin: '170px 170px' }}>
            {/* knurled rim */}
            <circle cx="170" cy="170" r="158" fill="url(#tt-rim)" />
            <circle cx="170" cy="170" r="158" fill="none" stroke="#000" strokeWidth="1.2" opacity="0.8" />
            {/* strobe dots */}
            <circle cx="170" cy="170" r="146" fill="none" stroke="rgba(236,231,221,0.32)" strokeWidth="3" strokeDasharray="0.5 9.62" />
            <circle cx="170" cy="170" r="136" fill="none" stroke="rgba(227,178,60,0.4)" strokeWidth="1.2" strokeDasharray="0.4 8.115" />
            {/* rubber mat */}
            <circle cx="170" cy="170" r="126" fill="url(#tt-mat)" />
            {/* grooves */}
            {[112, 99, 86, 73].map((r) => (
              <circle key={r} cx="170" cy="170" r={r} fill="none" stroke="rgba(236,231,221,0.045)" strokeWidth="1.1" />
            ))}
            {/* brass label */}
            <circle cx="170" cy="170" r="40" fill="url(#tt-label)" />
            <circle cx="170" cy="170" r="40" fill="none" stroke="rgba(60,40,5,0.65)" strokeWidth="1" />
            <circle cx="170" cy="170" r="14" fill="#101014" stroke="rgba(246,211,110,0.55)" strokeWidth="1.1" />
            <text
              x="170"
              y="173.5"
              textAnchor="middle"
              fontFamily="'Instrument Serif', serif"
              fontSize="16"
              fill="#3a2a05"
              letterSpacing="0.5"
            >
              {monogram}
            </text>
            {/* specular */}
            <circle cx="170" cy="170" r="126" fill="url(#tt-sheen)" />
          </g>

          {/* spindle */}
          <circle cx="170" cy="170" r="4.6" fill="#0a0a0d" stroke="#3a3a41" strokeWidth="1" />

          {/* ── tonearm ── */}
          <g
            className="tt-arm"
            style={{
              transformOrigin: '288px 74px',
              transform: playing ? 'rotate(24deg)' : 'rotate(2deg)',
            }}
          >
            {/* pivot base */}
            <circle cx="288" cy="74" r="17" fill="url(#tt-pivot)" stroke="#000" strokeWidth="1.4" />
            <circle cx="288" cy="74" r="6.5" fill="#0d0d10" stroke="#3f3f47" strokeWidth="1.2" />
            {/* arm tube */}
            <line x1="278" y1="84" x2="150" y2="188" stroke="url(#tt-arm)" strokeWidth="7.5" strokeLinecap="round" />
            <line x1="278" y1="84" x2="150" y2="188" stroke="rgba(255,255,255,0.09)" strokeWidth="2" strokeLinecap="round" />
            {/* counterweight */}
            <circle cx="288" cy="63" r="9.5" fill="url(#tt-pivot)" stroke="#000" strokeWidth="1.2" />
            {/* headshell + stylus */}
            <g transform="translate(150 188) rotate(47)">
              <rect x="-8" y="-4" width="26" height="11" rx="2" fill="url(#tt-pivot)" stroke="#000" strokeWidth="1.2" />
              <line x1="18" y1="0" x2="24" y2="0" stroke="#c9c9cf" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          </g>

          {/* arm rest post */}
          <circle cx="262" cy="128" r="3.6" fill="url(#tt-rest)" stroke="#000" strokeWidth="1" />
        </svg>
      </div>
    </div>
  );
}
