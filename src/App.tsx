import Masthead from './components/Masthead';
import Turntable from './components/skeuo/Turntable';
import TracksPanel from './components/TracksPanel';
import CodePane from './components/CodePane';
import NixieCounter from './components/skeuo/NixieCounter';
import TempoPlate from './components/TempoPlate';
import LiveCell from './components/LiveCell';
import ControlDeck from './components/ControlDeck';
import Pr4j3shCell from './components/Pr4j3shCell';
import SourceCell from './components/SourceCell';
import LedLadder from './components/skeuo/LedLadder';
import { PlayerProvider, usePlayer } from './context/PlayerContext';

function Shell() {
  const { track, tracksOpen, codeCollapsed } = usePlayer();
  const monogram = track
    ? (() => {
        const words = track.title.trim().split(/\s+/).filter(Boolean);
        if (words.length === 0) return '♪';
        if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
        return (words[0][0] + words[1][0]).toUpperCase();
      })()
    : '♪';

  const gridState = [
    !tracksOpen ? 'is-tracks-collapsed' : '',
    codeCollapsed ? 'is-code-collapsed' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className="app-grain relative h-dvh w-screen overflow-hidden bg-[#050507] text-text max-[980px]:h-auto max-[980px]:min-h-dvh max-[980px]:overflow-y-auto">
      {/* soft grid seams background */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
          backgroundSize: 'calc(100% / 12) 25%',
        }}
      />

      <main className={`bento relative z-[1] h-full max-[980px]:h-auto${gridState ? ` ${gridState}` : ''}`}>
        <div className="area-mast min-w-0 min-h-0"><Masthead /></div>
        <div className="area-tracks min-w-0 min-h-0"><TracksPanel /></div>
        <div className="area-turn min-w-0 min-h-0">
          <Turntable monogram={monogram} title={track?.title ?? ''} />
        </div>
        <div className="area-code min-w-0 min-h-0"><CodePane /></div>
        <div className="area-meter min-w-0 min-h-0">
          <div className="plate relative h-full min-h-0"><LedLadder /></div>
        </div>
        <div className="area-nix min-w-0 min-h-0"><NixieCounter /></div>
        <div className="area-tempo min-w-0 min-h-0"><TempoPlate /></div>
        <div className="area-live min-w-0 min-h-0"><LiveCell /></div>
        <div className="area-deck min-w-0 min-h-0"><ControlDeck /></div>
        <div className="area-pr4j min-w-0 min-h-0"><Pr4j3shCell /></div>
        <div className="area-source min-w-0 min-h-0"><SourceCell /></div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <PlayerProvider>
      <Shell />
    </PlayerProvider>
  );
}
