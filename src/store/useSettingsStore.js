/**
 * Settings Store - Zustand store for settings state management
 * Persists to localStorage
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { THEMES, DEFAULT_CHAT_BACKGROUND_COLOR, DEFAULT_APP_THEME_COLOR, APP_VERSION } from '../utils/constants';

const useSettingsStore = create(
  persist(
    (set) => ({
      // State
      theme: THEMES.LIGHT,
      chatBackgroundColor: DEFAULT_CHAT_BACKGROUND_COLOR,
      appThemeColor: DEFAULT_APP_THEME_COLOR,
      language: 'en',
      appVersion: APP_VERSION,

      // Actions
      setTheme: (theme) => set({ theme }),
      
      setChatBackgroundColor: (color) => set({ chatBackgroundColor: color }),
      
      setAppThemeColor: (color) => set({ appThemeColor: color }),
      
      setLanguage: (language) => set({ language }),
      
      toggleTheme: () => set((state) => ({
        theme: state.theme === THEMES.LIGHT ? THEMES.DARK : THEMES.LIGHT
      }))
    }),
    {
      name: 'settings-storage'
    }
  )
);

export default useSettingsStore;
