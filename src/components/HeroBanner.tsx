import {useCallback, useEffect, useRef, useState, type FocusEvent, type TouchEvent} from 'react';
import {Bookmark, Check, ChevronLeft, ChevronRight, Info, Play} from 'lucide-react';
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
  movies: OmdbDetail[];
  loading?: boolean;
  isInWatchlist: (imdbID: string) => boolean;
  onWatch: (imdbID: string) => void;
  onOpenDetail: (imdbID: string) => void;
  onToggleWatchlist: (movie: OmdbDetail) => void;
}

const AUTO_SLIDE_INTERVAL_MS = 6500;
const SWIPE_THRESHOLD_PX = 48;

function BackdropLayer({
  movie,
  isActive,
}: {
  movie: OmdbDetail;
  isActive: boolean;
}) {
  const {primary, fallback} = getPosterCandidates(movie.Poster);
  const [src, setSrc] = useState<string>(primary || fallback || CINEMA_ASSETS.heroBackdrop);

  useEffect(() => {
    setSrc(primary || fallback || CINEMA_ASSETS.heroBackdrop);
  }, [primary, fallback]);

  return (
    <img
      src={src}
      alt=""
      loading={isActive ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => {
        if (fallback && src !== fallback) {
          setSrc(fallback);
        } else if (src !== CINEMA_ASSETS.heroBackdrop) {
          setSrc(CINEMA_ASSETS.heroBackdrop);
        }
      }}
      className={`absolute inset-0 h-full w-full scale-110 object-cover object-center blur-2xl transition-opacity duration-700 ease-out motion-reduce:transition-none ${
        isActive ? 'opacity-40' : 'opacity-0'
      }`}
    />
  );
}

/**
 * Auto-sliding Hero Carousel displaying a heavily blurred, dark-scrimmed backdrop
 * paired with a crisp 2:3 foreground poster card on both mobile and desktop.
 * Uses CSS grid stacking so only the active slide is interactive while inactive
 * slides remain non-blocking (pointer-events-none, aria-hidden).
 */
