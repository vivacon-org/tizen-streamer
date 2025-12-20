// App configuration - can be overridden via environment variables
export const config = {
  // Cache settings (in milliseconds)
  cache: {
    staleTime: parseInt(import.meta.env.VITE_CACHE_STALE_TIME || '60000'), // 1 min default
    gcTime: parseInt(import.meta.env.VITE_CACHE_GC_TIME || '300000'), // 5 min default
  },
  
  // UI settings (in milliseconds)
  ui: {
    autoPlayTrailerDelay: parseInt(import.meta.env.VITE_AUTOPLAY_DELAY || '3000'), // 3 sec - detail page
    carouselAutoRotateDelay: parseInt(import.meta.env.VITE_CAROUSEL_DELAY || '3000'), // 3 sec - card hover
    moviesPerRow: parseInt(import.meta.env.VITE_MOVIES_PER_ROW || '6'),
    // TV remote debounce
    remoteDebounceMs: 150,
    // Hover card delay
    hoverCardDelay: 300,
  },
  
  // API settings
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || 'https://phimapi.com',
    imageBaseUrl: import.meta.env.VITE_IMAGE_BASE_URL || 'https://phimimg.com',
  },
  
  // Watch history settings
  history: {
    maxItems: 30, // Keep last 30 movies
    saveIntervalSeconds: 10, // Save progress every 10 seconds
    continueThresholdPercent: 5, // Start showing "continue" after 5%
    completedThresholdPercent: 90, // Mark as completed after 90%
  },

  // Home page category configuration
  homeCategories: {
    // Default categories if no user config
    default: [
      { key: 'newMovies', type: 'new', enabled: true },
      { key: 'continueWatching', type: 'history', enabled: true },
      { key: 'action', type: 'category', slug: 'hanh-dong', enabled: true },
      { key: 'series', type: 'series', enabled: true },
      { key: 'horror', type: 'category', slug: 'kinh-di', enabled: true },
      { key: 'dubbed', type: 'dubbed', enabled: true },
      { key: 'narrated', type: 'narrated', enabled: true },
    ],
    // All available categories for user to choose
    available: [
      { key: 'newMovies', type: 'new', labelKey: 'home.newMovies' },
      { key: 'continueWatching', type: 'history', labelKey: 'home.continueWatching' },
      { key: 'series', type: 'series', labelKey: 'home.series' },
      { key: 'singleMovies', type: 'single', labelKey: 'home.singleMovies' },
      { key: 'dubbed', type: 'dubbed', labelKey: 'home.dubbed' },
      { key: 'narrated', type: 'narrated', labelKey: 'home.narrated' },
      { key: 'action', type: 'category', slug: 'hanh-dong', labelKey: 'home.action' },
      { key: 'horror', type: 'category', slug: 'kinh-di', labelKey: 'home.horror' },
      { key: 'comedy', type: 'category', slug: 'hai-huoc', labelKey: 'home.comedy' },
      { key: 'romance', type: 'category', slug: 'chinh-kich', labelKey: 'home.romance' },
      { key: 'scifi', type: 'category', slug: 'vien-tuong', labelKey: 'home.scifi' },
      { key: 'animation', type: 'category', slug: 'hoat-hinh', labelKey: 'home.animation' },
      { key: 'korean', type: 'country', slug: 'han-quoc', labelKey: 'home.korean' },
      { key: 'chinese', type: 'country', slug: 'trung-quoc', labelKey: 'home.chinese' },
      { key: 'japanese', type: 'country', slug: 'nhat-ban', labelKey: 'home.japanese' },
      { key: 'thai', type: 'country', slug: 'thai-lan', labelKey: 'home.thai' },
      { key: 'usuk', type: 'country', slug: 'au-my', labelKey: 'home.usuk' },
    ],
  },
} as const;

export type HomeCategoryConfig = {
  key: string;
  type: 'new' | 'series' | 'single' | 'dubbed' | 'narrated' | 'category' | 'country' | 'history';
  slug?: string;
  enabled: boolean;
};
