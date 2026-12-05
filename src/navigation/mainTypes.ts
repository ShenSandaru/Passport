import type { NavigatorScreenParams } from '@react-navigation/native';

import type { Country } from '../types/country';

export type MainTabParamList = {
  Explore: undefined;
  Favourites: undefined;
  Profile: undefined;
};

export type MainStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  CountryDetails: { countryId: string; country?: Country };
};
