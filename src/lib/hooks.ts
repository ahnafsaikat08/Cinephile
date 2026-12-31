import {useCallback, useEffect, useState} from 'react';
import type {ContinueWatchingItem, WatchlistItem} from '../types/omdb';

const WATCHLIST_KEY = 'cinephile:watchlist:v1';
const CONTINUE_KEY = 'cinephile:continue:v1';
const MAX_CONTINUE_ITEMS = 12;

function safeReadArray<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function safeWriteArray<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function useWatchlist() {
  const [items, setItems] = useState<WatchlistItem[]>(() =>
    safeReadArray<WatchlistItem>(WATCHLIST_KEY).filter((item) => item && typeof item.imdbID === 'string')
  );

  useEffect(() => {
    safeWriteArray(WATCHLIST_KEY, items);
  }, [items]);

  const isInWatchlist = useCallback(
    (imdbID: string) => items.some((item) => item.imdbID === imdbID),
    [items]
  );

  const toggleWatchlist = useCallback((entry: Omit<WatchlistItem, 'addedAt'>): boolean => {
    let added = false;
    setItems((prev) => {
      const exists = prev.some((item) => item.imdbID === entry.imdbID);
      if (exists) {
        added = false;
        return prev.filter((item) => item.imdbID !== entry.imdbID);
      }
      added = true;
      return [{...entry, addedAt: Date.now()}, ...prev];
    });
    return added;
  }, []);

  const removeFromWatchlist = useCallback((imdbID: string) => {
    setItems((prev) => prev.filter((item) => item.imdbID !== imdbID));
  }, []);

  return {watchlist: items, isInWatchlist, toggleWatchlist, removeFromWatchlist};
}

export function useContinueWatching() {
  const [items, setItems] = useState<ContinueWatchingItem[]>(() =>
    safeReadArray<ContinueWatchingItem>(CONTINUE_KEY)
      .filter((item) => item && typeof item.imdbID === 'string')
      .sort((a, b) => (b.watchedAt || 0) - (a.watchedAt || 0))
  );

  useEffect(() => {
    safeWriteArray(CONTINUE_KEY, items);
  }, [items]);

  const recordWatched = useCallback((entry: Omit<ContinueWatchingItem, 'watchedAt'>) => {
    setItems((prev) => {
      const next: ContinueWatchingItem = {
        ...entry,
        watchedAt: Date.now(),
      };
      const filtered = prev.filter((item) => item.imdbID !== entry.imdbID);
      return [next, ...filtered].slice(0, MAX_CONTINUE_ITEMS);
    });
  }, []);

  const removeContinueItem = useCallback((imdbID: string) => {
    setItems((prev) => prev.filter((item) => item.imdbID !== imdbID));
  }, []);

  const clearContinueHistory = useCallback(() => {
    setItems([]);
  }, []);

  const getProgress = useCallback(
    (imdbID: string) => items.find((item) => item.imdbID === imdbID) ?? null,
    [items]
  );

  return {
    continueItems: items,
    recordWatched,
    removeContinueItem,
    clearContinueHistory,
    getProgress,
  };
}

export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
