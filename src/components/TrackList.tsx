import { ChevronRight } from 'lucide-react';
import { tracks } from '../lib/tracks';
import { usePlayer } from '../context/PlayerContext';

function EqBars() {
  return (
    <span className="inline-flex items-end gap-[2.5px] h-[15px] pb-0.5" aria-hidden="true">
      <span className="w-[3px] bg-gold rounded-[1px] animate-eq-bounce" />
      <span className="w-[3px] bg-gold rounded-[1px] animate-eq-bounce [animation-delay:0.22s]" />
      <span className="w-[3px] bg-gold rounded-[1px] animate-eq-bounce [animation-delay:0.1s]" />
      <span className="w-[3px] bg-gold rounded-[1px] animate-eq-bounce [animation-delay:0.34s]" />
    </span>
  );
}

/** Track list — grooved rows on the TRACKS plate. */
export default function TrackList() {
  const { track, status, playTrack, setTracksOpen } = usePlayer();

  if (tracks.length === 0) {
    return (
      <div className="px-6 py-8 font-mono text-[0.76rem] text-[#d8d2c2]">
        <p>NO TRACKS YET</p>
        <p className="text-dim mt-1">Add one to <code className="text-gold">src/tracks/&lt;name&gt;/index.js</code> and it appears here.</p>
      </div>
    );
  }

  return (
    <ol className="list-none m-0 p-0 overflow-y-auto flex-1 scrollbar-thin" aria-label="Tracks">
      {tracks.map((t, i) => {
        const active = track?.slug === t.slug;
        const playing = active && status === 'playing';
        return (
          <li key={t.slug}>
            <button
              className={`relative w-full grid grid-cols-[30px_1fr_auto] items-center gap-3 px-4 py-4 text-left text-text transition-colors duration-200 group/track border-b border-black/60 shadow-[0_1px_0_rgba(255,255,255,0.045)] ${
                active ? 'bg-[linear-gradient(180deg,rgba(227,178,60,0.09),rgba(227,178,60,0.03))]' : 'hover:bg-white/[0.03]'
              }`}
              onClick={() => {
                setTracksOpen(false);
                void playTrack(t.slug);
              }}
              aria-current={active ? 'true' : undefined}
            >
              {/* brass position pin */}
              <span className={`absolute left-0 top-0 bottom-0 w-[3px] transition-all duration-300 ${active ? 'bg-gold shadow-[0_0_10px_rgba(227,178,60,0.6)]' : 'bg-transparent'}`} aria-hidden="true" />
              <span className={`font-mono text-[0.68rem] tracking-[0.05em] ${active ? 'text-gold' : 'text-[#6e6a5e]'}`}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="flex flex-col gap-0.5 min-w-0">
                <span className="font-display text-[1.06rem] leading-tight whitespace-nowrap overflow-hidden text-ellipsis text-[#d8d2c2] group-hover/track:text-white transition-colors duration-200">
                  {t.title}
                </span>
                <span className="text-[0.64rem] text-dim whitespace-nowrap overflow-hidden text-ellipsis">
                  {t.author}{t.tags.length > 0 ? ` · ${t.tags.join(' · ')}` : ''}
                </span>
              </span>
              {playing ? (
                <EqBars />
              ) : (
                <ChevronRight
                  size={15}
                  strokeWidth={1.75}
                  className="text-dim opacity-0 -translate-x-1 transition-all duration-200 group-hover/track:opacity-100 group-hover/track:translate-x-0"
                  aria-hidden="true"
                />
              )}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
