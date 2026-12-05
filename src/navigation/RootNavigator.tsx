import { useAppSelector } from '../app/hooks';
import { LoadingIndicator } from '../components';
import {
  selectIsAuthenticated,
  selectIsRestoringSession,
} from '../features/auth/authSlice';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

export function RootNavigator() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isRestoring = useAppSelector(selectIsRestoringSession);

  if (isRestoring) {
    return <LoadingIndicator fullScreen message="Restoring your session..." />;
  }

  return isAuthenticated ? <MainNavigator /> : <AuthNavigator />;
}
