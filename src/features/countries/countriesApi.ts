import type { ImageSourcePropType } from 'react-native';

import type { Country } from '../../types/country';
import { SAMPLE_COUNTRIES } from './data/sampleCountries';

const REST_COUNTRIES_BASE_URL = 'https://restcountries.com/v3.1';

// REST Countries v3.1 /all accepts up to 10 comma-separated fields.
const ALL_COUNTRIES_FIELDS = [
  'cca3',
  'name',
  'flag',
  'flags',
  'capital',
  'region',
  'subregion',
  'population',
  'area',
  'currencies',
].join(',');

export interface RestCountryName {
  common?: string;
  official?: string;
}

export interface RestCountryFlags {
  png?: string;
  svg?: string;
  alt?: string;
}

export interface RestCountryCurrency {
  name?: string;
  symbol?: string;
}

export interface RestCountryApiItem {
  cca3?: string;
  name?: RestCountryName;
  flag?: string;
  flags?: RestCountryFlags;
  capital?: string[];
  region?: string;
  subregion?: string;
  population?: number;
  area?: number;
  currencies?: Record<string, RestCountryCurrency>;
  languages?: Record<string, string>;
  timezones?: string[];
  borders?: string[];
}

export class CountriesApiError extends Error {
  status?: number;
  isNetworkError: boolean;

