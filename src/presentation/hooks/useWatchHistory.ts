// Hook for managing watch history
import { useState, useEffect, useCallback } from 'react';
import { storageService, StorageKeys } from '@/infrastructure/storage';
import { WatchHistoryItem, movieToHistoryItem } from '@/domain/entities/UserData';
import { Movie } from '@/domain/entities';

const MAX_HISTORY = 100; // Limit history items

export function useWatchHistory() {
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load history from storage
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const stored = await storageService.get<WatchHistoryItem[]>(StorageKeys.HISTORY);
        setHistory(stored || []);
      } catch (e) {
        console.warn('Failed to load history:', e);
        setHistory([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadHistory();
  }, []);

  // Save history to storage
  const saveHistory = useCallback(async (newHistory: WatchHistoryItem[]) => {
    try {
      await storageService.set(StorageKeys.HISTORY, newHistory);
      setHistory(newHistory);
    } catch (e) {
      console.warn('Failed to save history:', e);
    }
  }, []);

  // Add or update movie in history
  const addToHistory = useCallback(async (
    movie: Movie | WatchHistoryItem,
    episodeInfo?: { slug?: string; name?: string; serverIndex?: number; progress?: number; duration?: number }
  ) => {
    // Remove existing entry for this movie (we'll add updated one at top)
    const filtered = history.filter(h => h.slug !== movie.slug);
    
    const historyItem = 'watchedAt' in movie 
      ? { ...movie, ...episodeInfo, watchedAt: Date.now() }
      : movieToHistoryItem(movie, episodeInfo);
    
    const newHistory = [historyItem, ...filtered].slice(0, MAX_HISTORY);
    await saveHistory(newHistory);
  }, [history, saveHistory]);

  // Update watch progress for existing history item
  const updateProgress = useCallback(async (
    slug: string,
    progress: number,
    duration?: number,
    episodeInfo?: { slug?: string; name?: string; serverIndex?: number }
  ) => {
    const existingIndex = history.findIndex(h => h.slug === slug);
    if (existingIndex === -1) return;

    const updated = [...history];
    updated[existingIndex] = {
      ...updated[existingIndex],
      progress,
      duration: duration ?? updated[existingIndex].duration,
      watchedAt: Date.now(),
      ...(episodeInfo && {
        episodeSlug: episodeInfo.slug,
        episodeName: episodeInfo.name,
        serverIndex: episodeInfo.serverIndex,
      }),
    };

    await saveHistory(updated);
  }, [history, saveHistory]);

  // Remove item from history
  const removeFromHistory = useCallback(async (slug: string) => {
    const newHistory = history.filter(h => h.slug !== slug);
    await saveHistory(newHistory);
  }, [history, saveHistory]);

  // Get specific history item
  const getHistoryItem = useCallback((slug: string) => {
    return history.find(h => h.slug === slug);
  }, [history]);

  // Check if movie is in history
  const isInHistory = useCallback((slug: string) => {
    return history.some(h => h.slug === slug);
  }, [history]);

  // Clear all history
  const clearHistory = useCallback(async () => {
    await saveHistory([]);
  }, [saveHistory]);

  // Get continue watching (movies with progress < 90%)
  const continueWatching = history.filter(h => {
    if (!h.progress || !h.duration) return false;
    const percentage = (h.progress / h.duration) * 100;
    return percentage > 5 && percentage < 90;
  });

  return {
    history,
    isLoading,
    addToHistory,
    updateProgress,
    removeFromHistory,
    getHistoryItem,
    isInHistory,
    clearHistory,
    continueWatching,
    count: history.length,
  };
}
