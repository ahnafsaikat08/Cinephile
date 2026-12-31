import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import {QUICK_SEARCH_SUGGESTIONS, YEAR_PRESETS} from '../lib/catalog';
import {formatYearInput} from '../lib/media';
import type {
  ContinueWatchingItem,
  FilterType,
  MediaType,
  OmdbDetail,
  OmdbSearchItem,
} from '../types/omdb';
import {HeroBanner} from './HeroBanner';
import {MovieCard, MovieCardSkeleton} from './MovieCard';

interface BrowseViewProps {
  mode: 'browse' | 'movies' | 'series';
  heroMovie: OmdbDetail | null;
  curatedMovies: OmdbDetail[];
  curatedSeries: OmdbDetail[];
  curatedLoading: boolean;
  curatedError: string | null;
  onRetryCurated: () => void;

  continueItems: ContinueWatchingItem[];
  onRemoveContinue: (imdbID: string) => void;
  onClearContinue: () => void;

  // Search state
  searchQuery: string;
  activeQuery: string;
  filterType: FilterType;
  filterYear: string;
  page: number;
  searchResults: OmdbSearchItem[];
  totalResults: number;
  searchLoading: boolean;
  searchError: string | null;
  onQuickSearch: (term: string) => void;
  onFilterTypeChange: (type: FilterType) => void;
  onFilterYearChange: (year: string) => void;
  onPageChange: (nextPage: number) => void;
  onResetFilters: () => void;
  onRetrySearch: () => void;

  isInWatchlist: (imdbID: string) => boolean;
  onOpenDetail: (imdbID: string, autoPlay?: boolean) => void;
  onToggleWatchlist: (entry: {
    imdbID: string;
    Title: string;
    Year: string;
    Type: MediaType;
    Poster: string;
  }) => void;
}

const FILTER_OPTIONS: {id: FilterType; label: string}[] = [
  {id: 'all', label: 'All'},
  {id: 'movie', label: 'Movies'},
  {id: 'series', label: 'Series'},
];

