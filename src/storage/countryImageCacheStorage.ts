import AsyncStorage from '@react-native-async-storage/async-storage';

import type { DynamicPhotoMetadata } from '../features/countries/types/countryImage';

const COUNTRY_IMAGE_CACHE_KEY = 'passport_country_image_cache_v1';
export const COUNTRY_IMAGE_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export type PersistedCountryImageCache = Record<string, DynamicPhotoMetadata>;

function isValidPhotoRecord(value: unknown): value is DynamicPhotoMetadata {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.imageUrl === 'string' &&
    record.imageUrl.length > 0 &&
    typeof record.photographer === 'string' &&
    typeof record.cachedAt === 'number'
  );
}

/**
 * Loads non-expired cached destination photo records from AsyncStorage.
 */
export async function loadPersistedCountryImageCache(
  now = Date.now(),
): Promise<PersistedCountryImageCache> {
  try {
    const raw = await AsyncStorage.getItem(COUNTRY_IMAGE_CACHE_KEY);
    if (!raw) {
      return {};
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    const validEntries: PersistedCountryImageCache = {};
    let hadExpiredOrInvalid = false;

    for (const [code, entry] of Object.entries(
      parsed as Record<string, unknown>,
    )) {
      if (
        isValidPhotoRecord(entry) &&
        now - entry.cachedAt < COUNTRY_IMAGE_CACHE_TTL_MS
      ) {
        validEntries[code] = entry;
      } else {
        hadExpiredOrInvalid = true;
      }
    }

    if (hadExpiredOrInvalid) {
      void savePersistedCountryImageCache(validEntries);
    }

    return validEntries;
  } catch {
    return {};
  }
}

/**
 * Saves the destination photo cache map to AsyncStorage.
 */
export async function savePersistedCountryImageCache(
  cache: PersistedCountryImageCache,
): Promise<void> {
  try {
    await AsyncStorage.setItem(COUNTRY_IMAGE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Fail safely so UI rendering is never disrupted by storage errors.
  }
}

export async function clearPersistedCountryImageCache(): Promise<void> {
  try {
    await AsyncStorage.removeItem(COUNTRY_IMAGE_CACHE_KEY);
  } catch {
    // Ignore storage errors during cache cleanup.
  }
}
