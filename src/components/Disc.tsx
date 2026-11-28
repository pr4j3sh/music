interface DiscProps {
  /** Two-letter monogram for the label, derived from the track title. */
  monogram: string;
  spinning: boolean;
}

/** A vinyl record, rendered entirely with CSS/SVG. Spins while playing. */
export default function Disc({ monogram, spinning }: DiscProps) {
  return (
    <div className="relative z-[2]" aria-hidden="true">
      <svg
        className="block h-auto w-[min(236px,30vh)] animate-disc-spin drop-shadow-[0_22px_46px_rgba(0,0,0,0.7)] drop-shadow-[0_0_60px_rgba(227,178,60,0.1)]"
        viewBox="0 0 200 200"
        role="presentation"
        style={{ animationPlayState: spinning ? 'running' : 'paused' }}
      >
        <defs>
          <radialGradient id="disc-face" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1c1c1f" />
            <stop offset="62%" stopColor="#131316" />
            <stop offset="100%" stopColor="#0b0b0d" />
          </radialGradient>
          <linearGradient id="disc-sheen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
            <stop offset="28%" stopColor="#ffffff" stopOpacity="0.02" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="70%" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* record body */}
        <circle cx="100" cy="100" r="98" fill="url(#disc-face)" stroke="rgba(236,231,221,0.09)" />
        {/* grooves */}
        {[88, 78, 68, 58, 49].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="rgba(236,231,221,0.055)" strokeWidth="0.9" />
        ))}
        {/* label */}
        <circle cx="100" cy="100" r="34" fill="#e3b23c" />
        <circle cx="100" cy="100" r="34" fill="none" stroke="rgba(0,0,0,0.35)" />
        <circle cx="100" cy="100" r="13" fill="#0e0e10" stroke="rgba(236,231,221,0.22)" strokeWidth="0.7" />
        <text
          x="100"
          y="103.2"
          textAnchor="middle"
          fontFamily="'Instrument Serif', serif"
          fontSize="11"
          letterSpacing="0.8"
          fill="#e3b23c"
        >
          {monogram}
        </text>
        {/* sheen */}
        <circle cx="100" cy="100" r="98" fill="url(#disc-sheen)" />
      </svg>
    </div>
  );
}
