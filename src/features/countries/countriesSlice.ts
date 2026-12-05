import {
  createAsyncThunk,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import type { Country, RegionFilter } from '../../types/country';
import {
  CountriesApiError,
  fetchAllCountries,
  fetchCountryByCode,
  searchCountriesByName,
} from './countriesApi';

export type CountriesStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface CountriesState {
  items: Country[];
  searchResults: Country[] | null;
  detailsById: Record<string, Country>;
  searchQuery: string;
  selectedRegion: RegionFilter;
  status: CountriesStatus;
  searchStatus: CountriesStatus;
  detailsStatus: CountriesStatus;
  error: string | null;
  detailsError: string | null;
}

const initialState: CountriesState = {
  items: [],
  searchResults: null,
  detailsById: {},
  searchQuery: '',
  selectedRegion: 'All',
  status: 'idle',
  searchStatus: 'idle',
  detailsStatus: 'idle',
  error: null,
  detailsError: null,
};

export const fetchCountriesThunk = createAsyncThunk<
  Country[],
  void,
  { rejectValue: string }
>('countries/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await fetchAllCountries();
  } catch (error) {
    if (error instanceof CountriesApiError) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue('We couldn’t load your destinations.');
  }
});

export const searchCountriesThunk = createAsyncThunk<
  Country[],
  string,
  { rejectValue: string }
>('countries/searchByName', async (query, { rejectWithValue }) => {
  try {
    return await searchCountriesByName(query);
  } catch (error) {
    if (error instanceof CountriesApiError) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue('Unable to search countries right now.');
  }
});

export const fetchCountryDetailsThunk = createAsyncThunk<
  Country,
  string,
  { rejectValue: string }
>('countries/fetchByCode', async (code, { rejectWithValue }) => {
  try {
    return await fetchCountryByCode(code);
  } catch (error) {
    if (error instanceof CountriesApiError) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue('Unable to load country details.');
  }
});

const countriesSlice = createSlice({
  name: 'countries',
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
      if (!action.payload.trim()) {
        state.searchResults = null;
        state.searchStatus = 'idle';
        if (state.status === 'succeeded') {
          state.error = null;
        }
      }
    },
    setSelectedRegion(state, action: PayloadAction<RegionFilter>) {
      state.selectedRegion = action.payload;
    },
    clearSearchAndFilters(state) {
      state.searchQuery = '';
      state.selectedRegion = 'All';
      state.searchResults = null;
      state.searchStatus = 'idle';
      if (state.status === 'succeeded') {
        state.error = null;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCountriesThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCountriesThunk.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchCountriesThunk.rejected, (state, action) => {
        state.status = 'failed';
        state.error =
          action.payload ?? 'We couldn’t load your destinations.';
      })
      .addCase(searchCountriesThunk.pending, (state) => {
        state.searchStatus = 'loading';
        state.error = null;
      })
      .addCase(searchCountriesThunk.fulfilled, (state, action) => {
        state.searchStatus = 'succeeded';
        state.searchResults = action.payload;
        state.error = null;
      })
      .addCase(searchCountriesThunk.rejected, (state, action) => {
        state.searchStatus = 'failed';
        state.error =
          action.payload ?? 'Unable to search countries right now.';
      })
      .addCase(fetchCountryDetailsThunk.pending, (state) => {
        state.detailsStatus = 'loading';
        state.detailsError = null;
      })
      .addCase(fetchCountryDetailsThunk.fulfilled, (state, action) => {
        state.detailsStatus = 'succeeded';
        state.detailsById[action.payload.id] = action.payload;
        state.detailsError = null;
      })
      .addCase(fetchCountryDetailsThunk.rejected, (state, action) => {
        state.detailsStatus = 'failed';
        state.detailsError =
          action.payload ?? 'Unable to load country details.';
      });
  },
});

export const { setSearchQuery, setSelectedRegion, clearSearchAndFilters } =
  countriesSlice.actions;

export const selectAllCountries = (state: RootState) => state.countries.items;
export const selectSearchResults = (state: RootState) =>
  state.countries.searchResults;
export const selectSearchQuery = (state: RootState) =>
  state.countries.searchQuery;
export const selectSelectedRegion = (state: RootState) =>
  state.countries.selectedRegion;
export const selectCountriesStatus = (state: RootState) =>
  state.countries.status;
export const selectCountriesSearchStatus = (state: RootState) =>
  state.countries.searchStatus;
export const selectCountriesError = (state: RootState) => state.countries.error;
export const selectCountryDetailsStatus = (state: RootState) =>
  state.countries.detailsStatus;
export const selectCountryDetailsError = (state: RootState) =>
  state.countries.detailsError;
export const selectCountryDetailsById = (
  state: RootState,
  countryId: string,
): Country | undefined =>
  state.countries.detailsById[countryId] ??
  state.countries.items.find((item) => item.id === countryId);

export const selectHasFullCountryDetails = (
  state: RootState,
  countryId: string,
): boolean => Boolean(state.countries.detailsById[countryId]);

export const selectFilteredCountries = createSelector(
  [selectAllCountries, selectSearchResults, selectSelectedRegion],
  (items, searchResults, selectedRegion) => {
    const source = searchResults ?? items;
    if (selectedRegion === 'All') {
      return source;
    }
    return source.filter((country) => country.region === selectedRegion);
  },
);

export default countriesSlice.reducer;
