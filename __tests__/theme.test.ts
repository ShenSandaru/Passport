import { configureStore } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

import authReducer from '../src/features/auth/authSlice';
import countriesReducer from '../src/features/countries/countriesSlice';
import favouritesReducer from '../src/features/favourites/favouritesSlice';
import themeReducer, {
  hydrateThemeThunk,
  selectIsDarkMode,
  selectIsThemeHydrated,
  selectTheme,
  selectThemeMode,
  setThemeMode,
  toggleThemeMode,
} from '../src/features/theme/themeSlice';
import { loadThemeMode, saveThemeMode } from '../src/storage/themeStorage';

jest.mock('expo-secure-store', () => ({
  isAvailableAsync: jest.fn(),
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

const mockedAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;

function createTestStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      countries: countriesReducer,
      favourites: favouritesReducer,
      theme: themeReducer,
    },
  });
}

describe('Theme system', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('defaults to Light Mode with Light semantic tokens', () => {
    const store = createTestStore();
    const state = store.getState();

    expect(selectThemeMode(state)).toBe('light');
    expect(selectIsDarkMode(state)).toBe(false);
    expect(selectTheme(state).colors.backgroundPrimary).toBe('#F8F6F0');
    expect(selectTheme(state).colors.actionPrimary).toBe('#173F35');
    expect(selectTheme(state).statusBarStyle).toBe('dark');
  });

  it('switches from Light to Dark and back to Light and updates selectors', () => {
    const store = createTestStore();

    store.dispatch(setThemeMode('dark'));
    let state = store.getState();
    expect(selectThemeMode(state)).toBe('dark');
    expect(selectIsDarkMode(state)).toBe(true);
    expect(selectTheme(state).colors.backgroundPrimary).toBe('#102F29');
    expect(selectTheme(state).colors.surfaceCard).toBe('#173F35');
    expect(selectTheme(state).colors.actionPrimary).toBe('#C49A55');
    expect(selectTheme(state).statusBarStyle).toBe('light');

    store.dispatch(toggleThemeMode());
    state = store.getState();
    expect(selectThemeMode(state)).toBe('light');
    expect(selectIsDarkMode(state)).toBe(false);
    expect(selectTheme(state).colors.backgroundPrimary).toBe('#F8F6F0');
  });

  it('restores saved Dark Mode from AsyncStorage on hydration', async () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce('dark');

    const store = createTestStore();
    expect(selectIsThemeHydrated(store.getState())).toBe(false);

    await store.dispatch(hydrateThemeThunk());

    const state = store.getState();
    expect(selectIsThemeHydrated(state)).toBe(true);
    expect(selectThemeMode(state)).toBe('dark');
    expect(selectIsDarkMode(state)).toBe(true);
  });

  it('persists theme preference and handles storage failures safely', async () => {
    await saveThemeMode('dark');
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      'passport_theme_preference',
      'dark',
    );

    mockedAsyncStorage.getItem.mockResolvedValueOnce('invalid-value');
    await expect(loadThemeMode()).resolves.toBeNull();

    mockedAsyncStorage.getItem.mockRejectedValueOnce(new Error('Read error'));
    await expect(loadThemeMode()).resolves.toBeNull();

    mockedAsyncStorage.setItem.mockRejectedValueOnce(new Error('Write error'));
    await expect(saveThemeMode('light')).resolves.toBeUndefined();
  });
});
