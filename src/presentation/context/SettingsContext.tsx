// Settings Context with localStorage persistence
import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

interface Settings {
  autoPlayTrailer: boolean;
  autoPlayMuted: boolean;
}

interface SettingsContextValue {
  settings: Settings;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  toggleAutoPlay: () => void;
  toggleMuted: () => void;
}

const defaultSettings: Settings = {
  autoPlayTrailer: true,
  autoPlayMuted: true,
};

const STORAGE_KEY = 'streamtv-settings';

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => {
    // Load from localStorage on init
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return { ...defaultSettings, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error('Failed to load settings:', e);
    }
    return defaultSettings;
  });

  // Persist to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
  }, [settings]);

  const updateSetting = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  const toggleAutoPlay = useCallback(() => {
    setSettings(prev => ({ ...prev, autoPlayTrailer: !prev.autoPlayTrailer }));
  }, []);

  const toggleMuted = useCallback(() => {
    setSettings(prev => ({ ...prev, autoPlayMuted: !prev.autoPlayMuted }));
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, updateSetting, toggleAutoPlay, toggleMuted }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
}
