// Hook for managing watch history - optimized for TV
import { useState, useEffect, useCallback, useRef } from 'react';
import { storageService, StorageKeys } from '@/infrastructure/storage';
import { WatchHistoryItem, movieToHistoryItem } from '@/domain/entities/UserData';
import { Movie } from '@/domain/entities';
import { config } from '@/config';

const MAX_HISTORY = config.history.maxItems;

export function useWatchHistory() {
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // Debounce saves to reduce storage writes
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingHistoryRef = useRef<WatchHistoryItem[] | null>(null);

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

    return () => {
      // Save any pending changes on unmount
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        if (pendingHistoryRef.current) {
          storageService.set(StorageKeys.HISTORY, pendingHistoryRef.current);
        }
      }
    };
  }, []);

  // Debounced save to storage (reduces writes for progress updates)
  const saveHistory = useCallback(async (newHistory: WatchHistoryItem[], immediate = false) => {
    setHistory(newHistory);
    pendingHistoryRef.current = newHistory;
    
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    if (immediate) {
      try {
        await storageService.set(StorageKeys.HISTORY, newHistory);
        pendingHistoryRef.current = null;
      } catch (e) {
        console.warn('Failed to save history:', e);
      }
    } else {
      // Debounce saves by 2 seconds for progress updates
      saveTimeoutRef.current = setTimeout(async () => {
        try {
          if (pendingHistoryRef.current) {
            await storageService.set(StorageKeys.HISTORY, pendingHistoryRef.current);
            pendingHistoryRef.current = null;
          }
        } catch (e) {
          console.warn('Failed to save history:', e);
        }
      }, 2000);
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
    await saveHistory(newHistory, true); // Immediate save for new entries
  }, [history, saveHistory]);

  // Update watch progress for existing history item (debounced)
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

    await saveHistory(updated, false); // Debounced save for progress
  }, [history, saveHistory]);

  // Remove item from history
  const removeFromHistory = useCallback(async (slug: string) => {
    const newHistory = history.filter(h => h.slug !== slug);
    await saveHistory(newHistory, true);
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
    await saveHistory([], true);
  }, [saveHistory]);

  // Get continue watching (movies with progress between thresholds)
  const continueWatching = history.filter(h => {
    if (!h.progress || !h.duration) return false;
    const percentage = (h.progress / h.duration) * 100;
    return percentage > config.history.continueThresholdPercent && 
           percentage < config.history.completedThresholdPercent;
  });

  // Get watch progress percentage for a movie
  const getProgressPercent = useCallback((slug: string): number => {
    const item = history.find(h => h.slug === slug);
    if (!item?.progress || !item?.duration) return 0;
    return Math.min(100, (item.progress / item.duration) * 100);
  }, [history]);

  // Check if should show "continue" button
  const shouldContinue = useCallback((slug: string): boolean => {
    const percent = getProgressPercent(slug);
    return percent > config.history.continueThresholdPercent && 
           percent < config.history.completedThresholdPercent;
  }, [getProgressPercent]);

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
    getProgressPercent,
    shouldContinue,
    count: history.length,
  };
}
