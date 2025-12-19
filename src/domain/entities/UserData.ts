// Types for favorites and watch history
import { Movie } from '@/domain/entities';

export interface FavoriteMovie {
  _id: string;
  slug: string;
  name: string;
  origin_name?: string;
  poster_url?: string;
  thumb_url?: string;
  year?: number;
  quality?: string;
  episode_current?: string;
  addedAt: number; // timestamp
}

export interface WatchHistoryItem {
  _id: string;
  slug: string;
  name: string;
  origin_name?: string;
  poster_url?: string;
  thumb_url?: string;
  year?: number;
  quality?: string;
  episode_current?: string;
  // Watch progress
  episodeSlug?: string;
  episodeName?: string;
  serverIndex?: number;
  watchedAt: number; // timestamp
  progress?: number; // seconds watched
  duration?: number; // total duration
}

// Convert Movie to FavoriteMovie
export function movieToFavorite(movie: Movie | { slug: string; name: string; origin_name?: string; poster_url?: string; thumb_url?: string; year?: number; quality?: string; episode_current?: string; _id?: string }): FavoriteMovie {
  return {
    _id: movie._id || movie.slug,
    slug: movie.slug,
    name: movie.name,
    origin_name: movie.origin_name,
    poster_url: movie.poster_url,
    thumb_url: movie.thumb_url,
    year: movie.year,
    quality: movie.quality,
    episode_current: movie.episode_current,
    addedAt: Date.now(),
  };
}

// Convert Movie to WatchHistoryItem
export function movieToHistoryItem(
  movie: Movie | { slug: string; name: string; origin_name?: string; poster_url?: string; thumb_url?: string; year?: number; quality?: string; episode_current?: string; _id?: string },
  episodeInfo?: { slug?: string; name?: string; serverIndex?: number; progress?: number; duration?: number }
): WatchHistoryItem {
  return {
    _id: movie._id || movie.slug,
    slug: movie.slug,
    name: movie.name,
    origin_name: movie.origin_name,
    poster_url: movie.poster_url,
    thumb_url: movie.thumb_url,
    year: movie.year,
    quality: movie.quality,
    episode_current: movie.episode_current,
    episodeSlug: episodeInfo?.slug,
    episodeName: episodeInfo?.name,
    serverIndex: episodeInfo?.serverIndex,
    watchedAt: Date.now(),
    progress: episodeInfo?.progress,
    duration: episodeInfo?.duration,
  };
}
