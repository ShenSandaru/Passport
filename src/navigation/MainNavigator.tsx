import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { MockFavouritesProvider } from '../features/countries/data/MockFavouritesContext';
import { CountryDetailsScreen } from '../features/countries/screens/CountryDetailsScreen';
import { ExploreScreen } from '../features/countries/screens/ExploreScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { colors, spacing, typography } from '../theme';
import type { MainStackParamList, MainTabParamList } from './mainTypes';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<MainStackParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, IoniconName> = {
  Explore: 'compass-outline',
  Favourites: 'heart-outline',
  Profile: 'person-outline',
};

function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Explore"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: {
          ...typography.caption,
          marginTop: spacing[4],
        },
        tabBarStyle: {
          backgroundColor: colors.ivory,
          borderTopWidth: 0,
          elevation: 0,
          height: 76,
          paddingTop: spacing[8],
          paddingBottom: spacing[12],
        },
        tabBarIcon: ({ color }) => (
          <Ionicons name={TAB_ICONS[route.name]} size={24} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Favourites" component={FavouritesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export function MainNavigator() {
  return (
    <MockFavouritesProvider>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.ivory },
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        <Stack.Screen
          name="CountryDetails"
          component={CountryDetailsScreen}
        />
      </Stack.Navigator>
    </MockFavouritesProvider>
  );
}

export type { MainStackParamList, MainTabParamList } from './mainTypes';