export function BrowseView({
  mode,
  heroMovie,
  curatedMovies,
  curatedSeries,
  curatedLoading,
  curatedError,
  onRetryCurated,
  continueItems,
  onRemoveContinue,
  onClearContinue,
  searchQuery,
  activeQuery,
  filterType,
  filterYear,
  page,
  searchResults,
  totalResults,
  searchLoading,
  searchError,
  onQuickSearch,
  onFilterTypeChange,
  onFilterYearChange,
  onPageChange,
  onResetFilters,
  onRetrySearch,
  isInWatchlist,
  onOpenDetail,
  onToggleWatchlist,
}: BrowseViewProps) {
  const isSearching = activeQuery.trim().length > 0;
  const totalPages = Math.max(1, Math.ceil(totalResults / 10));
  const hasFilters = filterType !== 'all' || filterYear.length > 0;

  return (
    <div className="flex flex-col pb-20">
      {/* Hero Banner on Home Browse (hidden during active search) */}
      {!isSearching && mode === 'browse' && (
        <HeroBanner
          movie={heroMovie}
          loading={curatedLoading}
          inWatchlist={heroMovie ? isInWatchlist(heroMovie.imdbID) : false}
          onWatch={(id) => onOpenDetail(id, true)}
          onOpenDetail={(id) => onOpenDetail(id, false)}
          onToggleWatchlist={(movie) =>
            onToggleWatchlist({
              imdbID: movie.imdbID,
              Title: movie.Title,
              Year: movie.Year,
              Type: movie.Type,
              Poster: movie.Poster,
            })
          }
        />
      )}

      {/* Main Content Container */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 flex flex-col gap-12">
        {/* Compact Filter Bar (always visible during search or Movies/Series tabs) */}
        {(isSearching || mode !== 'browse') && (
          <section className="flex flex-col gap-4 border-b border-white/[0.08] pb-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-semibold tracking-tight text-[#F4F4F5]">
                  {isSearching
                    ? `Results for “${activeQuery}”`
                    : mode === 'movies'
                      ? 'Movies'
                      : 'TV Series'}
                </h1>
                {isSearching && !searchLoading && !searchError && (
                  <p className="mt-1 text-sm text-[#A1A1AA] font-mono-tabular">
                    {totalResults.toLocaleString()} titles found
                    {totalPages > 1 ? ` · Page ${page} of ${totalPages}` : ''}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Interactive Type Segmented Control */}
                <div
                  role="group"
                  aria-label="Filter by type"
                  className="flex items-center gap-1 rounded-lg bg-[#101014] p-1 border border-white/[0.08]"
                >
                  {FILTER_OPTIONS.map((option) => {
                    const active = filterType === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => onFilterTypeChange(option.id)}
                        className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#E5A93B] text-[#0A0907]'
                            : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.05]'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>

                {/* Release Year filter */}
                <div className="relative flex items-center">
                  <SlidersHorizontal
                    className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#71717A]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={filterYear}
                    onChange={(e) => onFilterYearChange(formatYearInput(e.target.value))}
                    placeholder="Year"
                    aria-label="Filter by release year"
                    className="h-10 w-24 rounded-lg bg-[#101014] border border-white/[0.1] pl-8 pr-7 font-mono-tabular text-xs text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#E5A93B] focus:outline-none"
                  />
                  {filterYear && (
                    <button
                      type="button"
                      onClick={() => onFilterYearChange('')}
                      aria-label="Clear year filter"
                      className="absolute right-2 text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {(hasFilters || isSearching) && (
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="h-10 rounded-lg border border-white/[0.12] px-3 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-white/[0.25] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Quick Year presets */}
            {isSearching && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#71717A] mr-1">Years:</span>
                {YEAR_PRESETS.map((yr) => {
                  const active = filterYear === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => onFilterYearChange(active ? '' : yr)}
                      className={`font-mono-tabular px-2 py-1 rounded transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E5A93B]/15 text-[#E5A93B]'
                          : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.06]'
                      }`}
                    >
                      {yr}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Search Results View */}
        {isSearching && (
          <section className="flex flex-col gap-8">
            {searchLoading && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-8">
                {Array.from({length: 10}).map((_, idx) => (
                  <MovieCardSkeleton key={idx} />
                ))}
              </div>
            )}

            {!searchLoading && searchError && (
              <div className="flex flex-col items-center justify-center rounded-xl border border-white/[0.08] bg-[#101014] px-6 py-16 text-center gap-4">
                <Search className="h-7 w-7 text-[#E5A93B]/80" aria-hidden="true" />
                <div className="max-w-md">
                  <h2 className="font-display text-xl text-[#F4F4F5]">No matching titles</h2>
                  <p className="mt-1.5 text-sm text-[#A1A1AA]">{searchError}</p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={onRetrySearch}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/[0.08] border border-white/[0.12] px-4 text-xs font-medium text-[#F4F4F5] hover:bg-white/[0.14] cursor-pointer"
                  >
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Retry
                  </button>
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        onFilterTypeChange('all');
                        onFilterYearChange('');
                      }}
                      className="inline-flex h-9 items-center rounded-lg border border-white/[0.12] px-4 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer"
                    >
                      Remove filters
                    </button>
                  )}
                </div>

                <div className="pt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#A1A1AA]">
                  <span className="text-[#71717A]">Try:</span>
                  {QUICK_SEARCH_SUGGESTIONS.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => onQuickSearch(term)}
                      className="rounded-md bg-white/[0.05] px-2.5 py-1 hover:bg-white/[0.1] hover:text-[#F4F4F5] transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!searchLoading && !searchError && searchResults.length > 0 && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-8">
                  {searchResults.map((item) => (
                    <MovieCard
                      key={item.imdbID}
                      imdbID={item.imdbID}
                      title={item.Title}
                      year={item.Year}
                      type={item.Type}
                      poster={item.Poster}
                      inWatchlist={isInWatchlist(item.imdbID)}
                      onOpenDetail={onOpenDetail}
                      onToggleWatchlist={onToggleWatchlist}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => onPageChange(page - 1)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#101014] px-4 text-sm font-medium text-[#F4F4F5] hover:bg-[#17171D] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Previous
                    </button>

                    <span className="font-mono-tabular text-sm text-[#A1A1AA]">
                      Page <span className="text-[#F4F4F5] font-medium">{page}</span> of{' '}
                      <span className="text-[#F4F4F5] font-medium">{totalPages}</span>
                    </span>

                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => onPageChange(page + 1)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#101014] px-4 text-sm font-medium text-[#F4F4F5] hover:bg-[#17171D] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* Default Home / Movies / Series Curated Shelves */}
        {!isSearching && (
          <>
            {/* Quick Explore prompt strip */}
            {mode === 'browse' && !searchQuery && (
              <section className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-6">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#71717A] mr-1">Explore searches:</span>
                  {QUICK_SEARCH_SUGGESTIONS.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => onQuickSearch(term)}
                      className="rounded-md bg-[#101014] border border-white/[0.08] px-3 py-1.5 text-[#D4D4D8] hover:border-[#E5A93B]/60 hover:text-[#E5A93B] transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>

                {/* Inline compact Year filter shortcut that searches on quick click */}
              </section>
            )}

            {/* Curated Load Error */}
            {curatedError && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#101014] p-5">
                <div className="inline-flex items-center gap-2.5 text-sm text-[#D4D4D8]">
                  <AlertCircle className="h-4 w-4 text-[#E5A93B] shrink-0" aria-hidden="true" />
                  <span>{curatedError}</span>
                </div>
                <button
                  type="button"
                  onClick={onRetryCurated}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#E5A93B] px-4 text-xs font-semibold text-[#0A0907] hover:bg-[#F2B705] cursor-pointer"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </button>
              </div>
            )}

            {/* Continue Watching Shelf */}
            {mode === 'browse' && continueItems.length > 0 && (
              <section className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F4F4F5]">
                    Continue Watching
                  </h2>
                  <button
                    type="button"
                    onClick={onClearContinue}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear history
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-8">
                  {continueItems.slice(0, 6).map((item) => (
                    <MovieCard
                      key={item.imdbID}
                      imdbID={item.imdbID}
                      title={item.Title}
                      year={item.Year}
                      type={item.Type}
                      poster={item.Poster}
                      progressLabel={
                        item.Type === 'series' && item.season && item.episode
                          ? `S${item.season} · E${item.episode}`
                          : 'Resume'
                      }
                      inWatchlist={isInWatchlist(item.imdbID)}
                      onOpenDetail={onOpenDetail}
                      onToggleWatchlist={onToggleWatchlist}
                      onRemove={onRemoveContinue}
                      removeLabel="Remove from Continue Watching"
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Popular Movies */}
            {(mode === 'browse' || mode === 'movies') && (
              <section className="flex flex-col gap-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F4F4F5]">
                    Popular Movies
                  </h2>
                  <span className="text-xs text-[#71717A] font-mono-tabular">
                    {curatedLoading ? '...' : `${curatedMovies.length} titles`}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-8">
                  {curatedLoading && curatedMovies.length === 0
                    ? Array.from({length: 6}).map((_, idx) => <MovieCardSkeleton key={idx} />)
                    : curatedMovies.map((movie) => (
                        <MovieCard
                          key={movie.imdbID}
                          imdbID={movie.imdbID}
                          title={movie.Title}
                          year={movie.Year}
                          type={movie.Type}
                          poster={movie.Poster}
                          rating={movie.imdbRating}
                          inWatchlist={isInWatchlist(movie.imdbID)}
                          onOpenDetail={onOpenDetail}
                          onToggleWatchlist={onToggleWatchlist}
                        />
                      ))}
                </div>
              </section>
            )}

            {/* Popular Series */}
            {(mode === 'browse' || mode === 'series') && (
              <section className="flex flex-col gap-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F4F4F5]">
                    Acclaimed Series
                  </h2>
                  <span className="text-xs text-[#71717A] font-mono-tabular">
                    {curatedLoading ? '...' : `${curatedSeries.length} titles`}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-8">
                  {curatedLoading && curatedSeries.length === 0
                    ? Array.from({length: 6}).map((_, idx) => <MovieCardSkeleton key={idx} />)
                    : curatedSeries.map((series) => (
                        <MovieCard
                          key={series.imdbID}
                          imdbID={series.imdbID}
                          title={series.Title}
                          year={series.Year}
                          type={series.Type}
                          poster={series.Poster}
                          rating={series.imdbRating}
                          inWatchlist={isInWatchlist(series.imdbID)}
                          onOpenDetail={onOpenDetail}
                          onToggleWatchlist={onToggleWatchlist}
                        />
                      ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
