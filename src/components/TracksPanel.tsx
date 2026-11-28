import { ListMusic, PanelLeftClose, PanelLeftOpen, ChevronRight } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import TrackList from './TrackList';
import Screw from './skeuo/Screw';

/** TRACKS cell — tall brushed-dark column with groove separators. */
export default function TracksPanel() {
  const { tracksOpen, toggleTracks, trackCount } = usePlayer();

  if (!tracksOpen) {
    return (
      <button
        className="tracks-rail plate relative flex flex-col items-center justify-center gap-[18px] py-5 border-r border-black/70 h-full text-dim transition-colors duration-200 hover:text-gold animate-rail-in group/rail"
        onClick={toggleTracks}
        aria-label="Expand track list (T)"
        title="Expand tracks (T)"
      >
        <PanelLeftOpen size={17} strokeWidth={1.6} className="transition-transform duration-300 ease-[cubic-bezier(0.22,1.2,0.36,1)] group-hover/rail:translate-x-[3px]" aria-hidden="true" />
        <span className="font-mono text-[0.66rem] tracking-[0.42em] [writing-mode:vertical-rl]">TRACKS</span>
        <span className="font-mono text-[0.6rem] font-semibold bg-gold text-gold-ink rounded-[5px] px-1.5 py-0.5">
          {String(trackCount).padStart(2, '0')}
        </span>
      </button>
    );
  }

  return (
    <aside
      className="tracks-pane plate relative flex flex-col h-full min-h-0 min-w-0 border-r border-black/70"
      aria-label="Track list"
    >
      <Screw slot={16} className="left-2.5 top-2.5 z-10" />
      <Screw slot={67} className="right-2.5 top-2.5 z-10" />

      <div className="flex items-center justify-between pl-9 pr-4 pt-3 pb-2 border-b border-black/60 shadow-[0_1px_0_rgba(255,255,255,0.05)]">
        <div className="inline-flex items-center gap-[9px] font-mono text-[0.6rem] tracking-[0.3em] text-[#8f8b7e] [text-shadow:0_-1px_1px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.05)]">
          <ListMusic size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>TRACKS</span>
          <ChevronRight size={12} strokeWidth={1.75} className="opacity-50" aria-hidden="true" />
          <span className="text-gold">{String(trackCount).padStart(2, '0')}</span>
        </div>
        <button
          className="inline-flex p-1.5 rounded-md text-dim transition-colors duration-200 hover:text-text hover:bg-panel-2"
          onClick={toggleTracks}
          aria-label="Collapse track list (T)"
          title="Collapse tracks (T)"
        >
          <PanelLeftClose size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      <TrackList />

      <footer className="px-4 py-3 border-t border-black/60 shadow-[0_-1px_0_rgba(255,255,255,0.05)]">
        <div className="flex items-center gap-1.5 font-mono text-[0.54rem] text-dim/80">
          <kbd className="font-mono text-[0.54rem] text-[#b9b4a6] bg-panel-3 border border-line-strong border-b-2 rounded px-1.5 py-0.5">space</kbd>
          <span className="opacity-60">play</span>
          <span className="opacity-30">·</span>
          <kbd className="font-mono text-[0.54rem] text-[#b9b4a6] bg-panel-3 border border-line-strong border-b-2 rounded px-1.5 py-0.5">T</kbd>
          <span className="opacity-60">list</span>
          <span className="opacity-30">·</span>
          <kbd className="font-mono text-[0.54rem] text-[#b9b4a6] bg-panel-3 border border-line-strong border-b-2 rounded px-1.5 py-0.5">C</kbd>
          <span className="opacity-60">code</span>
        </div>
      </footer>
    </aside>
  );
}
