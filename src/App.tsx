import {useCallback, useEffect, useRef, useState} from 'react';
import {ApiSetupNotice} from './components/ApiSetupNotice';
import {BrowseView} from './components/BrowseView';
import {DetailView} from './components/DetailView';
import {DevToolsGuard} from './components/DevToolsGuard';
import {Navbar} from './components/Navbar';
import {WatchlistView} from './components/WatchlistView';
import {FEATURED_MOVIE_IDS, FEATURED_SERIES_IDS, HERO_IMDB_IDS} from './lib/catalog';
import {useContinueWatching, useDebouncedValue, useWatchlist} from './lib/hooks';
import {isValidImdbId} from './lib/media';
import {
  checkOmdbAvailability,
  loadCuratedTitles,
  OmdbNotConfiguredError,
  searchTitles,
} from './lib/omdb';
import type {AppView, FilterType, MediaType, OmdbDetail, OmdbSearchItem} from './types/omdb';

interface ParsedRoute {
  view: AppView;
  imdbID: string | null;
  autoPlay: boolean;
}

function parseHashRoute(hash: string): ParsedRoute {
  const cleaned = hash.replace(/^#/, '');
  const [pathPart, queryPart = ''] = cleaned.split('?');
  const path = pathPart.replace(/\/+$/, '') || '/browse';

  if (path.startsWith('/title/')) {
    const id = path.slice('/title/'.length).trim();
    if (isValidImdbId(id)) {
      const params = new URLSearchParams(queryPart);
      return {view: 'detail', imdbID: id, autoPlay: params.get('play') === '1'};
    }
  }

  if (path === '/movies') return {view: 'movies', imdbID: null, autoPlay: false};
  if (path === '/series') return {view: 'series', imdbID: null, autoPlay: false};
  if (path === '/watchlist') return {view: 'watchlist', imdbID: null, autoPlay: false};
  return {view: 'browse', imdbID: null, autoPlay: false};
}

function buildHash(route: ParsedRoute): string {
  if (route.view === 'detail' && route.imdbID) {
    return `#/title/${route.imdbID}${route.autoPlay ? '?play=1' : ''}`;
  }
  return `#/${route.view}`;
}

export default function App() {
  const [route, setRoute] = useState<ParsedRoute>(() => parseHashRoute(window.location.hash));
  const lastListViewRef = useRef<Exclude<AppView, 'detail'>>('browse');
  const scrollPositionsRef = useRef<Record<string, number>>({});

  // API configuration state
  const [apiStatus, setApiStatus] = useState<'checking' | 'ready' | 'missing'>('checking');
  const [configRetryNonce, setConfigRetryNonce] = useState(0);

  // Curated Home shelves (12 seed titles total, heavily cached) + any extra Hero IDs
  const [curatedMovies, setCuratedMovies] = useState<OmdbDetail[]>([]);
  const [curatedSeries, setCuratedSeries] = useState<OmdbDetail[]>([]);
  const [extraHeroTitles, setExtraHeroTitles] = useState<OmdbDetail[]>([]);
  const [curatedLoading, setCuratedLoading] = useState(false);
  const [curatedError, setCuratedError] = useState<string | null>(null);
  const [curatedNonce, setCuratedNonce] = useState(0);

  // Search & Filters
  const [searchInput, setSearchInput] = useState('');
  const [forcedQuery, setForcedQuery] = useState<string | null>(null);
  const debouncedInput = useDebouncedValue(searchInput, 400);
  const activeQuery = (forcedQuery ?? debouncedInput).trim();

  const [filterType, setFilterType] = useState<FilterType>('all');
  const [filterYear, setFilterYear] = useState('');
  const [page, setPage] = useState(1);
  const [searchResults, setSearchResults] = useState<OmdbSearchItem[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchNonce, setSearchNonce] = useState(0);

  // Watchlist & Continue Watching (localStorage)
  const {watchlist, isInWatchlist, toggleWatchlist, removeFromWatchlist} = useWatchlist();
  const {
    continueItems,
    recordWatched,
    removeContinueItem,
    clearContinueHistory,
    getProgress,
  } = useContinueWatching();

  // Toast message
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Sync route with browser hash / Back-Forward buttons
  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute(window.location.hash);
      setRoute(next);
      if (next.view !== 'detail') {
        lastListViewRef.current = next.view;
        if (next.view === 'movies') setFilterType('movie');
        else if (next.view === 'series') setFilterType('series');
        else if (next.view === 'browse') setFilterType('all');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Sync initial filterType when opening directly at #/movies or #/series
  useEffect(() => {
    if (route.view === 'movies') setFilterType('movie');
    if (route.view === 'series') setFilterType('series');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check OMDb API key availability (proxy first, client key fallback)
  useEffect(() => {
    let active = true;
    setApiStatus('checking');

    checkOmdbAvailability(configRetryNonce > 0)
      .then((availability) => {
        if (!active) return;
        setApiStatus(availability.configured ? 'ready' : 'missing');
      })
      .catch(() => {
        if (!active) return;
        setApiStatus('missing');
      });

    return () => {
      active = false;
    };
  }, [configRetryNonce]);

  // Load lean curated catalog (6 movies + 6 series = 12 titles) once API is ready
  useEffect(() => {
    if (apiStatus !== 'ready') return;
    const controller = new AbortController();
    setCuratedLoading(true);
    setCuratedError(null);

    const curatedIdSet = new Set<string>([...FEATURED_MOVIE_IDS, ...FEATURED_SERIES_IDS]);
    const extraHeroIds = HERO_IMDB_IDS.filter((id) => !curatedIdSet.has(id));

    Promise.all([
      loadCuratedTitles(FEATURED_MOVIE_IDS, controller.signal),
      loadCuratedTitles(FEATURED_SERIES_IDS, controller.signal),
      extraHeroIds.length > 0
        ? loadCuratedTitles(extraHeroIds, controller.signal)
        : Promise.resolve<OmdbDetail[]>([]),
    ])
      .then(([movies, series, extraHeroes]) => {
        if (controller.signal.aborted) return;
        setCuratedMovies(movies);
        setCuratedSeries(series);
        setExtraHeroTitles(extraHeroes);
        if (movies.length === 0 && series.length === 0 && extraHeroes.length === 0) {
          setCuratedError('Could not load featured titles from OMDb. Verify your API key and try again.');
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err instanceof OmdbNotConfiguredError) {
          setApiStatus('missing');
          return;
        }
        setCuratedError(
          err instanceof Error ? err.message : 'Unable to reach OMDb right now.'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCuratedLoading(false);
        }
      });

    return () => controller.abort();
  }, [apiStatus, curatedNonce]);

  // Reset pagination when search query or filters change
  useEffect(() => {
    setPage(1);
  }, [activeQuery, filterType, filterYear]);

  // Execute debounced/submitted OMDb search
  useEffect(() => {
    if (apiStatus !== 'ready') return;
    if (!activeQuery) {
      setSearchResults([]);
      setTotalResults(0);
      setSearchError(null);
      setSearchLoading(false);
      return;
    }

    const controller = new AbortController();
    setSearchLoading(true);
    setSearchError(null);

    searchTitles({
      query: activeQuery,
      type: filterType,
      year: filterYear,
      page,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        if (res.Response === 'False') {
          setSearchResults([]);
          setTotalResults(0);
          setSearchError(res.Error || 'No titles found matching your search.');
          return;
        }
        const unique = new Map<string, OmdbSearchItem>();
        for (const item of res.Search ?? []) {
          if (item.imdbID && !unique.has(item.imdbID)) {
            unique.set(item.imdbID, item);
          }
        }
        setSearchResults(Array.from(unique.values()));
        setTotalResults(Number(res.totalResults) || unique.size);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err instanceof OmdbNotConfiguredError) {
          setApiStatus('missing');
          return;
        }
        setSearchResults([]);
        setTotalResults(0);
        setSearchError(err instanceof Error ? err.message : 'Search request failed.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      });

    return () => controller.abort();
  }, [apiStatus, activeQuery, filterType, filterYear, page, searchNonce]);

  const navigate = useCallback((next: ParsedRoute) => {
    if (next.view !== 'detail') {
      lastListViewRef.current = next.view;
    }
    const targetHash = buildHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(next);
  }, []);

  const handleNavTab = useCallback(
    (view: Exclude<AppView, 'detail'>) => {
      if (view === 'movies') setFilterType('movie');
      else if (view === 'series') setFilterType('series');
      else if (view === 'browse') {
        setFilterType('all');
        setFilterYear('');
        setSearchInput('');
        setForcedQuery(null);
      }

      navigate({view, imdbID: null, autoPlay: false});
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [navigate]
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchInput(value);
      setForcedQuery(null);
      if (value.trim().length > 0 && (route.view === 'detail' || route.view === 'watchlist')) {
        navigate({view: 'browse', imdbID: null, autoPlay: false});
      }
    },
    [route.view, navigate]
  );

  const handleSearchSubmit = useCallback(
    (value: string) => {
      const trimmed = value.trim();
      setForcedQuery(trimmed || null);
      if (trimmed.length > 0 && (route.view === 'detail' || route.view === 'watchlist')) {
        navigate({view: 'browse', imdbID: null, autoPlay: false});
      }
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [route.view, navigate]
  );

  const handleQuickSearch = useCallback(
    (term: string) => {
      setSearchInput(term);
      setForcedQuery(term);
      if (route.view !== 'browse' && route.view !== 'movies' && route.view !== 'series') {
        navigate({view: 'browse', imdbID: null, autoPlay: false});
      }
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [route.view, navigate]
  );

  const handleOpenDetail = useCallback(
    (imdbID: string, autoPlay = false) => {
      if (route.view !== 'detail') {
        scrollPositionsRef.current[route.view] = window.scrollY;
      }
      navigate({view: 'detail', imdbID, autoPlay});
      window.scrollTo({top: 0, behavior: 'auto'});
    },
    [route.view, navigate]
  );

  const handleBackFromDetail = useCallback(() => {
    const targetView = lastListViewRef.current;
    navigate({view: targetView, imdbID: null, autoPlay: false});
    const restoreY = scrollPositionsRef.current[targetView] ?? 0;
    window.requestAnimationFrame(() => {
      window.scrollTo({top: restoreY, behavior: 'auto'});
    });
  }, [navigate]);

  const handleToggleWatchlist = useCallback(
    (entry: {imdbID: string; Title: string; Year: string; Type: MediaType; Poster: string}) => {
      const added = toggleWatchlist(entry);
      showToast(added ? `Saved “${entry.Title}” to Watchlist` : `Removed “${entry.Title}”`);
    },
    [toggleWatchlist, showToast]
  );

  const handleRemoveWatchlist = useCallback(
    (imdbID: string) => {
      removeFromWatchlist(imdbID);
      showToast('Removed from Watchlist');
    },
    [removeFromWatchlist, showToast]
  );

  const handleResetFilters = useCallback(() => {
    setSearchInput('');
    setForcedQuery(null);
    setFilterType(route.view === 'movies' ? 'movie' : route.view === 'series' ? 'series' : 'all');
    setFilterYear('');
    setPage(1);
  }, [route.view]);

  const handleMissingKey = useCallback(() => {
    setApiStatus('missing');
  }, []);

  const titleLookup = new Map<string, OmdbDetail>();
  for (const item of [...curatedMovies, ...curatedSeries, ...extraHeroTitles]) {
    if (!titleLookup.has(item.imdbID)) {
      titleLookup.set(item.imdbID, item);
    }
  }
  const orderedHeroMovies = HERO_IMDB_IDS.map((id) => titleLookup.get(id)).filter(
    (item): item is OmdbDetail => Boolean(item)
  );
  const heroMovies =
    orderedHeroMovies.length > 0 ? orderedHeroMovies : curatedMovies.slice(0, 4);
  const activeBrowseMode: 'browse' | 'movies' | 'series' =
    route.view === 'movies' || route.view === 'series' ? route.view : 'browse';

  return (
    <DevToolsGuard>
      <div className="min-h-screen flex flex-col bg-[#070709] text-[#F4F4F5]">
      <Navbar
        activeView={route.view}
        watchlistCount={watchlist.length}
        searchQuery={searchInput}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
        onNavigate={handleNavTab}
      />

      <main className="flex-1">
        {route.view === 'watchlist' ? (
          <WatchlistView
            items={watchlist}
            onBrowse={() => handleNavTab('browse')}
            onOpenDetail={handleOpenDetail}
            onToggleWatchlist={handleToggleWatchlist}
            onRemove={handleRemoveWatchlist}
          />
        ) : apiStatus === 'missing' ? (
          <ApiSetupNotice
            onRetry={() => setConfigRetryNonce((n) => n + 1)}
            checking={false}
          />
        ) : route.view === 'detail' && route.imdbID ? (
          <DetailView
            imdbID={route.imdbID}
            autoPlay={route.autoPlay}
            inWatchlist={isInWatchlist(route.imdbID)}
            initialProgress={getProgress(route.imdbID)}
            onBack={handleBackFromDetail}
            onToggleWatchlist={(movie) =>
              handleToggleWatchlist({
                imdbID: movie.imdbID,
                Title: movie.Title,
                Year: movie.Year,
                Type: movie.Type,
                Poster: movie.Poster,
              })
            }
            onRecordWatched={recordWatched}
            onMissingKey={handleMissingKey}
          />
        ) : (
          <BrowseView
            mode={activeBrowseMode}
            heroMovies={heroMovies}
            curatedMovies={curatedMovies}
            curatedSeries={curatedSeries}
            curatedLoading={apiStatus === 'checking' || curatedLoading}
            curatedError={curatedError}
            onRetryCurated={() => setCuratedNonce((n) => n + 1)}
            continueItems={continueItems}
            onRemoveContinue={removeContinueItem}
            onClearContinue={() => {
              clearContinueHistory();
              showToast('Continue Watching cleared');
            }}
            searchQuery={searchInput}
            activeQuery={activeQuery}
            filterType={filterType}
            filterYear={filterYear}
            page={page}
            searchResults={searchResults}
            totalResults={totalResults}
            searchLoading={searchLoading}
            searchError={searchError}
            onQuickSearch={handleQuickSearch}
            onFilterTypeChange={setFilterType}
            onFilterYearChange={setFilterYear}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
            onResetFilters={handleResetFilters}
            onRetrySearch={() => setSearchNonce((n) => n + 1)}
            isInWatchlist={isInWatchlist}
            onOpenDetail={handleOpenDetail}
            onToggleWatchlist={handleToggleWatchlist}
          />
        )}
      </main>

      <footer className="border-t border-white/[0.06] bg-[#070709]">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-8 text-xs text-[#71717A]">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm text-[#F4F4F5]">Cinephile</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavTab('browse')}
              className="hover:text-[#F4F4F5] transition-colors cursor-pointer"
            >
              Browse
            </button>
            <button
              type="button"
              onClick={() => handleNavTab('movies')}
              className="hover:text-[#F4F4F5] transition-colors cursor-pointer"
            >
              Movies
            </button>
            <button
              type="button"
              onClick={() => handleNavTab('series')}
              className="hover:text-[#F4F4F5] transition-colors cursor-pointer"
            >
              Series
            </button>
            <button
              type="button"
              onClick={() => handleNavTab('watchlist')}
              className="hover:text-[#F4F4F5] transition-colors cursor-pointer"
            >
              Watchlist
            </button>
          </div>
        </div>
      </footer>

      {/* Subtle toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-[#17171D] border border-white/[0.14] px-4 py-2.5 text-xs font-medium text-[#F4F4F5] shadow-2xl shadow-black/70 whitespace-nowrap"
        >
          {toast}
        </div>
      )}
      </div>
    </DevToolsGuard>
  );
}
