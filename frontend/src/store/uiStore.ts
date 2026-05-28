import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UIState {
  isDarkMode: boolean;
  isOnboardingComplete: boolean;
  toggleDarkMode: () => void;
  completeOnboarding: () => Promise<void>;
  loadPreferences: () => Promise<void>;
}

export const useUIStore = create<UIState>((set, get) => ({
  isDarkMode: true,
  isOnboardingComplete: false,

  toggleDarkMode: () => {
    const newMode = !get().isDarkMode;
    set({ isDarkMode: newMode });
    AsyncStorage.setItem('darkMode', JSON.stringify(newMode));
  },

  completeOnboarding: async () => {
    set({ isOnboardingComplete: true });
    await AsyncStorage.setItem('onboardingComplete', 'true');
  },

  loadPreferences: async () => {
    try {
      const darkMode = await AsyncStorage.getItem('darkMode');
      const onboarding = await AsyncStorage.getItem('onboardingComplete');
      set({
        isDarkMode: darkMode ? JSON.parse(darkMode) : true,
        isOnboardingComplete: onboarding === 'true',
      });
    } catch {
      // use defaults
    }
  },
}));
