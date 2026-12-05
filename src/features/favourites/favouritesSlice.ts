import {
  createAsyncThunk,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import { loadFavouriteIds } from '../../storage/favouritesStorage';
import type { Country } from '../../types/country';
import {
  INITIAL_FAVOURITE_IDS,
  SAMPLE_COUNTRIES,
} from '../countries/data/sampleCountries';

export interface FavouritesState {
  ids: string[];
  isHydrated: boolean;
}

const initialState: FavouritesState = {
  ids: INITIAL_FAVOURITE_IDS,
  isHydrated: false,
};

/**
 * Restores persisted favourite country codes from AsyncStorage once on startup.
 * Preserves an explicitly emptied wishlist (`[]`), while keeping default
 * starter favourites only if nothing has ever been stored yet (`null`).
 */
export const hydrateFavouritesThunk = createAsyncThunk<
  string[] | null,
  void,
  { state: RootState }
>(
  'favourites/hydrate',
  async () => loadFavouriteIds(),
  {
    condition: (_, { getState }) => !getState().favourites.isHydrated,
  },
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    addFavourite(state, action: PayloadAction<string>) {
      if (!state.ids.includes(action.payload)) {
        state.ids.push(action.payload);
      }
    },
    removeFavourite(state, action: PayloadAction<string>) {
      state.ids = state.ids.filter((id) => id !== action.payload);
    },
    toggleFavourite(state, action: PayloadAction<string>) {
      const exists = state.ids.includes(action.payload);
      if (exists) {
        state.ids = state.ids.filter((id) => id !== action.payload);
      } else {
        state.ids.push(action.payload);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateFavouritesThunk.fulfilled, (state, action) => {
        state.isHydrated = true;
        if (action.payload !== null) {
          state.ids = action.payload;
        }
      })
      .addCase(hydrateFavouritesThunk.rejected, (state) => {
        state.isHydrated = true;
      });
  },
});

export const { addFavourite, removeFavourite, toggleFavourite } =
  favouritesSlice.actions;

export const selectFavouriteIds = (state: RootState) => state.favourites.ids;
export const selectFavouritesHydrated = (state: RootState) =>
  state.favourites.isHydrated;

export const selectIsFavourite = (
  state: RootState,
  countryId: string,
): boolean => state.favourites.ids.includes(countryId);

export const selectFavouriteCountries = createSelector(
  [
    selectFavouriteIds,
    (state: RootState) => state.countries.items,
    (state: RootState) => state.countries.detailsById,
  ],
  (ids, items, detailsById): Country[] => {
    const catalog = items.length > 0 ? items : SAMPLE_COUNTRIES;
    const byId = new Map<string, Country>(
      catalog.map((country) => [country.id, country]),
    );

    return ids
      .map((id) => detailsById[id] ?? byId.get(id))
      .filter((country): country is Country => Boolean(country));
  },
);

export const selectFavouriteCount = createSelector(
  [selectFavouriteCountries],
  (countries) => countries.length,
);

export const selectFavouriteRegionsCount = createSelector(
  [selectFavouriteCountries],
  (countries) => new Set(countries.map((country) => country.region)).size,
);

export default favouritesSlice.reducer;
