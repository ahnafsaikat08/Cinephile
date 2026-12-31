import {useEffect, useState} from 'react';
import {AlertCircle, Loader2, RotateCw, X} from 'lucide-react';

interface VideoPlayerProps {
  embedUrl: string;
  title: string;
  subtitle?: string;
  onClose: () => void;
}

/**
 * Responsive 16:9 embedded video player for player.imdb.su.
 * Intentionally omits a restrictive `sandbox` attribute so third-party
 * playback scripts and controls function smoothly.
 */
export function VideoPlayer({embedUrl, title, subtitle, onClose}: VideoPlayerProps) {
  const [reloadNonce, setReloadNonce] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [takingLong, setTakingLong] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setTakingLong(false);
    const timer = window.setTimeout(() => {
      setTakingLong(true);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [embedUrl, reloadNonce]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleReload = () => {
    setReloadNonce((n) => n + 1);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Player control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#F4F4F5] truncate">
            Now Playing — {title}
          </p>
          {subtitle && (
            <p className="text-xs text-[#A1A1AA] font-mono-tabular truncate">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReload}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/[0.08] border border-white/[0.12] px-3 text-xs font-medium text-[#F4F4F5] hover:bg-white/[0.14] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            Reload
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/[0.06] border border-white/[0.12] px-3 text-xs font-medium text-[#F4F4F5] hover:bg-white/[0.12] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Close Player
          </button>
        </div>
      </div>

      {/* 16:9 responsive embed container */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/[0.12] bg-black shadow-2xl shadow-black/60">
        {!loaded && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-[#0A0A0E] text-center px-6"
          >
            <Loader2 className="h-6 w-6 animate-spin text-[#E5A93B]" aria-hidden="true" />
            <p className="text-sm font-medium text-[#F4F4F5]">Loading embedded player...</p>
            <p className="text-xs text-[#A1A1AA] max-w-md">
              External streams can take a few seconds to initialize.
            </p>
          </div>
        )}

        <iframe
          key={`${embedUrl}-${reloadNonce}`}
          src={embedUrl}
          title={`Watch ${title}`}
          frameBorder={0}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          onLoad={() => setLoaded(true)}
          className="relative z-20 h-full w-full"
        />
      </div>

      {/* Subtle loading notice & fallback hint */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1A1AA]">
        <div className="inline-flex items-center gap-1.5">
          <AlertCircle className="h-3.5 w-3.5 text-[#E5A93B]/80 shrink-0" aria-hidden="true" />
          <span>
            {takingLong && !loaded
              ? 'Still waiting on the embed server. Try Reload to reconnect.'
              : 'If playback stalls inside this frame, try Reload above.'}
          </span>
        </div>
        <span className="font-mono-tabular text-[11px] text-[#71717A] truncate max-w-full">
          Press Esc to close
        </span>
      </div>
    </div>
  );
}
