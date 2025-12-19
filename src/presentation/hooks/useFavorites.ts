// Hook for managing favorites
import { useState, useEffect, useCallback } from 'react';
import { storageService, StorageKeys } from '@/infrastructure/storage';
import { FavoriteMovie, movieToFavorite } from '@/domain/entities/UserData';
import { Movie } from '@/domain/entities';

const MAX_FAVORITES = 500; // Limit to prevent storage issues

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteMovie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load favorites from storage
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const stored = await storageService.get<FavoriteMovie[]>(StorageKeys.FAVORITES);
        setFavorites(stored || []);
      } catch (e) {
        console.warn('Failed to load favorites:', e);
        setFavorites([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadFavorites();
  }, []);

  // Save favorites to storage
  const saveFavorites = useCallback(async (newFavorites: FavoriteMovie[]) => {
    try {
      await storageService.set(StorageKeys.FAVORITES, newFavorites);
      setFavorites(newFavorites);
    } catch (e) {
      console.warn('Failed to save favorites:', e);
    }
  }, []);

  // Check if a movie is in favorites
  const isFavorite = useCallback((slugOrId: string) => {
    return favorites.some(f => f.slug === slugOrId || f._id === slugOrId);
  }, [favorites]);

  // Add movie to favorites
  const addFavorite = useCallback(async (movie: Movie | FavoriteMovie) => {
    if (isFavorite(movie.slug)) return;
    
    const favorite = 'addedAt' in movie ? movie : movieToFavorite(movie);
    const newFavorites = [favorite, ...favorites].slice(0, MAX_FAVORITES);
    await saveFavorites(newFavorites);
  }, [favorites, isFavorite, saveFavorites]);

  // Remove movie from favorites
  const removeFavorite = useCallback(async (slugOrId: string) => {
    const newFavorites = favorites.filter(f => f.slug !== slugOrId && f._id !== slugOrId);
    await saveFavorites(newFavorites);
  }, [favorites, saveFavorites]);

  // Toggle favorite status
  const toggleFavorite = useCallback(async (movie: Movie | FavoriteMovie) => {
    if (isFavorite(movie.slug)) {
      await removeFavorite(movie.slug);
      return false;
    } else {
      await addFavorite(movie);
      return true;
    }
  }, [isFavorite, addFavorite, removeFavorite]);

  // Clear all favorites
  const clearFavorites = useCallback(async () => {
    await saveFavorites([]);
  }, [saveFavorites]);

  return {
    favorites,
    isLoading,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    clearFavorites,
    count: favorites.length,
  };
}
