// Settings Context with localStorage persistence
import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { config, HomeCategoryConfig } from '@/config';

interface Settings {
  autoPlayTrailer: boolean;
  autoPlayMuted: boolean;
  // Home page category configuration
  homeCategories: HomeCategoryConfig[];
  // Performance mode for low-end devices
  lowPerformanceMode: boolean;
  // Disable hover cards for TV remote navigation
  disableHoverCards: boolean;
}

interface SettingsContextValue {
  settings: Settings;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  toggleAutoPlay: () => void;
  toggleMuted: () => void;
  toggleCategory: (key: string) => void;
  moveCategory: (key: string, direction: 'up' | 'down') => void;
  resetCategories: () => void;
}

const defaultSettings: Settings = {
  autoPlayTrailer: true,
  autoPlayMuted: true,
  homeCategories: config.homeCategories.default.map(c => ({ ...c })),
  lowPerformanceMode: false,
  disableHoverCards: false,
};

const STORAGE_KEY = 'streamtv-settings';

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => {
    // Load from localStorage on init
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Merge with defaults to ensure new settings are included
        return { 
          ...defaultSettings, 
          ...parsed,
          // Ensure homeCategories has all available ones
          homeCategories: parsed.homeCategories || defaultSettings.homeCategories,
        };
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

  const toggleCategory = useCallback((key: string) => {
    setSettings(prev => ({
      ...prev,
      homeCategories: prev.homeCategories.map(c => 
        c.key === key ? { ...c, enabled: !c.enabled } : c
      ),
    }));
  }, []);

  const moveCategory = useCallback((key: string, direction: 'up' | 'down') => {
    setSettings(prev => {
      const categories = [...prev.homeCategories];
      const index = categories.findIndex(c => c.key === key);
      if (index === -1) return prev;
      
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= categories.length) return prev;
      
      // Swap
      [categories[index], categories[newIndex]] = [categories[newIndex], categories[index]];
      
      return { ...prev, homeCategories: categories };
    });
  }, []);

  const resetCategories = useCallback(() => {
    setSettings(prev => ({
      ...prev,
      homeCategories: config.homeCategories.default.map(c => ({ ...c })),
    }));
  }, []);

  return (
    <SettingsContext.Provider value={{ 
      settings, 
      updateSetting, 
      toggleAutoPlay, 
      toggleMuted,
      toggleCategory,
      moveCategory,
      resetCategories,
    }}>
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
