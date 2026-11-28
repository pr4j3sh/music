import {
  SkipBack,
  SkipForward,
  Play,
  Pause,
  VolumeX,
  Volume2,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import Knob from './skeuo/Knob';
import Screw from './skeuo/Screw';

function DeckButton({
  onClick,
  label,
  ariaLabel,
  children,
  size = 'md',
}: {
  onClick: () => void;
  label: string;
  ariaLabel: string;
  children: React.ReactNode;
  size?: 'md' | 'lg';
}) {
  const dim = size === 'lg' ? 'w-[92px] h-[92px]' : 'w-[62px] h-[62px]';
  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        className={`relative ${dim} rounded-full grid place-items-center transition-transform duration-100 active:translate-y-[2px] text-gold-ink`}
        style={{
          background: 'radial-gradient(circle at 36% 30%, #f9dd8f 0%, #e3b23c 42%, #b9862a 78%, #6e4f10 100%)',
          boxShadow:
            size === 'lg'
              ? '0 10px 24px rgba(0,0,0,0.6), inset 0 2px 2px rgba(255,255,255,0.65), inset 0 -5px 10px rgba(90,60,5,0.55), 0 0 34px rgba(227,178,60,0.28)'
              : '0 6px 16px rgba(0,0,0,0.55), inset 0 2px 2px rgba(255,255,255,0.6), inset 0 -4px 8px rgba(90,60,5,0.5)',
        }}
        onClick={onClick}
        aria-label={ariaLabel}
        title={ariaLabel}
      >
        {/* bezel ring around the dome */}
        <span
          className="absolute -inset-[7px] rounded-full pointer-events-none"
          style={{
            boxShadow: 'inset 0 2px 3px rgba(255,255,255,0.22), inset 0 -2px 4px rgba(0,0,0,0.85), 0 1px 1px rgba(0,0,0,0.6)',
            background: 'radial-gradient(circle at 40% 35%, #33333a, #191920 70%)',
          }}
        />
        <span className="relative z-[1]">{children}</span>
      </button>
      <span className="font-mono text-[0.5rem] tracking-[0.32em] text-[#8f8b7e] [text-shadow:0_-1px_1px_rgba(0,0,0,0.9)]">{label}</span>
    </div>
  );
}

/** Control deck — transport buttons, rotary volume knob, mute toggle. */
export default function ControlDeck() {
  const {
    status, toggle, next, prev, volume, muted, setVolume, toggleMute,
  } = usePlayer();
  const playing = status === 'playing';

  return (
    <div className="plate relative flex items-stretch h-full min-h-0 select-none overflow-hidden max-[980px]:flex-col">
      <Screw slot={20} className="left-2 top-2 z-10" />
      <Screw slot={66} className="right-2 top-2 z-10" />
      <Screw slot={38} className="left-2 bottom-2 z-10" />
      <Screw slot={81} className="right-2 bottom-2 z-10" />

      {/* transport */}
      <div className="flex-[1.35] flex items-center justify-center gap-4 sm:gap-7 min-w-0 max-[980px]:w-full max-[980px]:py-3">
        <DeckButton onClick={() => void prev()} label="PREV" ariaLabel="Previous track" size="md">
          <SkipBack size={26} strokeWidth={1.7} fill="currentColor" aria-hidden="true" />
        </DeckButton>

        <DeckButton onClick={() => void toggle()} label={playing ? 'PAUSE' : 'PLAY'} ariaLabel={playing ? 'Pause' : 'Play'} size="lg">
          {playing
            ? <Pause size={38} strokeWidth={1.9} fill="currentColor" aria-hidden="true" />
            : <Play size={38} strokeWidth={1.9} fill="currentColor" className="ml-1" aria-hidden="true" />}
        </DeckButton>

        <DeckButton onClick={() => void next()} label="NEXT" ariaLabel="Next track" size="md">
          <SkipForward size={26} strokeWidth={1.7} fill="currentColor" aria-hidden="true" />
        </DeckButton>
      </div>

      {/* vertical divider — interlocking groove (hidden when stacked) */}
      <div
        className="w-px self-stretch my-4 max-[980px]:hidden"
        style={{ background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.85) 18%, rgba(0,0,0,0.85) 82%, transparent)', boxShadow: '1px 0 0 rgba(255,255,255,0.05)' }}
        aria-hidden="true"
      />

      {/* volume knob + mute lever */}
      <div className="flex-1 flex items-center justify-center gap-5 sm:gap-7 px-3 min-w-0 max-[980px]:w-full max-[980px]:py-3">
        <Knob value={volume} onChange={setVolume} onToggleMute={toggleMute} muted={muted} />

        {/* mute toggle — metal-bat switch */}
        <button
          onClick={toggleMute}
          aria-pressed={muted}
          aria-label={muted ? 'Unmute' : 'Mute'}
          title={muted ? 'Unmute (M)' : 'Mute (M)'}
          className="flex flex-col items-center gap-1.5 outline-none focus-visible:ring-2 focus-visible:ring-gold/70 rounded-md group"
        >
          <div
            className="relative w-[34px] h-[64px] rounded-[6px] grid items-center justify-items-center"
            style={{
              background: 'linear-gradient(90deg, #3f3f46, #23232a 45%, #14141a)',
              boxShadow: 'inset 0 2px 3px rgba(255,255,255,0.18), inset 0 -3px 5px rgba(0,0,0,0.8), 0 2px 4px rgba(0,0,0,0.6)',
            }}
          >
            {/* slot */}
            <div className="absolute inset-y-[7px] w-[8px] rounded-full bg-[#050507] shadow-[inset_0_1px_3px_rgba(0,0,0,1),0_1px_0_rgba(255,255,255,0.06)]" />
            {/* lever bat */}
            <div
              className={`relative w-[22px] h-[22px] rounded-full transition-transform duration-150 ${muted ? 'translate-y-[14px]' : '-translate-y-[14px]'}`}
              style={{
                background: 'radial-gradient(circle at 36% 30%, #5a5a63, #2c2c33 60%, #101014)',
                boxShadow: '0 2px 5px rgba(0,0,0,0.7), inset 0 1px 1px rgba(255,255,255,0.25)',
              }}
            />
          </div>
          <div className="flex flex-col items-center leading-none">
            {muted
              ? <VolumeX size={13} strokeWidth={2} className="text-danger mb-1" aria-hidden="true" />
              : <Volume2 size={13} strokeWidth={2} className="text-gold mb-1" aria-hidden="true" />}
            <span className="font-mono text-[0.5rem] tracking-[0.3em] text-[#8f8b7e] [text-shadow:0_-1px_1px_rgba(0,0,0,0.9)]">MUTE</span>
          </div>
        </button>
      </div>
    </div>
  );
}
