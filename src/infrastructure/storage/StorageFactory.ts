// Factory to get platform-specific storage service
import { IStorageService } from './IStorageService';
import { webStorageService } from './WebStorageService';
import { tizenStorageService } from './TizenStorageService';
import { webOSStorageService } from './WebOSStorageService';

export function getStorageService(): IStorageService {
  // Check platform availability
  if (typeof window !== 'undefined') {
    if ('tizen' in window) {
      return tizenStorageService;
    }
    if ('webOS' in window) {
      return webOSStorageService;
    }
  }
  
  // Default to web storage
  return webStorageService;
}

// Singleton instance
export const storageService = getStorageService();
