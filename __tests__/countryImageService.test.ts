import AsyncStorage from '@react-native-async-storage/async-storage';

import { mapApiCountryToCountry } from '../src/features/countries/countriesApi';
import {
  CURATED_COUNTRY_IMAGES,
  DEFAULT_COUNTRY_FALLBACK_IMAGE,
} from '../src/features/countries/data/countryImages';
import {
  buildCountrySearchQuery,
  cacheDynamicCountryPhoto,
  clearCountryImageCache,
  evictCachedCountryPhoto,
  getCountryImage,
  getImageSourceAtStep,
  isRateLimited,
  normalizeCountryCode,
  resolveCountryImageAsync,
  resolveReliableFlagUrl,
  UNSPLASH_ATTRIBUTION_URL,
} from '../src/features/countries/services/countryImageService';
import { COUNTRY_IMAGE_CACHE_TTL_MS } from '../src/storage/countryImageCacheStorage';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

const mockedAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;
const LOGIN_HERO_IMAGE = require('../assets/images/login-hero.png');

function mockJsonResponse(
  body: unknown,
  status = 200,
  headers?: Record<string, string>,
) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (name: string) => headers?.[name.toLowerCase()] ?? null,
    },
    json: () => Promise.resolve(body),
  } as unknown as Response);
}

