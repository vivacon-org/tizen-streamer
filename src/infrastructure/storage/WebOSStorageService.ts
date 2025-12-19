// WebOS TV storage implementation - uses localStorage with WebOS DB fallback
import { IStorageService } from './IStorageService';
import { WebStorageService } from './WebStorageService';

export class WebOSStorageService implements IStorageService {
  private fallback = new WebStorageService();

  private isWebOSAvailable(): boolean {
    return typeof window !== 'undefined' && 'webOS' in window;
  }

  async get<T>(key: string): Promise<T | null> {
    // WebOS primarily uses localStorage, which persists across app restarts
    // For more complex data, webOS.service could be used, but localStorage is sufficient
    return this.fallback.get<T>(key);
  }

  async set<T>(key: string, value: T): Promise<void> {
    return this.fallback.set(key, value);
  }

  async remove(key: string): Promise<void> {
    return this.fallback.remove(key);
  }

  async clear(): Promise<void> {
    return this.fallback.clear();
  }
}

export const webOSStorageService = new WebOSStorageService();
