import {
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import type { Country } from '../../types/country';
import {
  INITIAL_FAVOURITE_IDS,
  SAMPLE_COUNTRIES,
} from '../countries/data/sampleCountries';

export interface FavouritesState {
  ids: string[];
}

const initialState: FavouritesState = {
  ids: INITIAL_FAVOURITE_IDS,
};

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
});

export const { addFavourite, removeFavourite, toggleFavourite } =
  favouritesSlice.actions;

export const selectFavouriteIds = (state: RootState) => state.favourites.ids;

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
