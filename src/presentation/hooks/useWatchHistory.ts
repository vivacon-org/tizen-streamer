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
  
  // Use ref to avoid dependency issues in callbacks
  const historyRef = useRef<WatchHistoryItem[]>([]);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingHistoryRef = useRef<WatchHistoryItem[] | null>(null);

  // Keep ref in sync with state
  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  // Load history from storage - only once on mount
  useEffect(() => {
    let mounted = true;
    
    const loadHistory = async () => {
      try {
        const stored = await storageService.get<WatchHistoryItem[]>(StorageKeys.HISTORY);
        if (mounted) {
          const data = stored || [];
          setHistory(data);
          historyRef.current = data;
        }
      } catch (e) {
        console.warn('Failed to load history:', e);
        if (mounted) {
          setHistory([]);
          historyRef.current = [];
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };
    loadHistory();

    return () => {
      mounted = false;
      // Save any pending changes on unmount
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        if (pendingHistoryRef.current) {
          storageService.set(StorageKeys.HISTORY, pendingHistoryRef.current);
        }
      }
    };
  }, []);

  // Debounced save to storage (stable - no dependencies)
  const saveHistory = useCallback((newHistory: WatchHistoryItem[], immediate = false) => {
    setHistory(newHistory);
    historyRef.current = newHistory;
    pendingHistoryRef.current = newHistory;
    
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    if (immediate) {
      storageService.set(StorageKeys.HISTORY, newHistory)
        .then(() => { pendingHistoryRef.current = null; })
        .catch(e => console.warn('Failed to save history:', e));
    } else {
      // Debounce saves by 2 seconds for progress updates
      saveTimeoutRef.current = setTimeout(() => {
        if (pendingHistoryRef.current) {
          storageService.set(StorageKeys.HISTORY, pendingHistoryRef.current)
            .then(() => { pendingHistoryRef.current = null; })
            .catch(e => console.warn('Failed to save history:', e));
        }
      }, 2000);
    }
  }, []);

  // Add or update movie in history (uses ref, not state)
  const addToHistory = useCallback((
    movie: Movie | WatchHistoryItem,
    episodeInfo?: { slug?: string; name?: string; serverIndex?: number; progress?: number; duration?: number }
  ) => {
    const current = historyRef.current;
    const filtered = current.filter(h => h.slug !== movie.slug);
    
    const historyItem = 'watchedAt' in movie 
      ? { ...movie, ...episodeInfo, watchedAt: Date.now() }
      : movieToHistoryItem(movie, episodeInfo);
    
    const newHistory = [historyItem, ...filtered].slice(0, MAX_HISTORY);
    saveHistory(newHistory, true);
  }, [saveHistory]);

  // Update watch progress for existing history item (debounced, uses ref)
  const updateProgress = useCallback((
    slug: string,
    progress: number,
    duration?: number,
    episodeInfo?: { slug?: string; name?: string; serverIndex?: number }
  ) => {
    const current = historyRef.current;
    const existingIndex = current.findIndex(h => h.slug === slug);
    if (existingIndex === -1) return;

    const updated = [...current];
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

    saveHistory(updated, false);
  }, [saveHistory]);

  // Remove item from history
  const removeFromHistory = useCallback((slug: string) => {
    const current = historyRef.current;
    const newHistory = current.filter(h => h.slug !== slug);
    saveHistory(newHistory, true);
  }, [saveHistory]);

  // Get specific history item (uses ref for stable reference)
  const getHistoryItem = useCallback((slug: string): WatchHistoryItem | undefined => {
    return historyRef.current.find(h => h.slug === slug);
  }, []);

  // Check if movie is in history
  const isInHistory = useCallback((slug: string): boolean => {
    return historyRef.current.some(h => h.slug === slug);
  }, []);

  // Clear all history
  const clearHistory = useCallback(() => {
    saveHistory([], true);
  }, [saveHistory]);

  // Get continue watching (movies with progress between thresholds)
  const continueWatching = history.filter(h => {
    if (!h.progress || !h.duration) return false;
    const percentage = (h.progress / h.duration) * 100;
    return percentage > config.history.continueThresholdPercent && 
           percentage < config.history.completedThresholdPercent;
  });

  // Get watch progress percentage for a movie (uses ref)
  const getProgressPercent = useCallback((slug: string): number => {
    const item = historyRef.current.find(h => h.slug === slug);
    if (!item?.progress || !item?.duration) return 0;
    return Math.min(100, (item.progress / item.duration) * 100);
  }, []);

  // Check if should show "continue" button (uses ref)
  const shouldContinue = useCallback((slug: string): boolean => {
    const item = historyRef.current.find(h => h.slug === slug);
    if (!item?.progress || !item?.duration) return false;
    const percent = (item.progress / item.duration) * 100;
    return percent > config.history.continueThresholdPercent && 
           percent < config.history.completedThresholdPercent;
  }, []);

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
