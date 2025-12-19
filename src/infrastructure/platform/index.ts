// Platform detection and management
import { IPlatform } from './IPlatform';
import { tizenPlatform } from './tizen';
import { webOSPlatform } from './webos';
import { webPlatform } from './web';

export type PlatformType = 'tizen' | 'webos' | 'web';

class PlatformManager {
  private platforms: IPlatform[] = [tizenPlatform, webOSPlatform, webPlatform];
  private _currentPlatform: IPlatform | null = null;

  get currentPlatform(): IPlatform {
    if (!this._currentPlatform) {
      this._currentPlatform = this.detectPlatform();
    }
    return this._currentPlatform;
  }

  private detectPlatform(): IPlatform {
    // Check platforms in priority order
    for (const platform of this.platforms) {
      if (platform.name !== 'Web' && platform.isAvailable()) {
        return platform;
      }
    }
    // Default to web platform
    return webPlatform;
  }

  initialize(): void {
    this.currentPlatform.initialize();
    console.log(`Platform initialized: ${this.currentPlatform.name}`);
  }

  getPlatformType(): PlatformType {
    const name = this.currentPlatform.name.toLowerCase();
    if (name === 'tizen') return 'tizen';
    if (name === 'webos') return 'webos';
    return 'web';
  }

  isTizen(): boolean {
    return this.currentPlatform.name === 'Tizen';
  }

  isWebOS(): boolean {
    return this.currentPlatform.name === 'WebOS';
  }

  isWeb(): boolean {
    return this.currentPlatform.name === 'Web';
  }
}

export const platformManager = new PlatformManager();

// Helper function to get current platform
export function getPlatform(): IPlatform {
  return platformManager.currentPlatform;
}

// Re-export everything
export * from './IPlatform';
export * from './tizen';
export * from './webos';
export * from './web';
