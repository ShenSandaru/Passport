import type { CountryImageSource } from '../../../types/country';

export type RegionName = 'Africa' | 'Americas' | 'Asia' | 'Europe' | 'Oceania';
export type RegionFilter = 'All' | RegionName;

export const REGION_FILTERS: RegionFilter[] = [
  'All',
  'Africa',
  'Americas',
  'Asia',
  'Europe',
  'Oceania',
];

export interface NearbyCountry {
  id: string;
  flag: string;
  name: string;
}

export interface SampleCountry {
  id: string;
  alpha2Code: string;
  name: string;
  officialName: string;
  flag: string;
  capital: string;
  region: RegionName;
  subregion: string;
  population: string;
  area: string;
  currency: string;
  languages: string;
  timeZone: string;
  about: string;
  borders: string[];
  nearbyCountries?: NearbyCountry[];
  image: CountryImageSource;
}

export const SAMPLE_COUNTRIES: SampleCountry[] = [
  {
    id: 'JPN',
    alpha2Code: 'JP',
    name: 'Japan',
    officialName: 'Japan',
    flag: '🇯🇵',
    capital: 'Tokyo',
    region: 'Asia',
    subregion: 'Eastern Asia',
    population: '123.8 million*',
    area: '377,975 km²',
    currency: 'Japanese yen · JPY',
    languages: 'Japanese',
    timeZone: 'UTC +09:00',
    about:
      'A place of beautiful contrasts. Ancient temples, quiet mountain villages and electric cities come together in an island nation shaped by ritual, craft and the changing seasons.',
    borders: [],
    nearbyCountries: [
      { id: 'KOR', flag: '🇰🇷', name: 'South Korea' },
      { id: 'CHN', flag: '🇨🇳', name: 'China' },
      { id: 'RUS', flag: '🇷🇺', name: 'Russia' },
    ],
    image: require('../../../../assets/images/country-japan.png'),
  },
  {
    id: 'CHE',
    alpha2Code: 'CH',
    name: 'Switzerland',
    officialName: 'Swiss Confederation',
    flag: '🇨🇭',
    capital: 'Bern',
    region: 'Europe',
    subregion: 'Western Europe',
    population: '8.9 million*',
    area: '41,284 km²',
    currency: 'Swiss franc · CHF',
    languages: 'German, French, Italian',
    timeZone: 'UTC +01:00',
    about:
      'Cradled by the Alps, Switzerland blends snow-dusted peaks, mirror-clear lakes and timeless villages with effortless precision and warm alpine hospitality.',
    borders: ['🇫🇷  France', '🇩🇪  Germany', '🇮🇹  Italy', '🇦🇹  Austria'],
    image: require('../../../../assets/images/country-switzerland.png'),
  },
  {
    id: 'ITA',
    alpha2Code: 'IT',
    name: 'Italy',
    officialName: 'Italian Republic',
    flag: '🇮🇹',
    capital: 'Rome',
    region: 'Europe',
    subregion: 'Southern Europe',
    population: '58.9 million*',
    area: '301,336 km²',
    currency: 'Euro · EUR',
    languages: 'Italian',
    timeZone: 'UTC +01:00',
    about:
      'From sun-drenched coastal cliffs to Renaissance piazzas, Italy celebrates art, cuisine and slow living at every turn.',
    borders: ['🇫🇷  France', '🇨🇭  Switzerland', '🇦🇹  Austria', '🇸🇮  Slovenia'],
    image: require('../../../../assets/images/country-italy.png'),
  },
  {
    id: 'LKA',
    alpha2Code: 'LK',
    name: 'Sri Lanka',
    officialName: 'Democratic Socialist Republic of Sri Lanka',
    flag: '🇱🇰',
    capital: 'Sri Jayawardenepura Kotte',
    region: 'Asia',
    subregion: 'Southern Asia',
    population: '22.0 million*',
    area: '65,610 km²',
    currency: 'Sri Lankan rupee · LKR',
    languages: 'Sinhala, Tamil',
    timeZone: 'UTC +05:30',
    about:
      'An emerald island in the Indian Ocean where misty tea highlands, ancient rock fortresses and golden coastlines meet.',
    borders: [],
    nearbyCountries: [
      { id: 'IND', flag: '🇮🇳', name: 'India' },
      { id: 'MDV', flag: '🇲🇻', name: 'Maldives' },
    ],
    image: require('../../../../assets/images/country-sri-lanka.png'),
  },
  {
    id: 'AUS',
    alpha2Code: 'AU',
    name: 'Australia',
    officialName: 'Commonwealth of Australia',
    flag: '🇦🇺',
    capital: 'Canberra',
    region: 'Oceania',
    subregion: 'Australia and New Zealand',
    population: '26.6 million*',
    area: '7,692,024 km²',
    currency: 'Australian dollar · AUD',
    languages: 'English',
    timeZone: 'UTC +10:00',
    about:
      'A vast southern continent of sunlit harbours, red desert horizons, coral reefs and vibrant coastal cities.',
    borders: [],
    nearbyCountries: [
      { id: 'NZL', flag: '🇳🇿', name: 'New Zealand' },
      { id: 'IDN', flag: '🇮🇩', name: 'Indonesia' },
    ],
    image: require('../../../../assets/images/country-australia.png'),
  },
  {
    id: 'CAN',
    alpha2Code: 'CA',
    name: 'Canada',
    officialName: 'Canada',
    flag: '🇨🇦',
    capital: 'Ottawa',
    region: 'Americas',
    subregion: 'North America',
    population: '40.1 million*',
    area: '9,984,670 km²',
    currency: 'Canadian dollar · CAD',
    languages: 'English, French',
    timeZone: 'UTC -05:00',
    about:
      'Turquoise glacial lakes, towering evergreens and welcoming cosmopolitan cities stretch across the second-largest country on Earth.',
    borders: ['🇺🇸  United States'],
    image: require('../../../../assets/images/country-canada.png'),
  },
];

export const INITIAL_FAVOURITE_IDS: string[] = ['JPN', 'CHE', 'ITA', 'CAN'];

export const SAMPLE_PROFILE = {
  name: 'Alex Morgan',
  handle: '@alex.explores',
  email: 'alex.morgan@passport.travel',
  avatar: require('../../../../assets/images/avatar.png') as CountryImageSource,
  appVersion: '1.0.0',
} as const;