  constructor(message: string, status?: number, isNetworkError = false) {
    super(message);
    this.name = 'CountriesApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

const CURATED_BY_CODE = new Map(
  SAMPLE_COUNTRIES.map((country) => [country.id, country]),
);

const CURATED_ORDER = new Map(
  SAMPLE_COUNTRIES.map((country, index) => [country.id, index]),
);

const FALLBACK_HERO_IMAGE: ImageSourcePropType = SAMPLE_COUNTRIES[0].image;

function formatPopulation(population?: number): string {
  if (typeof population !== 'number' || Number.isNaN(population)) {
    return 'Not available';
  }
  if (population >= 1_000_000) {
    return `${(population / 1_000_000).toFixed(1)} million`;
  }
  return population.toLocaleString('en-US');
}

function formatArea(area?: number): string {
  if (typeof area !== 'number' || Number.isNaN(area)) {
    return 'Not available';
  }
  return `${Math.round(area).toLocaleString('en-US')} km²`;
}

function formatCurrencies(
  currencies?: Record<string, RestCountryCurrency>,
): string {
  if (!currencies) {
    return 'Not available';
  }

  const entries = Object.entries(currencies);
  if (entries.length === 0) {
    return 'Not available';
  }

  return entries
    .map(([code, info]) => (info?.name ? `${info.name} · ${code}` : code))
    .join(', ');
}

function formatLanguages(languages?: Record<string, string>): string {
  if (!languages) {
    return 'Not available';
  }

  const values = Object.values(languages).filter(Boolean);
  return values.length > 0 ? values.join(', ') : 'Not available';
}

function formatTimeZones(timezones?: string[]): string {
  if (!Array.isArray(timezones) || timezones.length === 0) {
    return 'Not available';
  }

  if (timezones.length <= 2) {
    return timezones.join(', ');
  }

  return `${timezones[0]} (+${timezones.length - 1} more)`;
}

function buildDefaultAbout(
  name: string,
  capital: string,
  region: string,
  subregion: string,
): string {
  const location = subregion !== 'Not available' ? subregion : region;
  if (capital !== 'Not available') {
    return `${name} is located in ${location}, with ${capital} as its capital city.`;
  }
  return `${name} is a destination located in ${location}.`;
}

export function mapRestCountryToCountry(item: RestCountryApiItem): Country {
  const id = item.cca3 ?? item.name?.common ?? 'UNKNOWN';
  const curated = CURATED_BY_CODE.get(id);

  const name = item.name?.common?.trim() || curated?.name || 'Unknown country';
  const officialName =
    item.name?.official?.trim() || curated?.officialName || name;
  const flag = item.flag || curated?.flag || '🏳️';
  const capital = item.capital?.[0]?.trim() || curated?.capital || 'Not available';
  const region = item.region?.trim() || curated?.region || 'Other';
  const subregion =
    item.subregion?.trim() || curated?.subregion || region || 'Not available';

  const flagImageUrl = item.flags?.png;
  const image: ImageSourcePropType =
    curated?.image ?? (flagImageUrl ? { uri: flagImageUrl } : FALLBACK_HERO_IMAGE);

  const currencies = item.currencies
    ? formatCurrencies(item.currencies)
    : curated?.currency ?? 'Not available';

  const languages = item.languages
    ? formatLanguages(item.languages)
    : curated?.languages ?? 'Not available';

  const timeZone =
    Array.isArray(item.timezones) && item.timezones.length > 0
      ? formatTimeZones(item.timezones)
      : curated?.timeZone ?? 'Not available';

  const borders = Array.isArray(item.borders)
    ? item.borders
    : curated?.borders ?? [];

  const about =
    curated?.about ??
    item.flags?.alt?.trim() ??
    buildDefaultAbout(name, capital, region, subregion);

  return {
    id,
    name,
    officialName,
    flag,
    flagImageUrl,
    capital,
    region,
    subregion,
    population: formatPopulation(item.population),
    area: formatArea(item.area),
    currency: currencies,
    languages,
    timeZone,
    about,
    borders,
    nearbyCountries: curated?.nearbyCountries,
    image,
  };
}

function sortCountries(countries: Country[]): Country[] {
  return [...countries].sort((a, b) => {
    const aOrder = CURATED_ORDER.get(a.id);
    const bOrder = CURATED_ORDER.get(b.id);

    if (aOrder !== undefined && bOrder !== undefined) {
      return aOrder - bOrder;
    }
    if (aOrder !== undefined) {
      return -1;
    }
    if (bOrder !== undefined) {
      return 1;
    }
    return a.name.localeCompare(b.name);
  });
}

/**
 * Fetches all countries from REST Countries API v3.1 (`GET /v3.1/all`).
 */
export async function fetchAllCountries(): Promise<Country[]> {
  let response: Response;

  try {
    response = await fetch(
      `${REST_COUNTRIES_BASE_URL}/all?fields=${ALL_COUNTRIES_FIELDS}`,
    );
  } catch {
    throw new CountriesApiError(
      'We couldn’t load your destinations. Please check your internet connection.',
      undefined,
      true,
    );
  }

  if (!response.ok) {
    throw new CountriesApiError(
      'We couldn’t load your destinations. Please try again.',
      response.status,
    );
  }

  const rawData = (await response.json()) as RestCountryApiItem[];
  const mapped = Array.isArray(rawData)
    ? rawData.map(mapRestCountryToCountry)
    : [];

  return sortCountries(mapped);
}

/**
 * Searches countries by name (`GET /v3.1/name/{name}`).
 * Returns an empty array when the API responds with 404 (no matches).
 */
export async function searchCountriesByName(name: string): Promise<Country[]> {
  const query = name.trim();
  if (!query) {
    return fetchAllCountries();
  }

  let response: Response;

  try {
    response = await fetch(
      `${REST_COUNTRIES_BASE_URL}/name/${encodeURIComponent(query)}`,
    );
  } catch {
    throw new CountriesApiError(
      'Unable to search countries. Please check your internet connection.',
      undefined,
      true,
    );
  }

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw new CountriesApiError(
      'Unable to search countries right now. Please try again.',
      response.status,
    );
  }

  const rawData = (await response.json()) as RestCountryApiItem[];
  const mapped = Array.isArray(rawData)
    ? rawData.map(mapRestCountryToCountry)
    : [];

  return sortCountries(mapped);
}

/**
 * Fetches full details for a single country by ISO alpha-3 code
 * (`GET /v3.1/alpha/{code}`), including languages, timezones, and borders.
 */
export async function fetchCountryByCode(code: string): Promise<Country> {
  let response: Response;

  try {
    response = await fetch(
      `${REST_COUNTRIES_BASE_URL}/alpha/${encodeURIComponent(code)}`,
    );
  } catch {
    throw new CountriesApiError(
      'Unable to load country details. Please check your internet connection.',
      undefined,
      true,
    );
  }

  if (!response.ok) {
    throw new CountriesApiError(
      'Unable to load country details. Please try again.',
      response.status,
    );
  }

  const rawData = (await response.json()) as
    | RestCountryApiItem[]
    | RestCountryApiItem;

  const item = Array.isArray(rawData) ? rawData[0] : rawData;
  if (!item) {
    throw new CountriesApiError('Country details were not found.', 404);
  }

  return mapRestCountryToCountry(item);
}
