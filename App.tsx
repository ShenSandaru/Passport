import { Inter_400Regular } from '@expo-google-fonts/inter';
import { PlayfairDisplay_400Regular } from '@expo-google-fonts/playfair-display';
import { NavigationContainer } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { store } from './src/app/store';
import { LoadingIndicator } from './src/components';
// Temporary preview: switch back to AuthNavigator from './src/navigation/AuthNavigator' when needed
import { MainNavigator } from './src/navigation/MainNavigator';

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    'Playfair Display': PlayfairDisplay_400Regular,
    Inter: Inter_400Regular,
  });

  if (!fontsLoaded && !fontError) {
    return (
      <SafeAreaProvider>
        <LoadingIndicator fullScreen />
        <StatusBar style="dark" />
      </SafeAreaProvider>
    );
  }

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <NavigationContainer>
          <MainNavigator />
        </NavigationContainer>
        <StatusBar style="dark" />
      </SafeAreaProvider>
    </Provider>
  );
}
