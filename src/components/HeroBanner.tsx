import {useEffect, useState} from 'react';
import {Bookmark, Check, Info, Play} from 'lucide-react';
import {
  CINEMA_ASSETS,
  formatTypeLabel,
  getPosterCandidates,
  isValidValue,
  splitCsvList,
} from '../lib/media';
import type {OmdbDetail} from '../types/omdb';
import {SmartPoster} from './SmartPoster';

interface HeroBannerProps {
  movie: OmdbDetail | null;
  loading?: boolean;
  inWatchlist: boolean;
  onWatch: (imdbID: string) => void;
  onOpenDetail: (imdbID: string) => void;
  onToggleWatchlist: (movie: OmdbDetail) => void;
}

/**
 * Displays a heavily blurred, dark-scrimmed backdrop paired with a crisp 2:3
 * foreground poster card so OMDb posters never stretch or look soft at widescreen widths.
 */
export function HeroBanner({
  movie,
  loading = false,
  inWatchlist,
  onWatch,
  onOpenDetail,
  onToggleWatchlist,
}: HeroBannerProps) {
  const [backdropSrc, setBackdropSrc] = useState<string>(CINEMA_ASSETS.heroBackdrop);

  useEffect(() => {
    if (!movie) {
      setBackdropSrc(CINEMA_ASSETS.heroBackdrop);
      return;
    }
    const {primary, fallback} = getPosterCandidates(movie.Poster);
    setBackdropSrc(primary || fallback || CINEMA_ASSETS.heroBackdrop);
  }, [movie]);

  if (loading && !movie) {
    return (
      <section className="relative w-full overflow-hidden border-b border-white/[0.06] bg-[#070709]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-12 px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:py-16">
          <div className="order-2 lg:order-1 lg:col-span-8 flex flex-col gap-4">
            <div className="h-4 w-28 rounded skeleton" />
            <div className="h-12 sm:h-16 w-4/5 rounded skeleton" />
            <div className="h-4 w-2/3 rounded skeleton" />
            <div className="h-16 w-full max-w-xl rounded skeleton" />
            <div className="flex gap-3 pt-2">
              <div className="h-11 w-36 rounded-lg skeleton" />
              <div className="h-11 w-32 rounded-lg skeleton" />
            </div>
          </div>
          <div className="order-1 lg:order-2 flex justify-start lg:justify-end lg:col-span-4">
            <div className="aspect-[2/3] w-40 sm:w-48 lg:w-64 rounded-xl skeleton" />
          </div>
        </div>
      </section>
    );
  }

  if (!movie) {
    return null;
  }

  const genres = splitCsvList(movie.Genre).slice(0, 3);
  const metaParts: string[] = [];
  if (isValidValue(movie.Year)) metaParts.push(movie.Year);
  if (isValidValue(movie.Rated)) metaParts.push(movie.Rated);
  if (isValidValue(movie.Runtime)) metaParts.push(movie.Runtime);
  metaParts.push(formatTypeLabel(movie.Type));

  const hasImdb = isValidValue(movie.imdbRating);

  return (
    <section className="relative w-full overflow-hidden border-b border-white/[0.06] bg-[#070709]">
      {/* Heavily blurred atmospheric backdrop derived from poster (or cinema still fallback) */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <img
          src={backdropSrc}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => {
            if (backdropSrc !== CINEMA_ASSETS.heroBackdrop) {
              setBackdropSrc(CINEMA_ASSETS.heroBackdrop);
            }
          }}
          className="h-full w-full scale-110 object-cover object-center blur-2xl opacity-38"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/82 to-[#070709]/58" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/65" />
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-12 px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:py-16">
        <div className="order-2 lg:order-1 lg:col-span-8 flex flex-col items-start gap-4">
          <p className="text-xs font-medium tracking-wide text-[#E5A93B]">
            Featured selection
          </p>

          <h1 className="font-display text-[clamp(2.4rem,4.6vw,4.25rem)] font-semibold leading-[1.06] tracking-tight text-[#F4F4F5] text-balance max-w-3xl">
            {movie.Title}
          </h1>

          {/* Unboxed typographic metadata row */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#D4D4D8]">
            {hasImdb && (
              <>
                <span className="inline-flex items-baseline gap-1 font-mono-tabular font-semibold text-[#E5A93B]">
                  IMDb {movie.imdbRating}
                </span>
                <span aria-hidden="true" className="text-[#71717A]">
                  ·
                </span>
              </>
            )}
            {metaParts.map((part, idx) => (
              <span key={`${part}-${idx}`} className="inline-flex items-center gap-2.5">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#71717A]">
                    ·
                  </span>
                )}
                <span className={/^\d{4}/.test(part) || /^\d+\s*min/i.test(part) ? 'font-mono-tabular' : ''}>
                  {part}
                </span>
              </span>
            ))}
          </div>

          {genres.length > 0 && (
            <p className="text-sm text-[#A1A1AA]">{genres.join(' · ')}</p>
          )}

          {isValidValue(movie.Plot) && (
            <p className="max-w-2xl text-[15px] leading-relaxed text-[#D4D4D8]/90 line-clamp-3">
              {movie.Plot}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onWatch(movie.imdbID)}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#E5A93B] px-6 text-sm font-semibold text-[#0A0907] hover:bg-[#F2B705] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Watch Now
            </button>

            <button
              type="button"
              onClick={() => onOpenDetail(movie.imdbID)}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-white/[0.08] px-5 text-sm font-medium text-[#F4F4F5] border border-white/[0.12] hover:bg-white/[0.14] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Info className="h-4 w-4" aria-hidden="true" />
              Details
            </button>

            <button
              type="button"
              onClick={() => onToggleWatchlist(movie)}
              className={`inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                inWatchlist
                  ? 'bg-[#F4F4F5] text-[#070709] border-[#F4F4F5] hover:bg-[#E4E4E7]'
                  : 'bg-transparent text-[#F4F4F5] border-white/[0.16] hover:border-white/35'
              }`}
            >
              {inWatchlist ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  In Watchlist
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  Watchlist
                </>
              )}
            </button>
          </div>
        </div>

        {/* Crisp foreground poster card paired against the blurred backdrop */}
        <div className="order-1 lg:order-2 flex justify-start lg:justify-end lg:col-span-4">
          <button
            type="button"
            onClick={() => onOpenDetail(movie.imdbID)}
            aria-label={`Open ${movie.Title} details`}
            className="group relative aspect-[2/3] w-40 sm:w-48 lg:w-64 xl:w-72 overflow-hidden rounded-xl border border-white/[0.14] shadow-2xl shadow-black/70 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 cursor-pointer"
          >
            <SmartPoster
              poster={movie.Poster}
              title={movie.Title}
              eager
              className="h-full w-full"
              imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </button>
        </div>
      </div>
    </section>
  );
}
