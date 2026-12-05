import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

import {
  loadFavouriteIds,
  saveFavouriteIds,
} from '../src/storage/favouritesStorage';
import {
  deleteAccessToken,
  getAccessToken,
  saveAccessToken,
} from '../src/storage/secureStorage';

jest.mock('expo-secure-store', () => ({
  isAvailableAsync: jest.fn(),
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

const mockedSecureStore = SecureStore as jest.Mocked<typeof SecureStore>;
const mockedAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;

describe('Storage wrappers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('secureStorage', () => {
    it('saves, reads, and deletes the access token when SecureStore is available', async () => {
      mockedSecureStore.isAvailableAsync.mockResolvedValue(true);
      mockedSecureStore.getItemAsync.mockResolvedValue('my-jwt-token');

      await saveAccessToken('my-jwt-token');
      const token = await getAccessToken();
      await deleteAccessToken();

      expect(mockedSecureStore.setItemAsync).toHaveBeenCalledWith(
        'passport_auth_access_token',
        'my-jwt-token',
      );
      expect(token).toBe('my-jwt-token');
      expect(mockedSecureStore.deleteItemAsync).toHaveBeenCalledWith(
        'passport_auth_access_token',
      );
    });

    it('handles unavailable SecureStore and thrown errors gracefully', async () => {
      mockedSecureStore.isAvailableAsync.mockResolvedValue(false);
      await expect(saveAccessToken('tok')).resolves.toBeUndefined();
      await expect(getAccessToken()).resolves.toBeNull();
      await expect(deleteAccessToken()).resolves.toBeUndefined();

      mockedSecureStore.isAvailableAsync.mockResolvedValue(true);
      mockedSecureStore.getItemAsync.mockRejectedValue(
        new Error('Keychain error'),
      );
      mockedSecureStore.setItemAsync.mockRejectedValue(
        new Error('Keychain write error'),
      );
      mockedSecureStore.deleteItemAsync.mockRejectedValue(
        new Error('Keychain delete error'),
      );

      await expect(saveAccessToken('tok')).resolves.toBeUndefined();
      await expect(getAccessToken()).resolves.toBeNull();
      await expect(deleteAccessToken()).resolves.toBeUndefined();
    });
  });

  describe('favouritesStorage', () => {
    it('loads valid arrays, empty arrays, and null cleanly', async () => {
      mockedAsyncStorage.getItem.mockResolvedValueOnce(null);
      await expect(loadFavouriteIds()).resolves.toBeNull();

      mockedAsyncStorage.getItem.mockResolvedValueOnce('[]');
      await expect(loadFavouriteIds()).resolves.toEqual([]);

      mockedAsyncStorage.getItem.mockResolvedValueOnce('["JPN","ITA"]');
      await expect(loadFavouriteIds()).resolves.toEqual(['JPN', 'ITA']);
    });

    it('saves favourite IDs and handles corrupted JSON or AsyncStorage errors safely', async () => {
      await saveFavouriteIds(['JPN', 'CAN']);
      expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
        'passport_favourite_country_ids',
        '["JPN","CAN"]',
      );

      mockedAsyncStorage.getItem.mockResolvedValueOnce('{not-valid-json');
      await expect(loadFavouriteIds()).resolves.toBeNull();

      mockedAsyncStorage.setItem.mockRejectedValueOnce(new Error('Disk full'));
      await expect(saveFavouriteIds(['JPN'])).resolves.toBeUndefined();
    });
  });
});
