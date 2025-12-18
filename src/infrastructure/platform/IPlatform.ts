// Abstract platform interface - allows adding WebOS, Android TV, etc.
export interface RemoteKeyEvent {
  key: string;
  keyCode: number;
  preventDefault: () => void;
}

export interface IPlatform {
  name: string;
  
  // Initialize platform-specific APIs
  initialize(): void;
  
  // Register remote control keys
  registerKeys(keys: string[]): void;
  
  // Unregister remote control keys
  unregisterKeys(keys: string[]): void;
  
  // Exit application
  exitApp(): void;
  
  // Check if running on this platform
  isAvailable(): boolean;
  
  // Get key code mappings
  getKeyCode(key: string): number;
}

// Standard key codes that all platforms should map to
export const StandardKeys = {
  BACK: 'Back',
  ENTER: 'Enter',
  PLAY: 'MediaPlay',
  PAUSE: 'MediaPause',
  PLAY_PAUSE: 'MediaPlayPause',
  STOP: 'MediaStop',
  REWIND: 'MediaRewind',
  FAST_FORWARD: 'MediaFastForward',
  UP: 'ArrowUp',
  DOWN: 'ArrowDown',
  LEFT: 'ArrowLeft',
  RIGHT: 'ArrowRight',
  RED: 'ColorF0Red',
  GREEN: 'ColorF1Green',
  YELLOW: 'ColorF2Yellow',
  BLUE: 'ColorF3Blue',
} as const;

export type StandardKey = typeof StandardKeys[keyof typeof StandardKeys];
