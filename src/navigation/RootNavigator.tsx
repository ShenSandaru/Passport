import { useAppSelector } from '../app/hooks';
import { selectIsAuthenticated } from '../features/auth/authSlice';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

export function RootNavigator() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  return isAuthenticated ? <MainNavigator /> : <AuthNavigator />;
}
