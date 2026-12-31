import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const OMDB_BASE_URL = 'https://www.omdbapi.com/';
const MAX_CACHE_ENTRIES = 500;
const SEARCH_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const DETAIL_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const ERROR_CACHE_TTL_MS = 60 * 1000; // 1 minute
const KEY_COOLDOWN_MS = 6 * 60 * 60 * 1000; // 6 hours

interface CacheEntry {
  expiresAt: number;
  status: number;
  payload: unknown;
}

const omdbCache = new Map<string, CacheEntry>();
const keyCooldowns = new Map<string, number>();

/**
 * Parses and deduplicates server-side OMDb keys from OMDB_API_KEYS (comma-separated)
 * and the single OMDB_API_KEY variable for full backward compatibility.
 */
function getConfiguredApiKeys(): string[] {
  const keys = new Set<string>();

  const multi = process.env.OMDB_API_KEYS;
  if (typeof multi === 'string' && multi.trim().length > 0) {
    for (const part of multi.split(',')) {
      const trimmed = part.trim();
      if (trimmed.length > 0) {
        keys.add(trimmed);
      }
    }
  }

  const single = process.env.OMDB_API_KEY;
  if (typeof single === 'string' && single.trim().length > 0) {
    keys.add(single.trim());
  }

  return Array.from(keys);
}

function getAvailableApiKeys(allKeys: string[]): string[] {
  const now = Date.now();
  for (const [key, expiresAt] of keyCooldowns) {
    if (expiresAt <= now) {
      keyCooldowns.delete(key);
    }
  }
  return allKeys.filter((key) => {
    const cooldownUntil = keyCooldowns.get(key);
    return !cooldownUntil || cooldownUntil <= now;
  });
}

function isKeyExhaustedError(
  status: number,
  payload: {Response?: string; Error?: string} | null
): boolean {
  if (status === 401 || status === 429) {
    return true;
  }
  if (payload?.Response === 'False' && typeof payload.Error === 'string') {
    const message = payload.Error.toLowerCase();
    return (
      message.includes('request limit reached') ||
      message.includes('invalid api key')
    );
  }
  return false;
}

function pruneCache() {
  const now = Date.now();
  for (const [key, entry] of omdbCache) {
    if (entry.expiresAt <= now) {
      omdbCache.delete(key);
    }
  }
  while (omdbCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = omdbCache.keys().next().value;
    if (!oldestKey) break;
    omdbCache.delete(oldestKey);
  }
}

