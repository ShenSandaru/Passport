import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { LoadingIndicator } from '../components';
import {
  restoreSessionThunk,
  selectIsAuthenticated,
  selectIsRestoringSession,
} from '../features/auth/authSlice';
import { hydrateFavouritesThunk } from '../features/favourites/favouritesSlice';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isRestoring = useAppSelector(selectIsRestoringSession);

  useEffect(() => {
    void dispatch(restoreSessionThunk());
    void dispatch(hydrateFavouritesThunk());
  }, [dispatch]);

  if (isRestoring) {
    return <LoadingIndicator fullScreen message="Restoring your session..." />;
  }

  return isAuthenticated ? <MainNavigator /> : <AuthNavigator />;
}
