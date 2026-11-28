interface ScrewProps {
  /** rotation of the slot, degrees — randomize per screw for realism */
  slot?: number;
  className?: string;
}

/** A Phillips/flat-head screw head, rendered in pure CSS. */
export default function Screw({ slot = 35, className = '' }: ScrewProps) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute w-[11px] h-[11px] rounded-full ${className}`}
      style={{
        background:
          'radial-gradient(circle at 34% 30%, #4a4a50 0%, #2b2b30 45%, #141417 100%)',
        boxShadow:
          'inset 0 1px 1px rgba(255,255,255,0.28), inset 0 -1px 2px rgba(0,0,0,0.8), 0 1px 1px rgba(0,0,0,0.6)',
      }}
    >
      <span
        className="absolute left-[1.5px] right-[1.5px] top-1/2 h-[1.6px] -translate-y-1/2 rounded-full"
        style={{
          background: 'linear-gradient(180deg, rgba(0,0,0,0.75), rgba(255,255,255,0.14))',
          transform: `translateY(-50%) rotate(${slot}deg)`,
        }}
      />
      <span
        className="absolute left-[1.5px] right-[1.5px] top-1/2 h-[1.6px] -translate-y-1/2 rounded-full"
        style={{
          background: 'linear-gradient(180deg, rgba(0,0,0,0.75), rgba(255,255,255,0.14))',
          transform: `translateY(-50%) rotate(${slot + 90}deg)`,
        }}
      />
    </span>
  );
}
