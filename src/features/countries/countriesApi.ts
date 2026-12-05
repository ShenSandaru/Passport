import type { Country } from '../../types/country';
import { SAMPLE_COUNTRIES } from './data/sampleCountries';
import {
  getCountryImage,
  normalizeCountryCode,
} from './services/countryImageService';

/**
 * REST Countries v3.1 (`restcountries.com/v3.1`) was deprecated by its host
 * in favour of a paid/keyed v5 API. We use `apicountries.com` as a keyless,
 * live REST Countries-compatible API supporting `/countries`, `/name/{name}`,
 * and `/alpha/{code}`.
 */
const COUNTRIES_API_BASE_URL = 'https://www.apicountries.com';
const COUNTRIES_TIMEOUT_MS = 12000;

async function fetchWithTimeout(
  url: string,
  timeoutMs = COUNTRIES_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
}

export interface ApiCountryFlags {
  png?: string;
  svg?: string;
  alt?: string;
}

export interface ApiCountryCurrency {
  code?: string;
  name?: string;
  symbol?: string;
}

export interface ApiCountryLanguage {
  name?: string;
  nativeName?: string;
}

export interface ApiCountryItem {
  alpha2Code?: string;
  cca2?: string;
  alpha3Code?: string;
  cca3?: string;
  name?: string | { common?: string; official?: string };
  nativeName?: string;
  altSpellings?: string[];
  flag?: string;
  flags?: ApiCountryFlags;
  capital?: string | string[];
  region?: string;
  subregion?: string;
  population?: number;
  area?: number;
  currencies?: ApiCountryCurrency[] | Record<string, ApiCountryCurrency>;
  languages?: ApiCountryLanguage[] | Record<string, string>;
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
  currencies?: ApiCountryCurrency[] | Record<string, ApiCountryCurrency>,
): string {
  if (!currencies) {
    return 'Not available';
  }

  if (Array.isArray(currencies)) {
    if (currencies.length === 0) {
      return 'Not available';
    }
    return currencies
      .map((item) => {
        if (item.name && item.code) {
          return `${item.name} · ${item.code}`;
        }
        return item.name ?? item.code ?? '';
      })
      .filter(Boolean)
      .join(', ');
  }

  const entries = Object.entries(currencies);
  if (entries.length === 0) {
    return 'Not available';
  }

  return entries
    .map(([code, info]) => (info?.name ? `${info.name} · ${code}` : code))
    .join(', ');
}

function formatLanguages(
  languages?: ApiCountryLanguage[] | Record<string, string>,
): string {
  if (!languages) {
    return 'Not available';
  }

  if (Array.isArray(languages)) {
    const names = languages.map((lang) => lang.name).filter(Boolean);
    return names.length > 0 ? names.join(', ') : 'Not available';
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

function extractNames(item: ApiCountryItem): {
  common: string;
  official: string;
} {
  if (typeof item.name === 'string') {
    const common = item.name.trim();
    const official =
      item.altSpellings?.find(
        (spelling) =>
          spelling.length > common.length &&
          /[A-Za-z]/.test(spelling) &&
          spelling.includes(' '),
      ) ?? common;
    return { common, official };
  }

  const common = item.name?.common?.trim() ?? '';
  const official = item.name?.official?.trim() ?? common;
  return { common, official };
}

function extractCapital(capital?: string | string[]): string {
  if (typeof capital === 'string') {
    return capital.trim();
  }
  if (Array.isArray(capital) && capital.length > 0) {
    return capital[0]?.trim() ?? '';
  }
  return '';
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

export function mapApiCountryToCountry(item: ApiCountryItem): Country {
  const extractedNames = extractNames(item);
  const id = item.alpha3Code ?? item.cca3 ?? (extractedNames.common || 'UNKNOWN');
  const curated = CURATED_BY_CODE.get(id);

  const name = extractedNames.common || curated?.name || 'Unknown country';
  const officialName =
    curated?.officialName || extractedNames.official || name;
  const flag = item.flag || curated?.flag || '🏳️';
  const capital =
    extractCapital(item.capital) || curated?.capital || 'Not available';
  const region = item.region?.trim() || curated?.region || 'Other';
  const subregion =
    item.subregion?.trim() || curated?.subregion || region || 'Not available';

  const alpha2Code =
    normalizeCountryCode(item.alpha2Code ?? item.cca2 ?? curated?.alpha2Code) ??
    undefined;

  const flagImageUrl = item.flags?.png;
  const resolvedImage = getCountryImage(alpha2Code, {
    flagImageUrl,
    countryName: name,
  });

  const currency = item.currencies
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
    alpha2Code,
    name,
    officialName,
    flag,
    flagImageUrl,
    capital,
    region,
    subregion,
    population: formatPopulation(item.population),
    area: formatArea(item.area),
    currency,
    languages,
    timeZone,
    about,
    borders,
    nearbyCountries: curated?.nearbyCountries,
    image: resolvedImage.source,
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
 * Fetches all countries (`GET /countries`).
 */
export async function fetchAllCountries(): Promise<Country[]> {
  let response: Response;

  try {
    response = await fetchWithTimeout(`${COUNTRIES_API_BASE_URL}/countries`);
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

  const rawData = (await response.json()) as ApiCountryItem[];
  if (!Array.isArray(rawData)) {
    throw new CountriesApiError(
      'Unexpected response from the countries service. Please try again.',
    );
  }

  return sortCountries(rawData.map(mapApiCountryToCountry));
}

/**
 * Searches countries by name (`GET /name/{name}`).
 * Returns an empty array when the API responds with 404 (no matches).
 */
export async function searchCountriesByName(name: string): Promise<Country[]> {
  const query = name.trim();
  if (!query) {
    return fetchAllCountries();
  }

  let response: Response;

  try {
    response = await fetchWithTimeout(
      `${COUNTRIES_API_BASE_URL}/name/${encodeURIComponent(query)}`,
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

  const rawData = (await response.json()) as ApiCountryItem[];
  if (!Array.isArray(rawData)) {
    return [];
  }

  return sortCountries(rawData.map(mapApiCountryToCountry));
}

/**
 * Fetches full details for a single country by ISO alpha-3 code
 * (`GET /alpha/{code}`).
 */
export async function fetchCountryByCode(code: string): Promise<Country> {
  let response: Response;

  try {
    response = await fetchWithTimeout(
      `${COUNTRIES_API_BASE_URL}/alpha/${encodeURIComponent(code)}`,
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

  const rawData = (await response.json()) as ApiCountryItem[] | ApiCountryItem;
  const item = Array.isArray(rawData) ? rawData[0] : rawData;

  if (!item || typeof item !== 'object') {
    throw new CountriesApiError('Country details were not found.', 404);
  }

  return mapApiCountryToCountry(item);
}
