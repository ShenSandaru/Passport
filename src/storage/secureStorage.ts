import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'passport_auth_access_token';

async function isSecureStoreAvailable(): Promise<boolean> {
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
}

export async function saveAccessToken(token: string): Promise<void> {
  try {
    if (!(await isSecureStoreAvailable())) {
      return;
    }
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
  } catch {
    // Fail safely without blocking authentication flow.
  }
}

export async function getAccessToken(): Promise<string | null> {
  try {
    if (!(await isSecureStoreAvailable())) {
      return null;
    }
    return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function deleteAccessToken(): Promise<void> {
  try {
    if (!(await isSecureStoreAvailable())) {
      return;
    }
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  } catch {
    // Fail safely during logout or invalid token cleanup.
  }
}
