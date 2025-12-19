// Abstract storage interface - platform independent
export interface IStorageService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  clear(): Promise<void>;
}

// Storage keys constants
export const StorageKeys = {
  FAVORITES: 'favorites',
  HISTORY: 'watch_history',
  SETTINGS: 'settings',
} as const;