export function HeroBanner({
  movies,
  loading = false,
  isInWatchlist,
  onWatch,
  onOpenDetail,
  onToggleWatchlist,
}: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartRef = useRef<{x: number; y: number} | null>(null);

  const slideCount = movies.length;
  const safeIndex = slideCount > 0 ? activeIndex % slideCount : 0;
  const isPaused = isHovering || hasFocus || prefersReducedMotion;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    if (slideCount === 0) return;
    if (activeIndex >= slideCount) {
      setActiveIndex(0);
    }
  }, [slideCount, activeIndex]);

  const goToSlide = useCallback(
    (index: number) => {
      if (slideCount <= 1) return;
      const wrapped = ((index % slideCount) + slideCount) % slideCount;
      setActiveIndex(wrapped);
    },
    [slideCount]
  );

  const goNext = useCallback(() => {
    if (slideCount <= 1) return;
    setActiveIndex((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const goPrev = useCallback(() => {
    if (slideCount <= 1) return;
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  // Auto-advance every 6.5s when not paused
  useEffect(() => {
    if (slideCount <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, AUTO_SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [slideCount, isPaused, safeIndex]);

  const handleFocusCapture = () => setHasFocus(true);

  const handleBlurCapture = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setHasFocus(false);
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = {x: touch.clientX, y: touch.clientY};
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || slideCount <= 1) return;

    const touch = event.changedTouches[0];
    if (!touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  if (loading && slideCount === 0) {
    return (
      <section className="relative w-full overflow-hidden border-b border-white/[0.06] bg-[#070709]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-12 px-4 sm:px-6 lg:px-8 pt-6 pb-14 lg:py-16">
          <div className="order-2 lg:order-1 lg:col-span-8 flex flex-col gap-4">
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

  if (slideCount === 0) {
    return null;
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured titles"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="group/hero relative w-full overflow-hidden border-b border-white/[0.06] bg-[#070709]"
    >
      {/* Crossfading heavily blurred backdrop layers */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {movies.map((movie, idx) => (
          <BackdropLayer key={movie.imdbID} movie={movie} isActive={idx === safeIndex} />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/82 to-[#070709]/58" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/65" />
      </div>

      {/* Stacked CSS grid slides so container sizes cleanly to tallest slide */}
      <div className="relative z-10 mx-auto max-w-7xl grid">
        {movies.map((movie, idx) => {
          const isActive = idx === safeIndex;
          const genres = splitCsvList(movie.Genre).slice(0, 3);
          const metaParts: string[] = [];
          if (isValidValue(movie.Year)) metaParts.push(movie.Year);
          if (isValidValue(movie.Rated)) metaParts.push(movie.Rated);
          if (isValidValue(movie.Runtime)) metaParts.push(movie.Runtime);
          metaParts.push(formatTypeLabel(movie.Type));

          const hasImdb = isValidValue(movie.imdbRating);
          const inWatchlist = isInWatchlist(movie.imdbID);
          const HeadingTag = isActive ? 'h1' : 'h2';

          return (
            <div
              key={movie.imdbID}
              aria-hidden={!isActive}
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${slideCount}: ${movie.Title}`}
              className={`col-start-1 row-start-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-12 px-4 sm:px-6 lg:px-8 pt-6 ${
                slideCount > 1 ? 'pb-14 lg:pt-14 lg:pb-16' : 'pb-12 lg:py-16'
              } transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                isActive
                  ? 'z-10 opacity-100 translate-x-0 pointer-events-auto'
                  : 'z-0 opacity-0 translate-x-4 pointer-events-none select-none'
              }`}
            >
              <div className="order-2 lg:order-1 lg:col-span-8 flex flex-col items-start gap-4">
                <HeadingTag className="font-display text-[clamp(2.4rem,4.6vw,4.25rem)] font-semibold leading-[1.06] tracking-tight text-[#F4F4F5] text-balance max-w-3xl">
                  {movie.Title}
                </HeadingTag>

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
                  {metaParts.map((part, partIdx) => (
                    <span key={`${part}-${partIdx}`} className="inline-flex items-center gap-2.5">
                      {partIdx > 0 && (
                        <span aria-hidden="true" className="text-[#71717A]">
                          ·
                        </span>
                      )}
                      <span
                        className={
                          /^\d{4}/.test(part) || /^\d+\s*min/i.test(part) ? 'font-mono-tabular' : ''
                        }
                      >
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
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => onWatch(movie.imdbID)}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#E5A93B] px-6 text-sm font-semibold text-[#0A0907] hover:bg-[#F2B705] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    Watch Now
                  </button>

                  <button
                    type="button"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => onOpenDetail(movie.imdbID)}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-white/[0.08] px-5 text-sm font-medium text-[#F4F4F5] border border-white/[0.12] hover:bg-white/[0.14] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Info className="h-4 w-4" aria-hidden="true" />
                    Details
                  </button>

                  <button
                    type="button"
                    tabIndex={isActive ? 0 : -1}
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
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => onOpenDetail(movie.imdbID)}
                  aria-label={`Open ${movie.Title} details`}
                  className="group relative aspect-[2/3] w-40 sm:w-48 lg:w-64 xl:w-72 overflow-hidden rounded-xl border border-white/[0.14] shadow-2xl shadow-black/70 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 cursor-pointer"
                >
                  <SmartPoster
                    poster={movie.Poster}
                    title={movie.Title}
                    eager={idx === 0 || isActive}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Subtle Previous / Next arrow controls */}
      {slideCount > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous featured title"
            className="absolute left-3 top-1/2 z-20 hidden sm:inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#070709]/65 border border-white/[0.12] text-[#F4F4F5] backdrop-blur-sm opacity-75 lg:opacity-0 lg:group-hover/hero:opacity-100 focus-visible:opacity-100 hover:bg-[#070709]/90 hover:border-[#E5A93B]/60 hover:text-[#E5A93B] transition-all cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next featured title"
            className="absolute right-3 top-1/2 z-20 hidden sm:inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#070709]/65 border border-white/[0.12] text-[#F4F4F5] backdrop-blur-sm opacity-75 lg:opacity-0 lg:group-hover/hero:opacity-100 focus-visible:opacity-100 hover:bg-[#070709]/90 hover:border-[#E5A93B]/60 hover:text-[#E5A93B] transition-all cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Bottom indicator bars with smooth amber progress fill */}
          <div
            role="tablist"
            aria-label="Featured title slides"
            className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2"
          >
            {movies.map((movie, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={movie.imdbID}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Go to slide ${idx + 1}: ${movie.Title}`}
                  onClick={() => goToSlide(idx)}
                  className="group/dot relative flex h-6 items-center px-0.5 cursor-pointer"
                >
                  <span
                    className={`relative block h-1 overflow-hidden rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-10 bg-white/25'
                        : 'w-4 bg-white/25 group-hover/dot:bg-white/50'
                    }`}
                  >
                    {isActive && (
                      <span
                        key={`${movie.imdbID}-${safeIndex}`}
                        style={{
                          animationPlayState: isPaused ? 'paused' : 'running',
                        }}
                        className={`block h-full w-full rounded-full bg-[#E5A93B] ${
                          prefersReducedMotion ? '' : 'hero-progress-bar'
                        }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
