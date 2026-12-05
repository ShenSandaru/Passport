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
import { saveFavouriteIds } from '../storage/favouritesStorage';

const favouritesPersistenceMiddleware = createListenerMiddleware();

favouritesPersistenceMiddleware.startListening({
  matcher: isAnyOf(addFavourite, removeFavourite, toggleFavourite),
  effect: (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    void saveFavouriteIds(state.favourites.ids);
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    countries: countriesReducer,
    favourites: favouritesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(favouritesPersistenceMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
