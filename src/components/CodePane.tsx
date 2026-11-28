import { useEffect, useState } from 'react';
import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import { Copy, Check, ExternalLink, PanelRightClose, PanelRightOpen, Power } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import Screw from './skeuo/Screw';

// Minimal highlighter: one language, one theme.
const highlighterPromise = createHighlighterCore({
  themes: [import('shiki/themes/vitesse-black.mjs')],
  langs: [import('shiki/langs/javascript.mjs')],
  engine: createJavaScriptRegexEngine(),
});

export default function CodePane() {
  const { track, codeCollapsed, toggleCode } = usePlayer();
  const [html, setHtml] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!track) return;
    highlighterPromise
      .then((highlighter) => highlighter.codeToHtml(track.code, {
        lang: 'javascript',
        theme: 'vitesse-black',
      }))
      .then((h) => {
        if (!cancelled) setHtml(h);
      })
      .catch(() => {
        if (!cancelled) setHtml(`<pre><code>${escapeHtml(track.code)}</code></pre>`);
      });
    return () => {
      cancelled = true;
    };
  }, [track]);

  useEffect(() => {
    setCopied(false);
  }, [track?.slug]);

  if (!track) {
    return (
      <section className="code-pane plate relative flex items-center justify-center p-10 font-mono text-dim border-l border-black/70" aria-label="Track code">
        <p>// the code will live here</p>
      </section>
    );
  }

  const strudelUrl = `https://strudel.cc/#${encodeURIComponent(btoa(unescape(encodeURIComponent(track.code))))}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(track.code);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = track.code;
      textarea.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        document.body.removeChild(textarea);
        return;
      }
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  if (codeCollapsed) {
    return (
      <button
        className="code-rail plate relative flex flex-col items-center justify-center gap-[18px] py-5 border-l border-black/70 h-full text-dim transition-colors duration-200 hover:text-[#59ffa0] animate-rail-in group/rail"
        onClick={toggleCode}
        aria-label="Expand code panel (C)"
        title="Expand code (C)"
      >
        <PanelRightOpen size={17} strokeWidth={1.6} className="transition-transform duration-300 ease-[cubic-bezier(0.22,1.2,0.36,1)] group-hover/rail:-translate-x-[3px]" aria-hidden="true" />
        <span className="font-mono text-[0.66rem] tracking-[0.42em] [writing-mode:vertical-rl] text-[#3f7a52] group-hover/rail:text-[#59ffa0] transition-colors duration-200">CODE</span>
        <span
          className="w-2 h-2 rounded-full bg-[#39d353]"
          style={{ boxShadow: '0 0 6px rgba(57,211,83,0.8)' }}
          aria-hidden="true"
        />
      </button>
    );
  }

  return (
    <section className="code-pane plate relative flex flex-col h-full min-h-0 min-w-0 border-l border-black/70 select-none" aria-label="Track code">
      {/* bezel screws */}
      <Screw slot={13} className="left-2.5 top-2.5 z-10" />
      <Screw slot={61} className="right-2.5 top-2.5 z-10" />
      <Screw slot={37} className="left-2.5 bottom-2.5 z-10" />
      <Screw slot={85} className="right-2.5 bottom-2.5 z-10" />

      {/* CRT header strip */}
      <header className="flex items-center justify-between gap-3 px-9 py-2 border-b border-black/70 shadow-[0_1px_0_rgba(255,255,255,0.05)]">
        <div className="flex items-center gap-3 min-w-0">
          <Power size={12} strokeWidth={2} className="text-[#39d353] drop-shadow-[0_0_5px_rgba(57,211,83,0.8)]" aria-hidden="true" />
          <span className="font-mono text-[0.62rem] tracking-[0.3em] text-[#59ffa0] [text-shadow:0_0_8px_rgba(89,255,160,0.5)] whitespace-nowrap overflow-hidden text-ellipsis">
            PHOSPHOR-1
          </span>
          <span className="hidden xl:inline font-mono text-[0.55rem] text-[#3f7a52] truncate">{track.fileName}</span>
        </div>
        <div className="flex gap-1.5 flex-none">
          <button
            className="inline-flex items-center gap-[6px] font-mono text-[0.52rem] tracking-[0.16em] uppercase text-[#59ffa0] px-2 py-1 rounded-[5px] border border-[#39d353]/30 bg-[#0e1f12] transition-all duration-200 hover:bg-[#14291a] hover:shadow-[0_0_12px_rgba(89,255,160,0.25)] active:scale-[0.95]"
            onClick={() => void copy()}
            title="Copy code"
            aria-label="Copy code"
          >
            {copied ? <Check size={12} strokeWidth={2.5} aria-hidden="true" /> : <Copy size={12} strokeWidth={2} aria-hidden="true" />}
            <span className="sr-only md:not-sr-only">{copied ? 'ok' : 'copy'}</span>
          </button>
          <a
            className="inline-flex items-center gap-[6px] font-mono text-[0.52rem] tracking-[0.16em] uppercase text-[#59ffa0] px-2 py-1 rounded-[5px] border border-[#39d353]/30 bg-[#0e1f12] no-underline transition-all duration-200 hover:bg-[#14291a] hover:shadow-[0_0_12px_rgba(89,255,160,0.25)] active:scale-[0.95]"
            href={strudelUrl}
            target="_blank"
            rel="noreferrer"
            title="Open in the Strudel REPL"
            aria-label="Open in strudel.cc"
          >
            <ExternalLink size={12} strokeWidth={2} aria-hidden="true" />
            <span className="sr-only md:not-sr-only">repl</span>
          </a>
          <button
            className="inline-flex items-center px-2 py-1 rounded-[5px] border border-[#39d353]/30 bg-[#0e1f12] text-[#59ffa0] transition-all duration-200 hover:bg-[#14291a] active:scale-[0.95]"
            onClick={toggleCode}
            title="Collapse code (C)"
            aria-label="Collapse code panel (C)"
          >
            <PanelRightClose size={13} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* CRT screen — recessed with scanlines + vignette */}
      <div className="relative flex-1 min-h-0 m-2.5 mt-2 mb-2.5 rounded-[10px] overflow-hidden crt-screen">
        <div className="absolute inset-0 crt-scanlines pointer-events-none z-10" aria-hidden="true" />
        <div className="absolute inset-0 crt-vignette pointer-events-none z-10" aria-hidden="true" />
        <div className="absolute inset-0 crt-bloom pointer-events-none z-10" aria-hidden="true" />
        <div className="h-full overflow-auto scrollbar-thin flex flex-col justify-center">
          {html ? (
            <div className="code-highlight crt-text" dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <pre className="code-plain crt-text"><code>{track.code}</code></pre>
          )}
        </div>
      </div>
    </section>
  );
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
