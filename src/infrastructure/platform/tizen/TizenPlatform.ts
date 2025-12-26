// Tizen TV Platform implementation
import { IPlatform, StandardKeys } from '../IPlatform';

// Tizen key codes
const TIZEN_KEY_CODES: Record<string, number> = {
  [StandardKeys.BACK]: 10009,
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

// Tizen-specific keys to register
// Note: Arrow keys and Enter are usually registered by default, but we register them explicitly
const TIZEN_KEYS_TO_REGISTER = [
  // Navigation keys (may already be registered but explicit is safer)
  'ArrowUp',
  'ArrowDown', 
  'ArrowLeft',
  'ArrowRight',
  // Media keys
  'MediaPlay',
  'MediaPause',
  'MediaPlayPause',
  'MediaStop',
  'MediaRewind',
  'MediaFastForward',
  // Color keys
  'ColorF0Red',
  'ColorF1Green',
  'ColorF2Yellow',
  'ColorF3Blue',
];

export class TizenPlatform implements IPlatform {
  name = 'Tizen';

  isAvailable(): boolean {
    return typeof window !== 'undefined' && 'tizen' in window;
  }

  initialize(): void {
    if (!this.isAvailable()) return;
    
    console.log('[Tizen] Initializing platform...');
    // Register all remote control keys
    this.registerKeys(TIZEN_KEYS_TO_REGISTER);
    console.log('[Tizen] Keys registered:', TIZEN_KEYS_TO_REGISTER);
  }

  registerKeys(keys: string[]): void {
    if (!this.isAvailable()) return;
    
    try {
      const tizen = (window as any).tizen;
      if (tizen?.tvinputdevice) {
        keys.forEach(key => {
          try {
            tizen.tvinputdevice.registerKey(key);
          } catch (e) {
            console.warn(`Failed to register Tizen key: ${key}`, e);
          }
        });
      }
    } catch (e) {
      console.warn('Tizen key registration failed', e);
    }
  }

  unregisterKeys(keys: string[]): void {
    if (!this.isAvailable()) return;
    
    try {
      const tizen = (window as any).tizen;
      if (tizen?.tvinputdevice) {
        keys.forEach(key => {
          try {
            tizen.tvinputdevice.unregisterKey(key);
          } catch (e) {
            console.warn(`Failed to unregister Tizen key: ${key}`, e);
          }
        });
      }
    } catch (e) {
      console.warn('Tizen key unregistration failed', e);
    }
  }

  exitApp(): void {
    if (!this.isAvailable()) return;
    
    try {
      const tizen = (window as any).tizen;
      if (tizen?.application) {
        tizen.application.getCurrentApplication().exit();
      }
    } catch (e) {
      console.warn('Tizen app exit failed', e);
    }
  }

  getKeyCode(key: string): number {
    return TIZEN_KEY_CODES[key] || 0;
  }
}

export const tizenPlatform = new TizenPlatform();
