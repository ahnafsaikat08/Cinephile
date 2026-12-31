import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AlertCircle, ArrowLeft, Bookmark, Check, Play, RotateCw} from 'lucide-react';
import {
  buildEmbedUrl,
  CINEMA_ASSETS,
  formatTypeLabel,
  getPosterCandidates,
  getShortRatingLabel,
  isValidValue,
  splitCsvList,
} from '../lib/media';
import {getSeasonEpisodes, getTitleDetails, OmdbNotConfiguredError} from '../lib/omdb';
import type {ContinueWatchingItem, OmdbDetail, OmdbEpisode} from '../types/omdb';
import {SeasonEpisodePicker} from './SeasonEpisodePicker';
import {SmartPoster} from './SmartPoster';
import {VideoPlayer} from './VideoPlayer';

interface DetailViewProps {
  imdbID: string;
  autoPlay?: boolean;
  inWatchlist: boolean;
  initialProgress: ContinueWatchingItem | null;
  onBack: () => void;
  onToggleWatchlist: (movie: OmdbDetail) => void;
  onRecordWatched: (entry: Omit<ContinueWatchingItem, 'watchedAt'>) => void;
  onMissingKey: () => void;
}

export function DetailView({
  imdbID,
  autoPlay = false,
  inWatchlist,
  initialProgress,
  onBack,
  onToggleWatchlist,
  onRecordWatched,
  onMissingKey,
}: DetailViewProps) {
  const [detail, setDetail] = useState<OmdbDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backdropSrc, setBackdropSrc] = useState<string>(CINEMA_ASSETS.heroBackdrop);

  const [playerOpen, setPlayerOpen] = useState(autoPlay);
  const [selectedSeason, setSelectedSeason] = useState<number>(initialProgress?.season ?? 1);
  const [selectedEpisode, setSelectedEpisode] = useState<number>(initialProgress?.episode ?? 1);
  const [selectedEpisodeTitle, setSelectedEpisodeTitle] = useState<string | undefined>(
    initialProgress?.episodeTitle
  );

  const [episodes, setEpisodes] = useState<OmdbEpisode[]>([]);
  const [episodesLoading, setEpisodesLoading] = useState(false);
  const [episodesError, setEpisodesError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [seasonReloadKey, setSeasonReloadKey] = useState(0);

  const playerSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPlayerOpen(autoPlay);
  }, [imdbID, autoPlay]);

  useEffect(() => {
    setSelectedSeason(initialProgress?.season ?? 1);
    setSelectedEpisode(initialProgress?.episode ?? 1);
    setSelectedEpisodeTitle(initialProgress?.episodeTitle);
  }, [imdbID, initialProgress?.season, initialProgress?.episode, initialProgress?.episodeTitle]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    getTitleDetails(imdbID, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        if (data.Response === 'False') {
          setDetail(null);
          setError(data.Error || 'Title details could not be found.');
          return;
        }
        setDetail(data);
        const {primary, fallback} = getPosterCandidates(data.Poster);
        setBackdropSrc(primary || fallback || CINEMA_ASSETS.heroBackdrop);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err instanceof OmdbNotConfiguredError) {
          onMissingKey();
          return;
        }
        setError(err instanceof Error ? err.message : 'Unable to load title details.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [imdbID, reloadKey, onMissingKey]);

  const isSeries = detail?.Type === 'series';
  const totalSeasons = useMemo(() => {
    const parsed = Number(detail?.totalSeasons);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 1;
  }, [detail?.totalSeasons]);

  // Fetch season episodes when viewing a TV series
  useEffect(() => {
    if (!detail || !isSeries) {
      setEpisodes([]);
      return;
    }

    const controller = new AbortController();
    setEpisodesLoading(true);
    setEpisodesError(null);

    getSeasonEpisodes(detail.imdbID, selectedSeason, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        if (res.Response === 'False') {
          setEpisodes([]);
          setEpisodesError(res.Error || 'Episode list unavailable for this season.');
          return;
        }
        const list = res.Episodes ?? [];
        setEpisodes(list);
        setSelectedEpisodeTitle((prev) => {
          if (prev) return prev;
          const matched = list.find((ep) => Number(ep.Episode) === selectedEpisode);
          return matched?.Title;
        });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setEpisodes([]);
        setEpisodesError(err instanceof Error ? err.message : 'Unable to load episode list.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setEpisodesLoading(false);
        }
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail, isSeries, selectedSeason, seasonReloadKey]);

  const scrollToPlayer = useCallback(() => {
    window.setTimeout(() => {
      playerSectionRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
    }, 60);
  }, []);

  useEffect(() => {
    if (autoPlay && detail && playerOpen) {
      onRecordWatched({
        imdbID: detail.imdbID,
        Title: detail.Title,
        Year: detail.Year,
        Type: detail.Type,
        Poster: detail.Poster,
        ...(isSeries
          ? {season: selectedSeason, episode: selectedEpisode, episodeTitle: selectedEpisodeTitle}
          : {}),
      });
      scrollToPlayer();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, detail?.imdbID]);

  const handleWatchNow = () => {
    if (!detail) return;
    setPlayerOpen(true);
    onRecordWatched({
      imdbID: detail.imdbID,
      Title: detail.Title,
      Year: detail.Year,
      Type: detail.Type,
      Poster: detail.Poster,
      ...(isSeries
        ? {season: selectedSeason, episode: selectedEpisode, episodeTitle: selectedEpisodeTitle}
        : {}),
    });
    scrollToPlayer();
  };

  const handleSelectSeason = (season: number) => {
    setSelectedSeason(season);
    setSelectedEpisode(1);
    setSelectedEpisodeTitle(undefined);
  };

  const handleSelectEpisode = (episode: number, episodeTitle?: string) => {
    if (!detail) return;
    setSelectedEpisode(episode);
    setSelectedEpisodeTitle(episodeTitle);
    setPlayerOpen(true);
    onRecordWatched({
      imdbID: detail.imdbID,
      Title: detail.Title,
      Year: detail.Year,
      Type: detail.Type,
      Poster: detail.Poster,
      season: selectedSeason,
      episode,
      episodeTitle,
    });
    scrollToPlayer();
  };

  const embedUrl = useMemo(() => {
    if (!detail) return null;
    return buildEmbedUrl(detail.imdbID, detail.Type, selectedSeason, selectedEpisode);
  }, [detail, selectedSeason, selectedEpisode]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="h-9 w-28 rounded-lg skeleton mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          <div className="md:col-span-4 lg:col-span-3">
            <div className="aspect-[2/3] w-full max-w-[300px] rounded-xl skeleton" />
          </div>
          <div className="md:col-span-8 lg:col-span-9 flex flex-col gap-4">
            <div className="h-12 w-3/4 rounded skeleton" />
            <div className="h-4 w-1/2 rounded skeleton" />
            <div className="flex gap-3 pt-2">
              <div className="h-16 w-28 rounded-lg skeleton" />
              <div className="h-16 w-28 rounded-lg skeleton" />
              <div className="h-16 w-28 rounded-lg skeleton" />
            </div>
            <div className="h-24 w-full max-w-2xl rounded skeleton mt-2" />
            <div className="flex gap-3 pt-2">
              <div className="h-11 w-36 rounded-lg skeleton" />
              <div className="h-11 w-40 rounded-lg skeleton" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-2 rounded-lg text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors mb-8 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>

        <div className="flex flex-col items-start gap-4 rounded-xl border border-white/[0.08] bg-[#101014] p-8">
          <div className="inline-flex items-center gap-2 text-[#E5A93B]">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
            <h1 className="text-lg font-semibold text-[#F4F4F5]">Unable to load title</h1>
          </div>
          <p className="text-sm text-[#A1A1AA]">
            {error || 'OMDb did not return details for this IMDb ID.'}
          </p>
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#E5A93B] px-4 text-sm font-semibold text-[#0A0907] hover:bg-[#F2B705] cursor-pointer"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              Try again
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-10 items-center rounded-lg border border-white/[0.14] px-4 text-sm font-medium text-[#F4F4F5] hover:bg-white/[0.06] cursor-pointer"
            >
              Return to Browse
            </button>
          </div>
        </div>
      </div>
    );
  }

  const genres = splitCsvList(detail.Genre);
  const metaParts: string[] = [];
  if (isValidValue(detail.Year)) metaParts.push(detail.Year);
  if (isValidValue(detail.Rated)) metaParts.push(detail.Rated);
  if (isValidValue(detail.Runtime)) metaParts.push(detail.Runtime);
  if (isValidValue(detail.Released)) metaParts.push(detail.Released);
  metaParts.push(formatTypeLabel(detail.Type));

  const ratings = (detail.Ratings ?? []).filter(
    (r) => isValidValue(r.Source) && isValidValue(r.Value)
  );
  const hasImdbFallback =
    isValidValue(detail.imdbRating) &&
    !ratings.some((r) => r.Source.toLowerCase().includes('internet movie database'));

  const credits: {label: string; value: string}[] = [];
  if (isValidValue(detail.Director)) credits.push({label: 'Director', value: detail.Director});
  if (isValidValue(detail.Writer)) credits.push({label: 'Writers', value: detail.Writer});
  if (isValidValue(detail.Actors)) credits.push({label: 'Cast', value: detail.Actors});
  if (isValidValue(detail.Awards)) credits.push({label: 'Awards', value: detail.Awards});
  if (isValidValue(detail.BoxOffice)) credits.push({label: 'Box Office', value: detail.BoxOffice});
  if (isValidValue(detail.Language)) credits.push({label: 'Language', value: detail.Language});
  if (isValidValue(detail.Country)) credits.push({label: 'Country', value: detail.Country});
  if (isSeries && isValidValue(detail.totalSeasons)) {
    credits.push({label: 'Seasons', value: detail.totalSeasons});
  }

  const playerSubtitle = isSeries
    ? `Season ${selectedSeason} · Episode ${selectedEpisode}${
        selectedEpisodeTitle ? ` — ${selectedEpisodeTitle}` : ''
      }`
    : `${detail.Year} · ${detail.imdbID}`;

  return (
    <div className="relative min-h-[calc(100vh-4rem)] pb-20">
      {/* Blurred dark-scrimmed backdrop paired with crisp foreground poster card */}
      <div className="relative overflow-hidden border-b border-white/[0.08]">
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
            className="h-full w-full scale-110 object-cover object-center blur-2xl opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#070709]/70 via-[#070709]/82 to-[#070709]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070709]/92 via-[#070709]/70 to-[#070709]/85" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pb-16">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-2 rounded-lg text-sm font-medium text-[#D4D4D8] hover:text-[#E5A93B] transition-colors mb-8 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Crisp 2:3 Poster Card */}
            <div className="md:col-span-4 lg:col-span-3 flex justify-start">
              <div className="aspect-[2/3] w-56 sm:w-64 md:w-full max-w-[300px] overflow-hidden rounded-xl border border-white/[0.14] shadow-2xl shadow-black/70">
                <SmartPoster poster={detail.Poster} title={detail.Title} eager className="h-full w-full" />
              </div>
            </div>

            {/* Metadata, Ratings & Primary Actions */}
            <div className="md:col-span-8 lg:col-span-9 flex flex-col items-start gap-5">
              <div className="flex flex-col gap-2.5">
                <h1 className="font-display text-[clamp(2.1rem,4vw,3.6rem)] font-semibold leading-[1.08] tracking-tight text-[#F4F4F5] text-balance">
                  {detail.Title}
                </h1>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#D4D4D8]">
                  {metaParts.map((part, idx) => (
                    <span key={`${part}-${idx}`} className="inline-flex items-center gap-2.5">
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-[#71717A]">
                          ·
                        </span>
                      )}
                      <span className={/^\d/.test(part) ? 'font-mono-tabular' : ''}>{part}</span>
                    </span>
                  ))}
                </div>

                {genres.length > 0 && (
                  <p className="text-sm text-[#A1A1AA]">{genres.join(' · ')}</p>
                )}
              </div>

              {/* Ratings Badges (IMDb, Rotten Tomatoes, Metacritic) */}
              {(ratings.length > 0 || hasImdbFallback) && (
                <div className="flex flex-wrap items-stretch gap-2.5">
                  {ratings.map((rating) => {
                    const shortLabel = getShortRatingLabel(rating.Source);
                    const isImdb = shortLabel === 'IMDb';
                    return (
                      <div
                        key={rating.Source}
                        className={`flex flex-col justify-center rounded-lg border px-3.5 py-2 ${
                          isImdb
                            ? 'bg-[#E5A93B]/10 border-[#E5A93B]/45'
                            : 'bg-[#101014]/85 border-white/[0.12]'
                        }`}
                      >
                        <span
                          className={`text-[11px] font-medium ${
                            isImdb ? 'text-[#E5A93B]' : 'text-[#A1A1AA]'
                          }`}
                        >
                          {shortLabel}
                        </span>
                        <span className="font-mono-tabular text-base font-semibold text-[#F4F4F5]">
                          {rating.Value}
                        </span>
                      </div>
                    );
                  })}

                  {hasImdbFallback && (
                    <div className="flex flex-col justify-center rounded-lg border bg-[#E5A93B]/10 border-[#E5A93B]/45 px-3.5 py-2">
                      <span className="text-[11px] font-medium text-[#E5A93B]">IMDb</span>
                      <span className="font-mono-tabular text-base font-semibold text-[#F4F4F5]">
                        {detail.imdbRating}/10
                      </span>
                    </div>
                  )}

                  {isValidValue(detail.imdbVotes) && (
                    <div className="flex flex-col justify-center rounded-lg border border-white/[0.08] bg-[#101014]/60 px-3.5 py-2">
                      <span className="text-[11px] font-medium text-[#A1A1AA]">IMDb Votes</span>
                      <span className="font-mono-tabular text-base font-medium text-[#D4D4D8]">
                        {detail.imdbVotes}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Full Plot */}
              {isValidValue(detail.Plot) && (
                <p className="max-w-[68ch] text-[15px] leading-relaxed text-[#E4E4E7]">
                  {detail.Plot}
                </p>
              )}

              {/* Primary CTA row */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleWatchNow}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#E5A93B] px-6 text-sm font-semibold text-[#0A0907] hover:bg-[#F2B705] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  {playerOpen
                    ? 'Playing Below'
                    : isSeries && initialProgress?.episode
                      ? `Resume S${selectedSeason} · E${selectedEpisode}`
                      : 'Watch Now'}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWatchlist(detail)}
                  className={`inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    inWatchlist
                      ? 'bg-[#F4F4F5] text-[#070709] border-[#F4F4F5] hover:bg-[#E4E4E7]'
                      : 'bg-white/[0.06] text-[#F4F4F5] border-white/[0.14] hover:bg-white/[0.12]'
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
                      Add to Watchlist
                    </>
                  )}
                </button>

              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content sections: Player, Episodes, Credits */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 flex flex-col gap-10">
        {playerOpen && embedUrl && (
          <div ref={playerSectionRef} className="scroll-mt-24">
            <VideoPlayer
              embedUrl={embedUrl}
              title={detail.Title}
              subtitle={playerSubtitle}
              onClose={() => setPlayerOpen(false)}
            />
          </div>
        )}

        {isSeries && (
          <SeasonEpisodePicker
            totalSeasons={totalSeasons}
            selectedSeason={selectedSeason}
            selectedEpisode={selectedEpisode}
            episodes={episodes}
            loading={episodesLoading}
            error={episodesError}
            onSelectSeason={handleSelectSeason}
            onSelectEpisode={handleSelectEpisode}
            onRetry={() => setSeasonReloadKey((k) => k + 1)}
          />
        )}

        {/* Editorial Credits Table */}
        {credits.length > 0 && (
          <section className="border-t border-white/[0.08] pt-8">
            <h2 className="font-display text-xl font-semibold text-[#F4F4F5] mb-4">
              Credits &amp; Details
            </h2>
            <dl className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
              {credits.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-6 py-3.5 text-sm"
                >
                  <dt className="sm:col-span-3 lg:col-span-2 font-medium text-[#A1A1AA]">
                    {row.label}
                  </dt>
                  <dd
                    className={`sm:col-span-9 lg:col-span-10 text-[#F4F4F5] ${
                      row.label === 'Box Office' || row.label === 'Seasons'
                        ? 'font-mono-tabular'
                        : ''
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </div>
  );
}
