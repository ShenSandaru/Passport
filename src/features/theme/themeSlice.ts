import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import { loadThemeMode } from '../../storage/themeStorage';
import {
  getThemeByMode,
  type AppTheme,
  type ThemeMode,
} from '../../theme/themes';

export interface ThemeState {
  mode: ThemeMode;
  isHydrated: boolean;
}

const initialState: ThemeState = {
  mode: 'light',
  isHydrated: false,
};

export const hydrateThemeThunk = createAsyncThunk<
  ThemeMode | null,
  void,
  { state: RootState }
>('theme/hydrate', async () => loadThemeMode(), {
  condition: (_, { getState }) => !getState().theme.isHydrated,
});

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
    toggleThemeMode(state) {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateThemeThunk.fulfilled, (state, action) => {
        state.isHydrated = true;
        if (action.payload) {
          state.mode = action.payload;
        }
      })
      .addCase(hydrateThemeThunk.rejected, (state) => {
        state.isHydrated = true;
      });
  },
});

export const { setThemeMode, toggleThemeMode } = themeSlice.actions;

export const selectThemeMode = (state: RootState): ThemeMode =>
  state.theme.mode;
export const selectIsDarkMode = (state: RootState): boolean =>
  state.theme.mode === 'dark';
export const selectIsThemeHydrated = (state: RootState): boolean =>
  state.theme.isHydrated;
export const selectTheme = (state: RootState): AppTheme =>
  getThemeByMode(state.theme.mode);

export default themeSlice.reducer;
