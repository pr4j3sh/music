import { ExternalLink } from 'lucide-react';
import Screw from './skeuo/Screw';

/** pr4j3sh — engraved credit plate, links to the author's site. */
export default function Pr4j3shCell() {
  return (
    <a
      href="https://pr4j3sh.github.io/pr4j3sh/"
      target="_blank"
      rel="noreferrer"
      className="plate relative flex flex-col items-center justify-center h-full min-h-0 gap-1 no-underline text-[#d8d2c2] select-none transition-shadow duration-300 hover:shadow-[inset_0_0_0_1px_rgba(227,178,60,0.3),inset_0_2px_18px_rgba(227,178,60,0.12)] group"
      aria-label="pr4j3sh — personal site"
      title="pr4j3sh.github.io/pr4j3sh"
    >
      <Screw slot={14} className="left-2 top-2 scale-90" />
      <Screw slot={68} className="right-2 top-2 scale-90" />
      <Screw slot={47} className="left-2 bottom-2 scale-90" />
      <Screw slot={88} className="right-2 bottom-2 scale-90" />

      <span className="font-display text-[clamp(1.5rem,2.4vw,2rem)] leading-none [text-shadow:0_-2px_2px_rgba(0,0,0,0.85),0_2px_1px_rgba(255,255,255,0.09)] group-hover:text-gold transition-colors duration-300">
        pr4j3sh
      </span>
      <span className="font-mono text-[0.45rem] tracking-[0.42em] text-dim group-hover:text-gold/80 transition-colors duration-300">
        THE HUMAN
      </span>
      <ExternalLink size={12} strokeWidth={1.75} className="text-dim group-hover:text-gold/80 transition-colors duration-300 mt-0.5" aria-hidden="true" />
    </a>
  );
}
