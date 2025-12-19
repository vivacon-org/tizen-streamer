// Tizen TV storage implementation - uses localStorage with Tizen fallback
import { IStorageService } from './IStorageService';
import { WebStorageService } from './WebStorageService';

export class TizenStorageService implements IStorageService {
  private fallback = new WebStorageService();
  private prefix = 'phimtv_';

  private isTizenAvailable(): boolean {
    return typeof window !== 'undefined' && 'tizen' in window;
  }

  async get<T>(key: string): Promise<T | null> {
    // Tizen uses standard localStorage, but we could use Tizen Filesystem API for larger data
    if (this.isTizenAvailable()) {
      try {
        // Try Tizen-specific storage first (for persistent storage across updates)
        const tizen = (window as any).tizen;
        if (tizen?.preference) {
          const value = tizen.preference.getValue(this.prefix + key);
          return value ? JSON.parse(value) : null;
        }
      } catch (e) {
        // Fallback to localStorage
      }
    }
    return this.fallback.get<T>(key);
  }

  async set<T>(key: string, value: T): Promise<void> {
    if (this.isTizenAvailable()) {
      try {
        const tizen = (window as any).tizen;
        if (tizen?.preference) {
          tizen.preference.setValue(this.prefix + key, JSON.stringify(value));
          return;
        }
      } catch (e) {
        // Fallback to localStorage
      }
    }
    return this.fallback.set(key, value);
  }

  async remove(key: string): Promise<void> {
    if (this.isTizenAvailable()) {
      try {
        const tizen = (window as any).tizen;
        if (tizen?.preference) {
          tizen.preference.remove(this.prefix + key);
          return;
        }
      } catch (e) {
        // Fallback to localStorage
      }
    }
    return this.fallback.remove(key);
  }

  async clear(): Promise<void> {
    // Clear both Tizen preference and localStorage
    if (this.isTizenAvailable()) {
      try {
        const tizen = (window as any).tizen;
        if (tizen?.preference) {
          // Tizen doesn't have a clear all, so we remove known keys
          Object.values(['favorites', 'watch_history', 'settings']).forEach(key => {
            try {
              tizen.preference.remove(this.prefix + key);
            } catch (e) {}
          });
        }
      } catch (e) {}
    }
    return this.fallback.clear();
  }
}

export const tizenStorageService = new TizenStorageService();
