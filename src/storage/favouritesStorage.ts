import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVOURITES_STORAGE_KEY = 'passport_favourite_country_ids';

/**
 * Loads persisted favourite country codes from AsyncStorage.
 * Returns `null` if no value has been saved yet, or a string array (which may
 * be empty `[]` if the user removed all favourites).
 */
export async function loadFavouriteIds(): Promise<string[] | null> {
  try {
    const raw = await AsyncStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (raw === null) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return null;
    }

    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return null;
  }
}

/**
 * Persists favourite country codes to AsyncStorage.
 */
export async function saveFavouriteIds(ids: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Fail safely so UI favourites state stays responsive.
  }
}
