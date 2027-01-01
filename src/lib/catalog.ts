/**
 * Lean curated seed lists (12 titles total) to populate the initial Home screen
 * while conserving the OMDb free-tier limit (1,000 requests/day).
 * Results are cached both in localStorage (24h TTL) and on the server proxy (1h TTL).
 */
const IMDB_ID_PATTERN = /^tt\d+$/;

function parseHeroImdbIds(multiRaw?: string): string[] {
  const unique = new Set<string>();

  if (typeof multiRaw === 'string' && multiRaw.trim().length > 0) {
    for (const part of multiRaw.split(',')) {
      const id = part.trim();
      if (IMDB_ID_PATTERN.test(id)) {
        unique.add(id);
      }
    }
  }

  return Array.from(unique);
}

const DEFAULT_MOVIE_IDS = [
  'tt15239678', // Dune: Part Two
  'tt15398776', // Oppenheimer
  'tt1856101',  // Blade Runner 2049
  'tt6751668',  // Parasite
  'tt0816692',  // Interstellar
  'tt1375666',  // Inception
] as const;

const CONFIGURED_HERO_IDS = parseHeroImdbIds(
  import.meta.env.VITE_HERO_IMDB_IDS as string | undefined
);

/**
 * Ordered list of IMDb IDs shown in the Hero Carousel.
 * Uses VITE_HERO_IMDB_IDS (comma-separated), falling back to the top 4 curated featured movies.
 */
export const HERO_IMDB_IDS: readonly string[] =
  CONFIGURED_HERO_IDS.length > 0
    ? CONFIGURED_HERO_IDS
    : DEFAULT_MOVIE_IDS.slice(0, 4);

export const FEATURED_MOVIE_IDS: readonly string[] = Array.from(
  new Set([
    ...(CONFIGURED_HERO_IDS.length > 0 ? CONFIGURED_HERO_IDS.slice(0, 1) : []),
    ...DEFAULT_MOVIE_IDS,
  ])
).slice(0, 6);

export const FEATURED_SERIES_IDS = [
  'tt0903747',  // Breaking Bad
  'tt11280740', // Severance
  'tt3581920',  // The Last of Us
  'tt2356777',  // True Detective
  'tt7366338',  // Chernobyl
  'tt7660850',  // Succession
] as const;

export const YEAR_PRESETS = ['2025', '2024', '2023', '2022', '2020', '2019', '2014', '2010'] as const;

export const QUICK_SEARCH_SUGGESTIONS = [
  'Dune',
  'Blade Runner',
  'Batman',
  'Succession',
  'Alien',
  'Studio Ghibli',
] as const;
