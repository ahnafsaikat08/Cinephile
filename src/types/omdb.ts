export type MediaType = 'movie' | 'series' | 'episode';
export type FilterType = 'all' | 'movie' | 'series';
export type AppView = 'browse' | 'movies' | 'series' | 'watchlist' | 'detail';

export interface OmdbRating {
  Source: string;
  Value: string;
}

export interface OmdbSearchItem {
  Title: string;
  Year: string;
  imdbID: string;
  Type: MediaType;
  Poster: string;
}

export interface OmdbSearchResponse {
  Search?: OmdbSearchItem[];
  totalResults?: string;
  Response: 'True' | 'False';
  Error?: string;
}

export interface OmdbDetail {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Poster: string;
  Ratings: OmdbRating[];
  Metascore: string;
  imdbRating: string;
  imdbVotes: string;
  imdbID: string;
  Type: MediaType;
  totalSeasons?: string;
  BoxOffice?: string;
  Production?: string;
  DVD?: string;
  Website?: string;
  Response: 'True' | 'False';
  Error?: string;
}

export interface OmdbEpisode {
  Title: string;
  Released: string;
  Episode: string;
  imdbRating: string;
  imdbID: string;
}

export interface OmdbSeasonResponse {
  Title: string;
  Season: string;
  totalSeasons: string;
  Episodes?: OmdbEpisode[];
  Response: 'True' | 'False';
  Error?: string;
}

export interface WatchlistItem {
  imdbID: string;
  Title: string;
  Year: string;
  Type: MediaType;
  Poster: string;
  addedAt: number;
}

export interface ContinueWatchingItem {
  imdbID: string;
  Title: string;
  Year: string;
  Type: MediaType;
  Poster: string;
  season?: number;
  episode?: number;
  episodeTitle?: string;
  watchedAt: number;
}

export interface OmdbAvailability {
  configured: boolean;
  mode: 'proxy' | 'client' | 'none';
}
