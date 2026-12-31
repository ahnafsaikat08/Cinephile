import type {MediaType} from '../types/omdb';

/**
 * Generated cinema artwork assets stored in src/assets/images/.
 * Used for atmospheric hero/empty states and missing-poster fallbacks.
 */
export const CINEMA_ASSETS = {
  heroBackdrop: '/src/assets/images/hero_cinephile_backdrop_1798553780987.jpg',
  posterFallback: '/src/assets/images/poster_fallback_cinema_1798553782916.jpg',
  spotlightScifi: '/src/assets/images/spotlight_scifi_still_1798553782253.jpg',
  spotlightNoir: '/src/assets/images/spotlight_noir_street_1798553782851.jpg',
} as const;

export function isValidValue(value?: string | null): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.toUpperCase() !== 'N/A';
}

export function isValidImdbId(imdbID?: string | null): imdbID is string {
  return Boolean(imdbID && /^tt\d{5,12}$/.test(imdbID.trim()));
}

function isSafeHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export interface PosterCandidateUrls {
  primary: string | null;
  fallback: string | null;
}

/**
 * Upgrades OMDb's default SX300 poster URLs to SX1000 when possible,
 * preserving the original URL as a fallback if the higher-resolution
 * asset is unavailable.
 */
export function getPosterCandidates(rawPoster?: string | null): PosterCandidateUrls {
  if (!isValidValue(rawPoster)) {
    return {primary: null, fallback: null};
  }

  const trimmed = rawPoster.trim();
  if (!isSafeHttpsUrl(trimmed)) {
    return {primary: null, fallback: null};
  }

  const upgraded = trimmed.replace(/_V1_SX\d+/i, '_V1_SX1000');
  if (upgraded !== trimmed) {
    return {primary: upgraded, fallback: trimmed};
  }

  return {primary: trimmed, fallback: null};
}

/**
 * Builds the validated player.imdb.su embed URL for movies or TV episodes.
 */
export function buildEmbedUrl(
  imdbID: string,
  type: MediaType,
  season = 1,
  episode = 1
): string | null {
  if (!isValidImdbId(imdbID)) return null;

  const cleanId = imdbID.trim();
  if (type === 'series' || type === 'episode') {
    const safeSeason = Math.max(1, Math.floor(Number(season) || 1));
    const safeEpisode = Math.max(1, Math.floor(Number(episode) || 1));
    return `https://player.imdb.su/embed/tv/${cleanId}/${safeSeason}/${safeEpisode}`;
  }

  return `https://player.imdb.su/embed/movie/${cleanId}`;
}

export function splitCsvList(value?: string | null): string[] {
  if (!isValidValue(value)) return [];
  return value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function formatTypeLabel(type: MediaType): string {
  if (type === 'series') return 'Series';
  if (type === 'episode') return 'Episode';
  return 'Movie';
}

export function getShortRatingLabel(source: string): string {
  const lower = source.toLowerCase();
  if (lower.includes('internet movie database') || lower === 'imdb') return 'IMDb';
  if (lower.includes('rotten tomatoes')) return 'Rotten Tomatoes';
  if (lower.includes('metacritic')) return 'Metacritic';
  return source;
}

export function formatYearInput(value: string): string {
  return value.replace(/[^\d]/g, '').slice(0, 4);
}
