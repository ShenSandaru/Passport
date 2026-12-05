import { configureStore } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { RootState } from '../src/app/store';
import authReducer from '../src/features/auth/authSlice';
import countriesReducer from '../src/features/countries/countriesSlice';
import themeReducer from '../src/features/theme/themeSlice';
import favouritesReducer, {
  addFavourite,
  hydrateFavouritesThunk,
  removeFavourite,
  selectFavouriteCount,
  selectFavouriteCountries,
  selectFavouriteRegionsCount,
  toggleFavourite,
} from '../src/features/favourites/favouritesSlice';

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

describe('Favourites', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('adds a favourite and avoids duplicate IDs', () => {
    const store = createTestStore();

    store.dispatch(addFavourite('AUS'));
    store.dispatch(addFavourite('AUS'));

    const ids = store.getState().favourites.ids;
    expect(ids.filter((id) => id === 'AUS')).toHaveLength(1);
  });

  it('removes a favourite cleanly', () => {
    const store = createTestStore();

    store.dispatch(removeFavourite('JPN'));

    expect(store.getState().favourites.ids).not.toContain('JPN');
  });

  it('toggles favourites and computes counts and unique regions accurately', () => {
    const store = createTestStore();
    const initialState = store.getState() as unknown as RootState;

    // Initial favourites: JPN (Asia), CHE (Europe), ITA (Europe), CAN (Americas) -> 4 countries, 3 regions
    expect(selectFavouriteCount(initialState)).toBe(4);
    expect(selectFavouriteRegionsCount(initialState)).toBe(3);

    // Removing JPN drops Asia -> 3 countries, 2 regions
    store.dispatch(toggleFavourite('JPN'));
    const afterRemove = store.getState() as unknown as RootState;
    expect(selectFavouriteCount(afterRemove)).toBe(3);
    expect(selectFavouriteRegionsCount(afterRemove)).toBe(2);

    // Toggling JPN back restores 4 countries, 3 regions
    store.dispatch(toggleFavourite('JPN'));
    const afterReAdd = store.getState() as unknown as RootState;
    expect(selectFavouriteCount(afterReAdd)).toBe(4);
    expect(selectFavouriteRegionsCount(afterReAdd)).toBe(3);
  });

  it('hydrates an explicitly emptied favourites list from AsyncStorage', async () => {
    mockedAsyncStorage.getItem.mockResolvedValue('[]');

    const store = createTestStore();
    await store.dispatch(hydrateFavouritesThunk());

    const state = store.getState() as unknown as RootState;
    expect(selectFavouriteCountries(state)).toEqual([]);
    expect(selectFavouriteCount(state)).toBe(0);
    expect(selectFavouriteRegionsCount(state)).toBe(0);
  });
});
