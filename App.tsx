import { useEffect, useMemo } from 'react';
import { Inter_400Regular } from '@expo-google-fonts/inter';
import { PlayfairDisplay_400Regular } from '@expo-google-fonts/playfair-display';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { useAppDispatch, useAppSelector } from './src/app/hooks';
import { store } from './src/app/store';
import { LoadingIndicator } from './src/components';
import { restoreSessionThunk } from './src/features/auth/authSlice';
import { hydrateFavouritesThunk } from './src/features/favourites/favouritesSlice';
import {
  hydrateThemeThunk,
  selectIsThemeHydrated,
} from './src/features/theme/themeSlice';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useAppTheme } from './src/theme';

function AppShell() {
  const dispatch = useAppDispatch();
  const activeTheme = useAppTheme();
  const isThemeHydrated = useAppSelector(selectIsThemeHydrated);

  const [fontsLoaded, fontError] = useFonts({
    'Playfair Display': PlayfairDisplay_400Regular,
    Inter: Inter_400Regular,
  });

  useEffect(() => {
    void dispatch(hydrateThemeThunk());
    void dispatch(restoreSessionThunk());
    void dispatch(hydrateFavouritesThunk());
  }, [dispatch]);

  const navigationTheme = useMemo<NavigationTheme>(() => {
    const base = activeTheme.isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: activeTheme.colors.actionPrimary,
        background: activeTheme.colors.backgroundPrimary,
        card: activeTheme.colors.tabBarBackground,
        text: activeTheme.colors.textPrimary,
        border: activeTheme.colors.borderDefault,
        notification: activeTheme.colors.actionPrimary,
      },
    };
  }, [activeTheme]);

  // Wait for persisted theme before painting UI to avoid a Light Mode flash.
  if (!isThemeHydrated) {
    return null;
  }

  if (!fontsLoaded && !fontError) {
    return (
      <>
        <LoadingIndicator fullScreen />
        <StatusBar style={activeTheme.statusBarStyle} />
      </>
    );
  }

  return (
    <>
      <NavigationContainer theme={navigationTheme}>
        <RootNavigator />
      </NavigationContainer>
      <StatusBar style={activeTheme.statusBarStyle} />
    </>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppShell />
      </SafeAreaProvider>
    </Provider>
  );
}
