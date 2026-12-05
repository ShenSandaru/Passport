import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';

import authReducer, {
  loginThunk,
  logoutThunk,
  restoreSessionThunk,
  updateProfileThunk,
} from '../src/features/auth/authSlice';
import {
  validateLoginForm,
  validateRegisterForm,
} from '../src/features/auth/validation';
import countriesReducer from '../src/features/countries/countriesSlice';
import favouritesReducer from '../src/features/favourites/favouritesSlice';
import themeReducer from '../src/features/theme/themeSlice';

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

function createTestStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      countries: countriesReducer,
      favourites: favouritesReducer,
      theme: themeReducer,
    },
  });
}

function mockFetchResponse(body: unknown, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response);
}

describe('Authentication', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedSecureStore.isAvailableAsync.mockResolvedValue(true);
    mockedSecureStore.setItemAsync.mockResolvedValue(undefined);
    mockedSecureStore.getItemAsync.mockResolvedValue(null);
    mockedSecureStore.deleteItemAsync.mockResolvedValue(undefined);
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it('logs in successfully, fetches current user, and stores token securely', async () => {
    const fetchMock = jest
      .fn()
      .mockImplementationOnce(() =>
        mockFetchResponse({
          id: 1,
          username: 'emilys',
          email: 'emily@example.com',
          firstName: 'Emily',
          lastName: 'Johnson',
          accessToken: 'token-123',
          refreshToken: 'refresh-123',
        }),
      )
      .mockImplementationOnce(() =>
        mockFetchResponse({
          id: 1,
          username: 'emilys',
          email: 'emily@example.com',
          firstName: 'Emily',
          lastName: 'Johnson',
        }),
      );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const store = createTestStore();
    await store.dispatch(
      loginThunk({ username: 'emilys', password: 'emilyspass' }),
    );

    const state = store.getState().auth;
    expect(state.isAuthenticated).toBe(true);
    expect(state.accessToken).toBe('token-123');
    expect(state.user?.username).toBe('emilys');
    expect(state.status).toBe('succeeded');
    expect(state.error).toBeNull();
    expect(mockedSecureStore.setItemAsync).toHaveBeenCalledWith(
      'passport_auth_access_token',
      'token-123',
    );
  });

  it('handles invalid credentials without authenticating or saving a token', async () => {
    globalThis.fetch = jest
      .fn()
      .mockImplementationOnce(() =>
        mockFetchResponse({ message: 'Invalid credentials' }, 400),
      ) as unknown as typeof fetch;

    const store = createTestStore();
    await store.dispatch(
      loginThunk({ username: 'wrong', password: 'wrong' }),
    );

    const state = store.getState().auth;
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.status).toBe('failed');
    expect(state.error).toContain('don’t match');
    expect(mockedSecureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('clears Redux auth state and deletes stored token on logout', async () => {
    globalThis.fetch = jest
      .fn()
      .mockImplementationOnce(() =>
        mockFetchResponse({
          id: 1,
          username: 'emilys',
          email: 'emily@example.com',
          firstName: 'Emily',
          lastName: 'Johnson',
          accessToken: 'token-123',
          refreshToken: 'refresh-123',
        }),
      )
      .mockImplementationOnce(() =>
        mockFetchResponse({
          id: 1,
          username: 'emilys',
          email: 'emily@example.com',
          firstName: 'Emily',
          lastName: 'Johnson',
        }),
      ) as unknown as typeof fetch;

    const store = createTestStore();
    await store.dispatch(
      loginThunk({ username: 'emilys', password: 'emilyspass' }),
    );
    expect(store.getState().auth.isAuthenticated).toBe(true);

    await store.dispatch(logoutThunk());

    const state = store.getState().auth;
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
    expect(mockedSecureStore.deleteItemAsync).toHaveBeenCalledWith(
      'passport_auth_access_token',
    );
  });

  it('clears invalid stored token during session restoration', async () => {
    mockedSecureStore.getItemAsync.mockResolvedValue('expired-token');
    globalThis.fetch = jest
      .fn()
      .mockImplementationOnce(() =>
        mockFetchResponse({ message: 'Token Expired!' }, 401),
      ) as unknown as typeof fetch;

    const store = createTestStore();
    await store.dispatch(restoreSessionThunk());

    const state = store.getState().auth;
    expect(state.isRestoring).toBe(false);
    expect(state.isAuthenticated).toBe(false);
    expect(mockedSecureStore.deleteItemAsync).toHaveBeenCalledWith(
      'passport_auth_access_token',
    );
  });

  it('updates profile in Redux and persists overrides across session restores', async () => {
    const storage = new Map<string, string>();
    mockedAsyncStorage.getItem.mockImplementation(
      async (key) => storage.get(key) ?? null,
    );
    mockedAsyncStorage.setItem.mockImplementation(async (key, value) => {
      storage.set(key, value);
    });

    globalThis.fetch = jest
      .fn()
      .mockImplementationOnce(() =>
        mockFetchResponse({
          id: 1,
          username: 'emilys',
          email: 'emily@example.com',
          firstName: 'Emily',
          lastName: 'Johnson',
          accessToken: 'token-abc',
          refreshToken: 'refresh-abc',
        }),
      )
      .mockImplementationOnce(() =>
        mockFetchResponse({
          id: 1,
          username: 'emilys',
          email: 'emily@example.com',
          firstName: 'Emily',
          lastName: 'Johnson',
        }),
      )
      .mockImplementationOnce(() =>
        mockFetchResponse({
          id: 1,
          username: 'emilys',
          email: 'emily@example.com',
          firstName: 'Emily',
          lastName: 'Johnson',
        }),
      ) as unknown as typeof fetch;

    const store = createTestStore();
    await store.dispatch(
      loginThunk({ username: 'emilys', password: 'emilyspass' }),
    );

    await store.dispatch(
      updateProfileThunk({
        firstName: '  Shen  ',
        lastName: 'Sandaru',
        username: '@shensandaru',
        email: 'shen@passport.travel',
      }),
    );

    expect(store.getState().auth.user).toMatchObject({
      id: 1,
      firstName: 'Shen',
      lastName: 'Sandaru',
      username: 'shensandaru',
      email: 'shen@passport.travel',
    });

    mockedSecureStore.getItemAsync.mockResolvedValue('token-abc');
    const restoredStore = createTestStore();
    await restoredStore.dispatch(restoreSessionThunk());

    expect(restoredStore.getState().auth.user).toMatchObject({
      id: 1,
      firstName: 'Shen',
      lastName: 'Sandaru',
      username: 'shensandaru',
      email: 'shen@passport.travel',
    });
  });

  describe('Registration & login validation', () => {
    it('flags missing fields, invalid email, short password, and mismatched confirm password', () => {
      const errors = validateRegisterForm({
        fullName: '   ',
        username: '',
        email: 'explorer@',
        password: 'short',
        confirmPassword: 'different',
      });

      expect(errors.fullName).toBeDefined();
      expect(errors.username).toBeDefined();
      expect(errors.email).toBe('Please enter a valid email address.');
      expect(errors.password).toBe('Use at least 8 characters.');
      expect(errors.confirmPassword).toBe('Your passwords don’t match.');
    });

    it('returns no errors for valid registration input', () => {
      const errors = validateRegisterForm({
        fullName: 'Alex Morgan',
        username: 'alex.explores',
        email: 'alex@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      });

      expect(errors).toEqual({});
    });

    it('validates login required fields and email format when @ is present', () => {
      expect(validateLoginForm({ identifier: '', password: '' })).toEqual({
        identifier: 'Please enter your email or username.',
        password: 'Please enter your password.',
      });

      expect(
        validateLoginForm({ identifier: 'bad@', password: 'secret' }),
      ).toEqual({
        identifier: 'Please enter a valid email address.',
      });

      expect(
        validateLoginForm({ identifier: 'emilys', password: 'emilyspass' }),
      ).toEqual({});
    });
  });
});
