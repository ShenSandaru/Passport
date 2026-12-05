export type CountryImageSource = number | { uri: string };

export type RegionName =
  | 'Africa'
  | 'Americas'
  | 'Asia'
  | 'Europe'
  | 'Oceania'
  | 'Antarctic';

export type RegionFilter =
  | 'All'
  | 'Africa'
  | 'Americas'
  | 'Asia'
  | 'Europe'
  | 'Oceania';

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

export interface Country {
  id: string;
  alpha2Code?: string;
  name: string;
  officialName: string;
  flag: string;
  flagImageUrl?: string;
  capital: string;
  region: string;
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
