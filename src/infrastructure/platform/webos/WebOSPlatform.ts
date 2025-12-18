// WebOS TV Platform implementation (LG TVs)
import { IPlatform, StandardKeys } from '../IPlatform';

// WebOS key codes
const WEBOS_KEY_CODES: Record<string, number> = {
  [StandardKeys.BACK]: 461,
  [StandardKeys.ENTER]: 13,
  [StandardKeys.PLAY]: 415,
  [StandardKeys.PAUSE]: 19,
  [StandardKeys.PLAY_PAUSE]: 10252,
  [StandardKeys.STOP]: 413,
  [StandardKeys.REWIND]: 412,
  [StandardKeys.FAST_FORWARD]: 417,
  [StandardKeys.UP]: 38,
  [StandardKeys.DOWN]: 40,
  [StandardKeys.LEFT]: 37,
  [StandardKeys.RIGHT]: 39,
  [StandardKeys.RED]: 403,
  [StandardKeys.GREEN]: 404,
  [StandardKeys.YELLOW]: 405,
  [StandardKeys.BLUE]: 406,
};

export class WebOSPlatform implements IPlatform {
  name = 'WebOS';

  isAvailable(): boolean {
    return typeof window !== 'undefined' && 'webOS' in window;
  }

  initialize(): void {
    if (!this.isAvailable()) return;
    
    // WebOS specific initialization
    try {
      const webOS = (window as any).webOS;
      if (webOS?.platformBack) {
        // Handle back button
        document.addEventListener('webOSRelaunch', () => {
          console.log('WebOS app relaunched');
        });
      }
    } catch (e) {
      console.warn('WebOS initialization failed', e);
    }
  }

  registerKeys(_keys: string[]): void {
    // WebOS doesn't require explicit key registration like Tizen
    // Keys are available by default
  }

  unregisterKeys(_keys: string[]): void {
    // WebOS doesn't require key unregistration
  }

  exitApp(): void {
    if (!this.isAvailable()) return;
    
    try {
      const webOS = (window as any).webOS;
      if (webOS?.platformBack) {
        webOS.platformBack();
      } else {
        window.close();
      }
    } catch (e) {
      console.warn('WebOS app exit failed', e);
    }
  }

  getKeyCode(key: string): number {
    return WEBOS_KEY_CODES[key] || 0;
  }
}

export const webOSPlatform = new WebOSPlatform();
