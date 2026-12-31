import {useEffect, useState} from 'react';
import {Film} from 'lucide-react';
import {CINEMA_ASSETS, getPosterCandidates} from '../lib/media';

interface SmartPosterProps {
  poster?: string | null;
  title: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}

/**
 * Renders an OMDb poster trying SX1000 resolution first, falling back to the
 * original SX300 URL on failure, and finally displaying a styled cinema fallback
 * card so no broken image frame ever appears.
 */
export function SmartPoster({
  poster,
  title,
  className = '',
  imgClassName = '',
  eager = false,
}: SmartPosterProps) {
  const {primary, fallback} = getPosterCandidates(poster);
  const [stage, setStage] = useState<'primary' | 'fallback' | 'missing'>(
    primary ? 'primary' : 'missing'
  );

  useEffect(() => {
    setStage(primary ? 'primary' : 'missing');
  }, [primary]);

  const handleError = () => {
    if (stage === 'primary' && fallback) {
      setStage('fallback');
    } else {
      setStage('missing');
    }
  };

  const activeSrc =
    stage === 'primary' ? primary : stage === 'fallback' ? fallback : null;

  if (!activeSrc) {
    return (
      <div
        className={`relative overflow-hidden bg-[#101014] flex flex-col items-center justify-end text-center ${className}`}
      >
        <img
          src={CINEMA_ASSETS.posterFallback}
          alt={`${title} placeholder artwork`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-65"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/55 to-[#070709]/25"
        />
        <div className="relative z-10 flex flex-col items-center gap-2 p-4 pb-5 w-full">
          <Film className="h-4 w-4 text-[#E5A93B]/80" aria-hidden="true" />
          <span className="font-display text-sm leading-snug text-[#F4F4F5] line-clamp-2 text-balance">
            {title}
          </span>
          <span className="text-[11px] text-[#A1A1AA]">Poster unavailable</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#101014] ${className}`}>
      <img
        src={activeSrc}
        alt={`${title} poster`}
        loading={eager ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={handleError}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
