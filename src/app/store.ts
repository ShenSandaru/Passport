import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';
import countriesReducer from '../features/countries/countriesSlice';
import favouritesReducer, {
  addFavourite,
  removeFavourite,
  toggleFavourite,
} from '../features/favourites/favouritesSlice';
import themeReducer, {
  setThemeMode,
  toggleThemeMode,
} from '../features/theme/themeSlice';
import { saveFavouriteIds } from '../storage/favouritesStorage';
import { saveThemeMode } from '../storage/themeStorage';

const persistenceMiddleware = createListenerMiddleware();

persistenceMiddleware.startListening({
  matcher: isAnyOf(addFavourite, removeFavourite, toggleFavourite),
  effect: (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    void saveFavouriteIds(state.favourites.ids);
  },
});

persistenceMiddleware.startListening({
  matcher: isAnyOf(setThemeMode, toggleThemeMode),
  effect: (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    void saveThemeMode(state.theme.mode);
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    countries: countriesReducer,
    favourites: favouritesReducer,
    theme: themeReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(persistenceMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
