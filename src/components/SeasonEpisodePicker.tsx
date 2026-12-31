import {AlertCircle, Loader2, Play} from 'lucide-react';
import {isValidValue} from '../lib/media';
import type {OmdbEpisode} from '../types/omdb';

interface SeasonEpisodePickerProps {
  totalSeasons: number;
  selectedSeason: number;
  selectedEpisode: number;
  episodes: OmdbEpisode[];
  loading: boolean;
  error: string | null;
  onSelectSeason: (season: number) => void;
  onSelectEpisode: (episode: number, episodeTitle?: string) => void;
  onRetry: () => void;
}

export function SeasonEpisodePicker({
  totalSeasons,
  selectedSeason,
  selectedEpisode,
  episodes,
  loading,
  error,
  onSelectSeason,
  onSelectEpisode,
  onRetry,
}: SeasonEpisodePickerProps) {
  const seasonCount = Math.max(1, Math.min(50, totalSeasons));
  const seasonNumbers = Array.from({length: seasonCount}, (_, i) => i + 1);

  return (
    <section className="flex flex-col gap-4 border-t border-white/[0.08] pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#F4F4F5]">Episodes</h2>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            Select a season and episode to load it in the player.
          </p>
        </div>

        {/* Season selector: clean dropdown if many seasons, segmented buttons if compact */}
        {seasonCount > 8 ? (
          <label className="inline-flex items-center gap-2 text-sm text-[#A1A1AA]">
            <span>Season</span>
            <select
              value={selectedSeason}
              onChange={(e) => onSelectSeason(Number(e.target.value))}
              className="h-9 rounded-lg bg-[#101014] border border-white/[0.14] px-3 text-sm font-mono-tabular text-[#F4F4F5] focus:border-[#E5A93B] focus:outline-none cursor-pointer"
            >
              {seasonNumbers.map((num) => (
                <option key={num} value={num}>
                  Season {num}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#101014] p-1 border border-white/[0.08]">
            {seasonNumbers.map((num) => {
              const active = num === selectedSeason;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => onSelectSeason(num)}
                  className={`h-8 rounded-md px-3 text-xs font-medium font-mono-tabular transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#E5A93B] text-[#0A0907]'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.05]'
                  }`}
                >
                  S{num}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {loading && (
        <div className="flex items-center gap-2.5 py-6 text-sm text-[#A1A1AA]">
          <Loader2 className="h-4 w-4 animate-spin text-[#E5A93B]" aria-hidden="true" />
          <span>Loading Season {selectedSeason} episodes...</span>
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#101014] border border-white/[0.08] p-4">
          <div className="inline-flex items-center gap-2 text-sm text-[#D4D4D8]">
            <AlertCircle className="h-4 w-4 text-[#E5A93B] shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectEpisode(selectedEpisode)}
              className="h-8 rounded-md bg-white/[0.08] px-3 text-xs font-medium text-[#F4F4F5] hover:bg-white/[0.14] cursor-pointer"
            >
              Play S{selectedSeason} · E{selectedEpisode}
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="h-8 rounded-md border border-white/[0.12] px-3 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {!loading && !error && episodes.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {episodes.map((ep) => {
            const epNumber = Number(ep.Episode) || 1;
            const isActive = epNumber === selectedEpisode;
            const hasRating = isValidValue(ep.imdbRating);

            return (
              <button
                key={ep.imdbID || `s${selectedSeason}e${ep.Episode}`}
                type="button"
                onClick={() => onSelectEpisode(epNumber, ep.Title)}
                className={`group flex items-start gap-3 rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#17171D] border-[#E5A93B]/70'
                    : 'bg-[#101014] border-white/[0.08] hover:border-white/[0.2] hover:bg-[#17171D]'
                }`}
              >
                <span
                  className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-mono-tabular text-xs font-semibold ${
                    isActive
                      ? 'bg-[#E5A93B] text-[#0A0907]'
                      : 'bg-white/[0.06] text-[#D4D4D8] group-hover:bg-white/[0.12]'
                  }`}
                >
                  {isActive ? (
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  ) : (
                    String(epNumber).padStart(2, '0')
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium truncate ${
                      isActive ? 'text-[#E5A93B]' : 'text-[#F4F4F5]'
                    }`}
                  >
                    {ep.Title || `Episode ${epNumber}`}
                  </p>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#A1A1AA] font-mono-tabular">
                    <span>E{String(epNumber).padStart(2, '0')}</span>
                    {isValidValue(ep.Released) && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{ep.Released}</span>
                      </>
                    )}
                    {hasRating && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#E5A93B]">{ep.imdbRating}</span>
                      </>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Fallback manual episode input when OMDb has no episode listing */}
      {!loading && !error && episodes.length === 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-[#101014] border border-white/[0.08] p-4 text-sm text-[#A1A1AA]">
          <span>No episode titles returned for Season {selectedSeason}. Jump to episode:</span>
          <div className="inline-flex items-center gap-2">
            {[1, 2, 3, 4, 5, 6].map((epNum) => (
              <button
                key={epNum}
                type="button"
                onClick={() => onSelectEpisode(epNum)}
                className={`h-8 w-8 rounded-md font-mono-tabular text-xs font-medium cursor-pointer ${
                  selectedEpisode === epNum
                    ? 'bg-[#E5A93B] text-[#0A0907]'
                    : 'bg-white/[0.06] text-[#F4F4F5] hover:bg-white/[0.12]'
                }`}
              >
                {epNum}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
