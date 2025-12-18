// Tizen TV API Type Definitions
// These types define the global Tizen APIs available on Samsung Smart TVs

declare global {
  interface Window {
    tizen?: TizenAPI;
    webapis?: WebAPIs;
  }
}

// Main Tizen API
interface TizenAPI {
  application: TizenApplication;
  tvinputdevice: TizenTVInputDevice;
  systeminfo: TizenSystemInfo;
}

// Application API
interface TizenApplication {
  getCurrentApplication(): TizenApplicationInstance;
  exit(): void;
  hide(): void;
}

interface TizenApplicationInstance {
  appInfo: {
    id: string;
    name: string;
    version: string;
  };
  exit(): void;
  hide(): void;
}

// TV Input Device API (Remote Control)
interface TizenTVInputDevice {
  registerKey(key: string): void;
  unregisterKey(key: string): void;
  registerKeyBatch(keys: string[]): void;
  unregisterKeyBatch(keys: string[]): void;
  getSupportedKeys(): TVInputDeviceKey[];
}

interface TVInputDeviceKey {
  name: string;
  code: number;
}

// System Info API
interface TizenSystemInfo {
  getCapability(key: string): any;
  getPropertyValue(
    property: string,
    successCallback: (value: any) => void,
    errorCallback?: (error: any) => void
  ): void;
}

// WebAPIs (Video Player - AVPlay)
interface WebAPIs {
  avplay: AVPlay;
  productinfo: ProductInfo;
}

// AVPlay - Advanced Video Player
interface AVPlay {
  open(url: string): void;
  close(): void;
  prepare(): void;
  prepareAsync(
    successCallback: () => void,
    errorCallback?: (error: any) => void
  ): void;
  play(): void;
  pause(): void;
  stop(): void;
  seekTo(position: number, successCallback?: () => void, errorCallback?: (error: any) => void): void;
  jumpForward(offset: number): void;
  jumpBackward(offset: number): void;
  getState(): AVPlayState;
  getDuration(): number;
  getCurrentTime(): number;
  setDisplayRect(x: number, y: number, width: number, height: number): void;
  setListener(listener: AVPlayListener): void;
  setStreamingProperty(propertyType: string, propertyParam: string): void;
  setSpeed(speed: number): void;
  getStreamingProperty(propertyType: string): string;
  suspend(): void;
  restore(url: string, resumeTime: number, bPrepare: boolean): void;
}

type AVPlayState = 'NONE' | 'IDLE' | 'READY' | 'PLAYING' | 'PAUSED';

interface AVPlayListener {
  onbufferingstart?: () => void;
  onbufferingprogress?: (percent: number) => void;
  onbufferingcomplete?: () => void;
  oncurrentplaytime?: (currentTime: number) => void;
  onevent?: (eventType: string, eventData: string) => void;
  onerror?: (eventType: string) => void;
  onstreamcompleted?: () => void;
  ondrmevent?: (drmEvent: string, drmData: any) => void;
  onsubtitlechange?: (duration: number, text: string, data3: number, data4: string) => void;
}

// Product Info
interface ProductInfo {
  getVersion(): string;
  getModel(): string;
  getFirmware(): string;
  getDuid(): string;
  isUdPanelSupported(): boolean;
  getRealModel(): string;
}

// Tizen Key Codes for Remote Control
export const TIZEN_KEY_CODES = {
  // Navigation
  LEFT: 37,
  UP: 38,
  RIGHT: 39,
  DOWN: 40,
  ENTER: 13,
  
  // Back/Return
  BACK: 10009,
  
  // Media Controls
  PLAY: 415,
  PAUSE: 19,
  STOP: 413,
  PLAY_PAUSE: 10252,
  REWIND: 412,
  FAST_FORWARD: 417,
  
  // Color Keys
  RED: 403,
  GREEN: 404,
  YELLOW: 405,
  BLUE: 406,
  
  // Channel
  CHANNEL_UP: 427,
  CHANNEL_DOWN: 428,
  
  // Volume (usually handled by TV)
  VOLUME_UP: 447,
  VOLUME_DOWN: 448,
  VOLUME_MUTE: 449,
  
  // Number Keys
  NUM_0: 48,
  NUM_1: 49,
  NUM_2: 50,
  NUM_3: 51,
  NUM_4: 52,
  NUM_5: 53,
  NUM_6: 54,
  NUM_7: 55,
  NUM_8: 56,
  NUM_9: 57,
  
  // Info
  INFO: 457,
  
  // Exit
  EXIT: 10182,
} as const;

// Keys to register with Tizen
export const TIZEN_REGISTER_KEYS = [
  'MediaPlay',
  'MediaPause',
  'MediaStop',
  'MediaPlayPause',
  'MediaRewind',
  'MediaFastForward',
  'ColorF0Red',
  'ColorF1Green',
  'ColorF2Yellow',
  'ColorF3Blue',
  'Info',
];

export {};