describe('countryImageService (dynamic Unsplash integration & fallbacks)', () => {
  const originalFetch = globalThis.fetch;
  const originalProxyEnv = process.env.EXPO_PUBLIC_IMAGE_PROXY_URL;

  beforeEach(() => {
    jest.clearAllMocks();
    clearCountryImageCache();
    mockedAsyncStorage.getItem.mockResolvedValue(null);
    mockedAsyncStorage.setItem.mockResolvedValue(undefined);
    process.env.EXPO_PUBLIC_IMAGE_PROXY_URL =
      'https://passport-unsplash-proxy.workers.dev/search';
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
    if (originalProxyEnv === undefined) {
      delete process.env.EXPO_PUBLIC_IMAGE_PROXY_URL;
    } else {
      process.env.EXPO_PUBLIC_IMAGE_PROXY_URL = originalProxyEnv;
    }
  });

  it('uses a dedicated neutral fallback image distinct from login-hero.png', () => {
    expect(DEFAULT_COUNTRY_FALLBACK_IMAGE).toBeDefined();
    expect(DEFAULT_COUNTRY_FALLBACK_IMAGE).not.toBe(LOGIN_HERO_IMAGE);
    expect(UNSPLASH_ATTRIBUTION_URL).toBe(
      'https://unsplash.com/?utm_source=passport_travel_app&utm_medium=referral',
    );
  });

  it('builds country-specific travel landscape search queries', () => {
    expect(buildCountrySearchQuery('Afghanistan')).toBe(
      'Afghanistan travel landscape',
    );
    expect(buildCountrySearchQuery('  Albania  ')).toBe(
      'Albania travel landscape',
    );
    expect(buildCountrySearchQuery('')).toBe('');
  });

  it('fetches dynamic destination photo from Unsplash proxy, stores UTM attribution, and persists cache', async () => {
    const fetchMock = jest.fn().mockImplementationOnce(() =>
      mockJsonResponse({
        imageUrl: 'https://images.unsplash.com/photo-42?w=400',
        heroImageUrl: 'https://images.unsplash.com/photo-42?w=1080',
        photographer: 'Amina Rahimi',
        photographerUrl:
          'https://unsplash.com/@amina?utm_source=passport_travel_app&utm_medium=referral',
        photoPageUrl:
          'https://unsplash.com/photos/afghanistan-42?utm_source=passport_travel_app&utm_medium=referral',
        alt: 'Band-e-Amir lakes in Afghanistan',
        provider: 'Unsplash',
      }),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const resolved = await resolveCountryImageAsync('AF', 'Afghanistan', {
      flagImageUrl: 'https://flagcdn.com/w320/af.png',
      variant: 'card',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const requestedUrl = String(fetchMock.mock.calls[0][0]);
    expect(requestedUrl).toContain('query=Afghanistan%20travel%20landscape');
    expect(requestedUrl).toContain('orientation=landscape');
    expect(requestedUrl).toContain('per_page=1');

    expect(resolved.origin).toBe('dynamic');
    expect(resolved.source).toEqual({
      uri: 'https://images.unsplash.com/photo-42?w=400',
    });
    expect(resolved.photographer).toBe('Amina Rahimi');
    expect(resolved.photographerUrl).toContain(
      'utm_source=passport_travel_app&utm_medium=referral',
    );
    expect(resolved.photoPageUrl).toContain(
      'utm_source=passport_travel_app&utm_medium=referral',
    );
    expect(resolved.provider).toBe('Unsplash');
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledTimes(1);

    // Subsequent hero lookup hits in-memory cache without a second network request
    const heroResolved = await resolveCountryImageAsync('AF', 'Afghanistan', {
      flagImageUrl: 'https://flagcdn.com/w320/af.png',
      variant: 'hero',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(heroResolved.origin).toBe('cached');
    expect(heroResolved.source).toEqual({
      uri: 'https://images.unsplash.com/photo-42?w=1080',
    });
  });

  it('deduplicates simultaneous requests for the same country code', async () => {
    let resolvePending!: (value: Response) => void;
    const pendingPromise = new Promise<Response>((resolve) => {
      resolvePending = resolve;
    });

    const fetchMock = jest.fn().mockImplementationOnce(() => pendingPromise);
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const p1 = resolveCountryImageAsync('AL', 'Albania', { variant: 'card' });
    const p2 = resolveCountryImageAsync('al', 'Albania', { variant: 'hero' });

    await Promise.resolve();
    await Promise.resolve();

    resolvePending({
      ok: true,
      status: 200,
      headers: { get: () => null },
      json: () =>
        Promise.resolve({
          imageUrl: 'https://images.unsplash.com/albania-small.jpg',
          heroImageUrl: 'https://images.unsplash.com/albania-regular.jpg',
          photographer: 'Arben Kola',
          photographerUrl: 'https://unsplash.com/@arben',
          photoPageUrl: 'https://unsplash.com/photos/albania-1',
          provider: 'Unsplash',
        }),
    } as unknown as Response);

    const [r1, r2] = await Promise.all([p1, p2]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(r1.source).toEqual({
      uri: 'https://images.unsplash.com/albania-small.jpg',
    });
    expect(r2.source).toEqual({
      uri: 'https://images.unsplash.com/albania-regular.jpg',
    });
  });

  it('handles empty search results by falling back cleanly to flag or curated image', async () => {
    globalThis.fetch = jest
      .fn()
      .mockImplementationOnce(() =>
        mockJsonResponse({ results: [] }),
      ) as unknown as typeof fetch;

    const resolved = await resolveCountryImageAsync('DZ', 'Algeria', {
      flagImageUrl: 'https://flagcdn.com/w320/dz.png',
    });

    expect(resolved.origin).toBe('flag');
    expect(resolved.source).toEqual({ uri: 'https://flagcdn.com/w320/dz.png' });
    expect(resolved.fallbackChain).toEqual([DEFAULT_COUNTRY_FALLBACK_IMAGE]);
  });

  it('handles API errors safely without throwing', async () => {
    globalThis.fetch = jest
      .fn()
      .mockRejectedValueOnce(new Error('Network down')) as unknown as typeof fetch;

    const resolved = await resolveCountryImageAsync('JP', 'Japan', {
      flagImageUrl: 'https://flagcdn.com/w320/jp.png',
    });

    expect(resolved.origin).toBe('curated');
    expect(resolved.source).toBe(CURATED_COUNTRY_IMAGES.JP.source);
  });

  it('respects HTTP 429 rate limits and avoids further requests during cooldown', async () => {
    const fetchMock = jest
      .fn()
      .mockImplementationOnce(() =>
        mockJsonResponse({ error: 'Rate limit exceeded' }, 429, {
          'retry-after': '120',
        }),
      );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const first = await resolveCountryImageAsync('DZ', 'Algeria', {
      flagImageUrl: 'https://flagcdn.com/w320/dz.png',
    });
    expect(first.origin).toBe('flag');
    expect(isRateLimited()).toBe(true);

    const second = await resolveCountryImageAsync('KE', 'Kenya', {
      flagImageUrl: 'https://flagcdn.com/w320/ke.png',
    });
    expect(second.origin).toBe('flag');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('hydrates non-expired persistent cache from AsyncStorage and ignores expired entries', async () => {
    const now = Date.now();
    mockedAsyncStorage.getItem.mockResolvedValueOnce(
      JSON.stringify({
        DZ: {
          imageUrl: 'https://images.unsplash.com/algeria-cached.jpg',
          photographer: 'Youssef Ben',
          provider: 'Unsplash',
          cachedAt: now - 1000,
        },
        OLD: {
          imageUrl: 'https://images.unsplash.com/expired.jpg',
          photographer: 'Old Photo',
          provider: 'Unsplash',
          cachedAt: now - COUNTRY_IMAGE_CACHE_TTL_MS - 1000,
        },
      }),
    );

    const fetchMock = jest.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const resolved = await resolveCountryImageAsync('DZ', 'Algeria', {
      flagImageUrl: 'https://flagcdn.com/w320/dz.png',
    });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(resolved.origin).toBe('cached');
    expect(resolved.source).toEqual({
      uri: 'https://images.unsplash.com/algeria-cached.jpg',
    });
  });

  it('replaces Afghanistan broken Wikimedia flag URL and steps through fallback chain without looping', () => {
    const brokenWikimediaUrl =
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Flag_of_the_Taliban.svg/320px-Flag_of_the_Taliban.svg.png';

    expect(resolveReliableFlagUrl('AF', brokenWikimediaUrl)).toBe(
      'https://flagcdn.com/w320/af.png',
    );

    cacheDynamicCountryPhoto('JP', {
      imageUrl: 'https://images.unsplash.com/broken-jp.jpg',
      photographer: 'Kenji Sato',
      provider: 'Unsplash',
      cachedAt: Date.now(),
    });

    const resolved = getCountryImage('JP', {
      flagImageUrl: 'https://flagcdn.com/w320/jp.png',
      countryName: 'Japan',
    });

    expect(getImageSourceAtStep(resolved, 0)).toEqual({
      uri: 'https://images.unsplash.com/broken-jp.jpg',
    });
    expect(getImageSourceAtStep(resolved, 1)).toBe(
      CURATED_COUNTRY_IMAGES.JP.source,
    );
    expect(getImageSourceAtStep(resolved, 2)).toEqual({
      uri: 'https://flagcdn.com/w320/jp.png',
    });
    expect(getImageSourceAtStep(resolved, 3)).toBe(
      DEFAULT_COUNTRY_FALLBACK_IMAGE,
    );
    expect(getImageSourceAtStep(resolved, 99)).toBe(
      DEFAULT_COUNTRY_FALLBACK_IMAGE,
    );

    // Evicting a failed cached image removes it so it is not reused indefinitely
    evictCachedCountryPhoto('JP');
    const afterEvict = getCountryImage('JP', {
      flagImageUrl: 'https://flagcdn.com/w320/jp.png',
      countryName: 'Japan',
    });
    expect(afterEvict.origin).toBe('curated');
  });

  it('handles invalid country codes safely and preserves flag metadata in mapApiCountryToCountry', () => {
    expect(normalizeCountryCode('INVALID')).toBeNull();
    const invalid = getCountryImage(undefined, { countryName: 'Unknown' });
    expect(invalid.origin).toBe('fallback');
    expect(invalid.source).toBe(DEFAULT_COUNTRY_FALLBACK_IMAGE);

    const france = mapApiCountryToCountry({
      alpha2Code: 'FR',
      alpha3Code: 'FRA',
      name: 'France',
      flag: '🇫🇷',
      flags: { png: 'https://flagcdn.com/w320/fr.png' },
      capital: 'Paris',
      region: 'Europe',
    });
    expect(france.alpha2Code).toBe('FR');
    expect(france.flag).toBe('🇫🇷');
    expect(france.flagImageUrl).toBe('https://flagcdn.com/w320/fr.png');
  });
});
