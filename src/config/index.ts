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
  },
  
  // API settings
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || 'https://phimapi.com',
    imageBaseUrl: import.meta.env.VITE_IMAGE_BASE_URL || 'https://phimimg.com',
  },
} as const;
