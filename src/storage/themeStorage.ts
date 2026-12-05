import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ThemeMode } from '../theme/themes';

const THEME_STORAGE_KEY = 'passport_theme_preference';

export async function loadThemeMode(): Promise<ThemeMode | null> {
  try {
    const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Fail safely so in-memory theme switching always works.
  }
}
