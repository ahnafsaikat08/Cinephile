import {Bookmark, Check, Play, X} from 'lucide-react';
import {formatTypeLabel} from '../lib/media';
import type {MediaType} from '../types/omdb';
import {SmartPoster} from './SmartPoster';

interface MovieCardProps {
  imdbID: string;
  title: string;
  year: string;
  type: MediaType;
  poster: string;
  rating?: string;
  progressLabel?: string;
  inWatchlist: boolean;
  onOpenDetail: (imdbID: string, autoPlay?: boolean) => void;
  onToggleWatchlist: (entry: {
    imdbID: string;
    Title: string;
    Year: string;
    Type: MediaType;
    Poster: string;
  }) => void;
  onRemove?: (imdbID: string) => void;
  removeLabel?: string;
}

export function MovieCard({
  imdbID,
  title,
  year,
  type,
  poster,
  rating,
  progressLabel,
  inWatchlist,
  onOpenDetail,
  onToggleWatchlist,
  onRemove,
  removeLabel = 'Remove',
}: MovieCardProps) {
  const showRating = rating && rating.toUpperCase() !== 'N/A';

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-[#101014] border border-white/[0.06] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1">
        <button
          type="button"
          onClick={() => onOpenDetail(imdbID, false)}
          className="block h-full w-full text-left cursor-pointer focus-visible:outline-none"
          aria-label={`View details for ${title}`}
        >
          <SmartPoster
            poster={poster}
            title={title}
            className="h-full w-full"
            imgClassName="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
        </button>

        {/* Quick-action hover / focus-within scrim */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#070709]/95 via-[#070709]/40 to-[#070709]/30 p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
          <div className="flex items-start justify-end gap-1.5 pointer-events-auto">
            {onRemove && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(imdbID);
                }}
                aria-label={`${removeLabel} ${title}`}
                title={removeLabel}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#070709]/80 text-[#F4F4F5] backdrop-blur-sm border border-white/[0.12] hover:border-white/30 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2 pointer-events-auto">
            <p className="text-sm font-semibold leading-snug text-[#F4F4F5] line-clamp-2">
              {title}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-[#D4D4D8]">
              <span className="font-mono-tabular">{year}</span>
              <span aria-hidden="true">·</span>
              <span>{formatTypeLabel(type)}</span>
              {showRating && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-[#E5A93B]">{rating}</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenDetail(imdbID, true);
                }}
                className="inline-flex flex-1 h-9 items-center justify-center gap-1.5 rounded-lg bg-[#E5A93B] px-3 text-xs font-semibold text-[#0A0907] hover:bg-[#F2B705] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                Watch
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWatchlist({
                    imdbID,
                    Title: title,
                    Year: year,
                    Type: type,
                    Poster: poster,
                  });
                }}
                aria-label={
                  inWatchlist ? `Remove ${title} from Watchlist` : `Add ${title} to Watchlist`
                }
                title={inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors shrink-0 cursor-pointer ${
                  inWatchlist
                    ? 'bg-[#F4F4F5] text-[#070709] border-[#F4F4F5]'
                    : 'bg-[#070709]/80 text-[#F4F4F5] border-white/[0.16] hover:border-white/40'
                }`}
              >
                {inWatchlist ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Unboxed editorial metadata below poster */}
      <div className="mt-2.5 flex flex-col gap-0.5 px-0.5">
        <button
          type="button"
          onClick={() => onOpenDetail(imdbID, false)}
          className="text-left text-sm font-medium text-[#F4F4F5] hover:text-[#E5A93B] transition-colors truncate cursor-pointer"
        >
          {title}
        </button>
        <div className="flex items-center gap-1.5 text-xs text-[#A1A1AA] truncate">
          <span className="font-mono-tabular">{year}</span>
          <span aria-hidden="true">·</span>
          <span>{formatTypeLabel(type)}</span>
          {progressLabel ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-[#E5A93B]">{progressLabel}</span>
            </>
          ) : showRating ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-[#E5A93B]">{rating}</span>
            </>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function MovieCardSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="aspect-[2/3] w-full rounded-xl skeleton" />
      <div className="mt-2.5 h-4 w-4/5 rounded skeleton" />
      <div className="mt-1.5 h-3 w-1/2 rounded skeleton" />
    </div>
  );
}
