// Browser/Web Platform implementation (fallback for development)
import { IPlatform, StandardKeys } from '../IPlatform';

// Standard web key codes
const WEB_KEY_CODES: Record<string, number> = {
  [StandardKeys.BACK]: 8, // Backspace
  [StandardKeys.ENTER]: 13,
  [StandardKeys.PLAY]: 179, // MediaPlay
  [StandardKeys.PAUSE]: 179, // MediaPause
  [StandardKeys.PLAY_PAUSE]: 179,
  [StandardKeys.STOP]: 178,
  [StandardKeys.REWIND]: 177,
  [StandardKeys.FAST_FORWARD]: 176,
  [StandardKeys.UP]: 38,
  [StandardKeys.DOWN]: 40,
  [StandardKeys.LEFT]: 37,
  [StandardKeys.RIGHT]: 39,
  [StandardKeys.RED]: 403,
  [StandardKeys.GREEN]: 404,
  [StandardKeys.YELLOW]: 405,
  [StandardKeys.BLUE]: 406,
};

export class WebPlatform implements IPlatform {
  name = 'Web';

  isAvailable(): boolean {
    // Always available as fallback
    return typeof window !== 'undefined';
  }

  initialize(): void {
    // No special initialization needed for web
  }

  registerKeys(_keys: string[]): void {
    // Web doesn't require key registration
  }

  unregisterKeys(_keys: string[]): void {
    // Web doesn't require key unregistration
  }

  exitApp(): void {
    // On web, try to close the tab/window
    try {
      window.close();
    } catch (e) {
      // If window.close() doesn't work (not opened by script), navigate away
      window.location.href = 'about:blank';
    }
  }

  getKeyCode(key: string): number {
    return WEB_KEY_CODES[key] || 0;
  }
}

export const webPlatform = new WebPlatform();
