/**
 * Lean curated seed lists (12 titles total) to populate the initial Home screen
 * while conserving the OMDb free-tier limit (1,000 requests/day).
 * Results are cached both in localStorage (24h TTL) and on the server proxy (1h TTL).
 */
const DEFAULT_HERO_ID = (import.meta.env.VITE_HERO_IMDB_ID as string)?.trim();

export const FEATURED_MOVIE_IDS = [
  DEFAULT_HERO_ID, // (default Hero feature)
  'tt15398776', // Oppenheimer
  'tt1856101',  // Blade Runner 2049
  'tt6751668',  // Parasite
  'tt0816692',  // Interstellar
  'tt1375666',  // Inception
] as const;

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
