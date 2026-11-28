import { Code2 } from 'lucide-react';
import Screw from './skeuo/Screw';

/** SOURCE — brass pinstripe button linking to the GitHub repository. */
export default function SourceCell() {
  return (
    <a
      href="https://github.com/pr4j3sh/music"
      target="_blank"
      rel="noreferrer"
      className="plate relative flex flex-col items-center justify-center h-full min-h-0 gap-0.5 no-underline select-none overflow-hidden group"
      aria-label="Source code on GitHub"
      title="github.com/pr4j3sh/music"
    >
      <Screw slot={29} className="left-2 top-2 z-10 scale-90" />
      <Screw slot={75} className="right-2 top-2 z-10 scale-90" />
      <Screw slot={52} className="left-2 bottom-2 z-10 scale-90" />
      <Screw slot={6} className="right-2 bottom-2 z-10 scale-90" />

      {/* brass pinstripe inlay */}
      <div
        className="absolute inset-y-0 left-[14%] right-[14%]"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(246,211,110,0.14) 22%, rgba(246,211,110,0.22) 50%, rgba(246,211,110,0.14) 78%, transparent)',
        }}
        aria-hidden="true"
      />

      <Code2
        size={26}
        strokeWidth={1.5}
        className="relative text-gold transition-transform duration-300 group-hover:-translate-y-0.5 drop-shadow-[0_0_10px_rgba(227,178,60,0.35)]"
        aria-hidden="true"
      />
      <span
        className="relative font-mono text-[0.72rem] tracking-[0.5em] text-gold pl-[0.5em]"
        style={{ textShadow: '0 0 14px rgba(227,178,60,0.4)' }}
      >
        SOURCE
      </span>
      <span className="relative font-mono text-[0.42rem] tracking-[0.3em] text-dim">GITHUB · AGPL-3.0</span>
    </a>
  );
}
