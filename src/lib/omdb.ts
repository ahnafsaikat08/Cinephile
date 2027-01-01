import type {
  FilterType,
  OmdbAvailability,
  OmdbDetail,
  OmdbSearchResponse,
  OmdbSeasonResponse,
} from '../types/omdb';

/**
 * Optional client-side OMDb API key fallback.
 * Recommended setup: add OMDB_API_KEYS in server environment / .env so requests go through /api/omdb.
 * Fallback setup: add VITE_OMDB_API_KEY in .env (or configure your key here for local-only testing).
 */
const CLIENT_OMDB_API_KEY = String(import.meta.env.VITE_OMDB_API_KEY ?? '').trim();

const OMDB_DIRECT_URL = 'https://www.omdbapi.com/';
const CACHE_PREFIX = 'cinephile:omdb_cache:v1:';
const SEARCH_TTL_MS = 15 * 60 * 1000; // 15 minutes
const DETAIL_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_LOCAL_CACHE_KEYS = 80;

export class OmdbNotConfiguredError extends Error {
  constructor() {
    super('OMDb API key is not configured.');
    this.name = 'OmdbNotConfiguredError';
  }
}

interface StoredCacheEntry<T> {
  expiresAt: number;
  data: T;
}

let cachedAvailability: OmdbAvailability | null = null;

function readLocalCache<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredCacheEntry<T>;
    if (!parsed || typeof parsed.expiresAt !== 'number' || parsed.expiresAt <= Date.now()) {
      window.localStorage.removeItem(CACHE_PREFIX + key);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeLocalCache<T>(key: string, data: T, ttlMs: number): void {
  try {
    const keys: {k: string; exp: number}[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) {
        try {
          const item = JSON.parse(window.localStorage.getItem(k) || '') as StoredCacheEntry<unknown>;
          if (!item || item.expiresAt <= Date.now()) {
            window.localStorage.removeItem(k);
          } else {
            keys.push({k, exp: item.expiresAt});
          }
        } catch {
          window.localStorage.removeItem(k);
        }
      }
    }

    if (keys.length >= MAX_LOCAL_CACHE_KEYS) {
      keys.sort((a, b) => a.exp - b.exp);
      const removeCount = keys.length - MAX_LOCAL_CACHE_KEYS + 1;
      for (let i = 0; i < removeCount; i += 1) {
        window.localStorage.removeItem(keys[i].k);
      }
    }

    const entry: StoredCacheEntry<T> = {
      expiresAt: Date.now() + ttlMs,
      data,
    };
    window.localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // Ignore quota errors on private browsing or full storage
  }
}

export async function checkOmdbAvailability(force = false): Promise<OmdbAvailability> {
  if (cachedAvailability && !force) {
    return cachedAvailability;
  }

  try {
    const res = await fetch('/api/config', {headers: {Accept: 'application/json'}});
    if (res.ok) {
      const json = (await res.json()) as {serverOmdbConfigured?: boolean};
      if (json.serverOmdbConfigured) {
        cachedAvailability = {configured: true, mode: 'proxy'};
        return cachedAvailability;
      }
    }
  } catch {
    // Fall through to client fallback check
  }

  if (CLIENT_OMDB_API_KEY.length > 0) {
    cachedAvailability = {configured: true, mode: 'client'};
    return cachedAvailability;
  }

  cachedAvailability = {configured: false, mode: 'none'};
  return cachedAvailability;
}

async function fetchOmdb<T extends {Response: 'True' | 'False'; Error?: string}>(
  params: Record<string, string>,
  options: {ttlMs: number; signal?: AbortSignal}
): Promise<T> {
  const sortedEntries = Object.entries(params)
    .filter(([, value]) => value.trim().length > 0)
    .sort(([a], [b]) => a.localeCompare(b));
  const cacheKey = new URLSearchParams(sortedEntries).toString();

  const localHit = readLocalCache<T>(cacheKey);
  if (localHit) {
    return localHit;
  }

  const availability = await checkOmdbAvailability();
  if (!availability.configured) {
    throw new OmdbNotConfiguredError();
  }

  let data: T | null = null;

  if (availability.mode === 'proxy') {
    const proxyUrl = `/api/omdb?${cacheKey}`;
    const response = await fetch(proxyUrl, {
      signal: options.signal,
      headers: {Accept: 'application/json'},
    });

    if (response.status === 503 && CLIENT_OMDB_API_KEY.length > 0) {
      cachedAvailability = {configured: true, mode: 'client'};
    } else if (response.status === 503) {
      cachedAvailability = {configured: false, mode: 'none'};
      throw new OmdbNotConfiguredError();
    } else {
      const payload = (await response.json()) as T;
      if (!response.ok && payload?.Response !== 'False') {
        throw new Error(payload?.Error || `Request failed (${response.status})`);
      }
      data = payload;
    }
  }

  if (!data) {
    if (!CLIENT_OMDB_API_KEY) {
      throw new OmdbNotConfiguredError();
    }
    const directUrl = new URL(OMDB_DIRECT_URL);
    for (const [key, value] of sortedEntries) {
      directUrl.searchParams.set(key, value);
    }
    directUrl.searchParams.set('apikey', CLIENT_OMDB_API_KEY);
    const response = await fetch(directUrl.toString(), {
      signal: options.signal,
      headers: {Accept: 'application/json'},
    });
    if (!response.ok) {
      throw new Error(`OMDb request failed (${response.status})`);
    }
    data = (await response.json()) as T;
  }

  if (data.Response === 'True') {
    writeLocalCache(cacheKey, data, options.ttlMs);
  }

  return data;
}

export interface SearchQueryOptions {
  query: string;
  type?: FilterType;
  year?: string;
  page?: number;
  signal?: AbortSignal;
}

export async function searchTitles({
  query,
  type = 'all',
  year = '',
  page = 1,
  signal,
}: SearchQueryOptions): Promise<OmdbSearchResponse> {
  const params: Record<string, string> = {
    s: query.trim(),
    page: String(page),
  };

  if (type !== 'all') {
    params.type = type;
  }

  if (/^(18|19|20)\d{2}$/.test(year.trim())) {
    params.y = year.trim();
  }

  return fetchOmdb<OmdbSearchResponse>(params, {ttlMs: SEARCH_TTL_MS, signal});
}

export async function getTitleDetails(imdbID: string, signal?: AbortSignal): Promise<OmdbDetail> {
  return fetchOmdb<OmdbDetail>(
    {i: imdbID.trim(), plot: 'full'},
    {ttlMs: DETAIL_TTL_MS, signal}
  );
}

export async function getSeasonEpisodes(
  imdbID: string,
  season: number,
  signal?: AbortSignal
): Promise<OmdbSeasonResponse> {
  return fetchOmdb<OmdbSeasonResponse>(
    {i: imdbID.trim(), Season: String(Math.max(1, Math.floor(season)))},
    {ttlMs: DETAIL_TTL_MS, signal}
  );
}

export async function loadCuratedTitles(
  ids: readonly string[],
  signal?: AbortSignal
): Promise<OmdbDetail[]> {
  const results = await Promise.allSettled(ids.map((id) => getTitleDetails(id, signal)));
  const items: OmdbDetail[] = [];

  for (const result of results) {
    if (result.status === 'fulfilled' && result.value.Response === 'True') {
      items.push(result.value);
    } else if (result.status === 'rejected' && result.reason instanceof OmdbNotConfiguredError) {
      throw result.reason;
    }
  }

  return items;
}
