import {useMemo, useState} from 'react';
import {Bookmark} from 'lucide-react';
import type {FilterType, MediaType, WatchlistItem} from '../types/omdb';
import {MovieCard} from './MovieCard';

interface WatchlistViewProps {
  items: WatchlistItem[];
  onBrowse: () => void;
  onOpenDetail: (imdbID: string, autoPlay?: boolean) => void;
  onToggleWatchlist: (entry: {
    imdbID: string;
    Title: string;
    Year: string;
    Type: MediaType;
    Poster: string;
  }) => void;
  onRemove: (imdbID: string) => void;
}

const TABS: {id: FilterType; label: string}[] = [
  {id: 'all', label: 'All'},
  {id: 'movie', label: 'Movies'},
  {id: 'series', label: 'Series'},
];

export function WatchlistView({
  items,
  onBrowse,
  onOpenDetail,
  onToggleWatchlist,
  onRemove,
}: WatchlistViewProps) {
  const [filter, setFilter] = useState<FilterType>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((item) => item.Type === filter);
  }, [items, filter]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-20 flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#F4F4F5]">
            Watchlist
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA] font-mono-tabular">
            {items.length} saved {items.length === 1 ? 'title' : 'titles'} in this browser
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex items-center gap-1 rounded-lg bg-[#101014] p-1 border border-white/[0.08]">
            {TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#E5A93B] text-[#0A0907]'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.05]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-white/[0.08] bg-[#101014] px-6 py-20 text-center gap-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.06] text-[#E5A93B]">
            <Bookmark className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="max-w-md">
            <h2 className="font-display text-xl text-[#F4F4F5]">Your Watchlist is empty</h2>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">
              Save movies and series as you browse to keep track of what you want to watch next.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowse}
            className="mt-1 inline-flex h-10 items-center rounded-lg bg-[#E5A93B] px-5 text-sm font-semibold text-[#0A0907] hover:bg-[#F2B705] transition-colors cursor-pointer"
          >
            Browse Catalog
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-white/[0.08] bg-[#101014] px-6 py-14 text-center gap-3">
          <p className="text-sm text-[#A1A1AA]">
            No {filter === 'movie' ? 'movies' : 'series'} saved in your Watchlist yet.
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="h-9 rounded-lg border border-white/[0.14] px-4 text-xs font-medium text-[#F4F4F5] hover:bg-white/[0.06] cursor-pointer"
          >
            Show all saved titles
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-8">
          {filtered.map((item) => (
            <MovieCard
              key={item.imdbID}
              imdbID={item.imdbID}
              title={item.Title}
              year={item.Year}
              type={item.Type}
              poster={item.Poster}
              inWatchlist
              onOpenDetail={onOpenDetail}
              onToggleWatchlist={onToggleWatchlist}
              onRemove={onRemove}
              removeLabel="Remove from Watchlist"
            />
          ))}
        </div>
      )}
    </div>
  );
}