function getQueryString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function buildOmdbParams(query: Request['query']): {params: URLSearchParams; cacheKey: string; isDetail: boolean} | {error: string} {
  const params = new URLSearchParams();

  const searchTerm = getQueryString(query.s);
  const imdbId = getQueryString(query.i);
  const titleQuery = getQueryString(query.t);
  const typeParam = getQueryString(query.type);
  const yearParam = getQueryString(query.y);
  const pageParam = getQueryString(query.page);
  const plotParam = getQueryString(query.plot);
  const seasonParam = getQueryString(query.Season);
  const episodeParam = getQueryString(query.Episode);

  if (!searchTerm && !imdbId && !titleQuery) {
    return {error: 'Provide a search query (s), IMDb ID (i), or title (t).'};
  }

  if (imdbId) {
    if (!/^tt\d{5,12}$/.test(imdbId)) {
      return {error: 'Invalid IMDb ID format.'};
    }
    params.set('i', imdbId);
  }

  if (searchTerm) {
    if (searchTerm.length > 100) {
      return {error: 'Search query must be 100 characters or fewer.'};
    }
    params.set('s', searchTerm);
  }

  if (titleQuery) {
    if (titleQuery.length > 120) {
      return {error: 'Title query must be 120 characters or fewer.'};
    }
    params.set('t', titleQuery);
  }

  if (typeParam) {
    const normalizedType = typeParam.toLowerCase();
    if (normalizedType !== 'movie' && normalizedType !== 'series' && normalizedType !== 'episode') {
      return {error: 'Type must be movie, series, or episode.'};
    }
    params.set('type', normalizedType);
  }

  if (yearParam) {
    if (!/^(18|19|20)\d{2}$/.test(yearParam)) {
      return {error: 'Year must be a valid 4-digit year.'};
    }
    params.set('y', yearParam);
  }

  if (pageParam) {
    const pageNum = Number(pageParam);
    if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > 100) {
      return {error: 'Page must be an integer between 1 and 100.'};
    }
    params.set('page', String(pageNum));
  }

  if (plotParam) {
    if (plotParam !== 'short' && plotParam !== 'full') {
      return {error: 'Plot must be short or full.'};
    }
    params.set('plot', plotParam);
  }

  if (seasonParam) {
    const seasonNum = Number(seasonParam);
    if (!Number.isInteger(seasonNum) || seasonNum < 1 || seasonNum > 100) {
      return {error: 'Season must be an integer between 1 and 100.'};
    }
    params.set('Season', String(seasonNum));
  }

  if (episodeParam) {
    const episodeNum = Number(episodeParam);
    if (!Number.isInteger(episodeNum) || episodeNum < 1 || episodeNum > 500) {
      return {error: 'Episode must be an integer between 1 and 500.'};
    }
    params.set('Episode', String(episodeNum));
  }

  const cacheKey = params.toString();

  return {
    params,
    cacheKey,
    isDetail: Boolean(imdbId || titleQuery || seasonParam),
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/config', (_req: Request, res: Response) => {
    const allKeys = getConfiguredApiKeys();
    const availableKeys = getAvailableApiKeys(allKeys);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      serverOmdbConfigured: allKeys.length > 0,
      keyCount: allKeys.length,
      availableKeyCount: availableKeys.length,
      cacheEntries: omdbCache.size,
    });
  });

  app.get('/api/omdb', async (req: Request, res: Response) => {
    const allKeys = getConfiguredApiKeys();
    if (allKeys.length === 0) {
      res.status(503).json({
        Response: 'False',
        Error: 'OMDB_API_KEY_NOT_CONFIGURED',
      });
      return;
    }

    const built = buildOmdbParams(req.query);
    if ('error' in built) {
      res.status(400).json({
        Response: 'False',
        Error: built.error,
      });
      return;
    }

    const cached = omdbCache.get(built.cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.setHeader('X-Cache', 'HIT');
      res.status(cached.status).json(cached.payload);
      return;
    }

    const availableKeys = getAvailableApiKeys(allKeys);
    if (availableKeys.length === 0) {
      res.status(429).json({
        Response: 'False',
        Error:
          'All configured OMDb API keys have reached their daily limit or are temporarily unavailable. Please try again later.',
      });
      return;
    }

    let exhaustedCount = 0;

    for (const apiKey of availableKeys) {
      const requestParams = new URLSearchParams(built.params);
      requestParams.set('apikey', apiKey);
      const url = new URL(OMDB_BASE_URL);
      url.search = requestParams.toString();

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);

      try {
        const upstream = await fetch(url.toString(), {
          signal: controller.signal,
          headers: {Accept: 'application/json'},
        });

        let payload: {Response?: string; Error?: string} | null = null;
        try {
          payload = (await upstream.json()) as {Response?: string; Error?: string};
        } catch {
          payload = null;
        }

        if (isKeyExhaustedError(upstream.status, payload)) {
          keyCooldowns.set(apiKey, Date.now() + KEY_COOLDOWN_MS);
          exhaustedCount += 1;
          continue;
        }

        if (!upstream.ok) {
          res.setHeader('X-Cache', 'MISS');
          res.status(upstream.status).json({
            Response: 'False',
            Error: payload?.Error || `OMDb request failed with status ${upstream.status}.`,
          });
          return;
        }

        const safePayload = payload ?? {Response: 'False', Error: 'Invalid response from OMDb.'};

        pruneCache();
        const ttl =
          safePayload.Response === 'False'
            ? ERROR_CACHE_TTL_MS
            : built.isDetail
              ? DETAIL_CACHE_TTL_MS
              : SEARCH_CACHE_TTL_MS;

        omdbCache.set(built.cacheKey, {
          expiresAt: Date.now() + ttl,
          status: 200,
          payload: safePayload,
        });

        res.setHeader('X-Cache', 'MISS');
        res.status(200).json(safePayload);
        return;
      } catch (error) {
        const isAbort = error instanceof Error && error.name === 'AbortError';
        res.status(502).json({
          Response: 'False',
          Error: isAbort ? 'OMDb request timed out. Please try again.' : 'Unable to reach OMDb API.',
        });
        return;
      } finally {
        clearTimeout(timeout);
      }
    }

    if (exhaustedCount > 0) {
      res.status(429).json({
        Response: 'False',
        Error:
          'All configured OMDb API keys have reached their daily limit or are temporarily unavailable. Please try again later.',
      });
      return;
    }

    res.status(502).json({
      Response: 'False',
      Error: 'Unable to complete OMDb request.',
    });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // When bundled to dist/server.js, __dirname is dist/
    const distDir = fs.existsSync(path.join(__dirname, 'index.html'))
      ? __dirname
      : path.resolve(__dirname, 'dist');

    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cinephile server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
