import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import {
  loadProfileOverride,
  saveProfileOverride,
  type ProfileOverride,
} from '../../storage/profileStorage';
import {
  deleteAccessToken,
  getAccessToken,
  saveAccessToken,
} from '../../storage/secureStorage';
import {
  AuthApiError,
  getCurrentUser,
  loginUser,
  registerUser,
  type AuthUser,
  type LoginRequest,
  type RegisterRequest,
  type RegisterResponse,
} from './authApi';

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isRestoring: boolean;
  hasAttemptedRestore: boolean;
  status: RequestStatus;
  error: string | null;
  registerStatus: RequestStatus;
  registerError: string | null;
  registerMessage: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isRestoring: true,
  hasAttemptedRestore: false,
  status: 'idle',
  error: null,
  registerStatus: 'idle',
  registerError: null,
  registerMessage: null,
};

async function applyProfileOverride(user: AuthUser): Promise<AuthUser> {
  const override = await loadProfileOverride(user.id);
  if (!override) {
    return user;
  }
  return {
    ...user,
    firstName: override.firstName,
    lastName: override.lastName,
    username: override.username,
    email: override.email,
  };
}

export const loginThunk = createAsyncThunk<
  { user: AuthUser; accessToken: string },
  LoginRequest,
  { rejectValue: string }
>('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const loginData = await loginUser(credentials);
    const currentUser = await applyProfileOverride(
      await getCurrentUser(loginData.accessToken),
    );
    await saveAccessToken(loginData.accessToken);
    return {
      user: currentUser,
      accessToken: loginData.accessToken,
    };
  } catch (error) {
    if (error instanceof AuthApiError) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue(
      'Something went wrong while signing in. Please try again.',
    );
  }
});

/**
 * Restores a persisted authentication session once on app startup:
 * - Reads the stored access token from SecureStore.
 * - Validates it against DummyJSON `/auth/me`.
 * - Clears the stored token if invalid/expired (401/403).
 * - Falls back safely to Login without hanging if the API is unreachable.
 */
export const restoreSessionThunk = createAsyncThunk<
  { user: AuthUser; accessToken: string } | null,
  void,
  { state: RootState }
>(
  'auth/restoreSession',
  async () => {
    const storedToken = await getAccessToken();
    if (!storedToken) {
      return null;
    }

    try {
      const currentUser = await applyProfileOverride(
        await getCurrentUser(storedToken),
      );
      return {
        user: currentUser,
        accessToken: storedToken,
      };
    } catch (error) {
      if (
        error instanceof AuthApiError &&
        (error.status === 401 || error.status === 403)
      ) {
        await deleteAccessToken();
      }
      return null;
    }
  },
  {
    condition: (_, { getState }) => !getState().auth.hasAttemptedRestore,
  },
);

export const logoutThunk = createAsyncThunk('auth/logout', async () => {
  await deleteAccessToken();
});

export const updateProfileThunk = createAsyncThunk<
  ProfileOverride,
  ProfileOverride,
  { state: RootState }
>('auth/updateProfile', async (payload, { getState }) => {
  const cleaned: ProfileOverride = {
    firstName: payload.firstName.trim(),
    lastName: payload.lastName.trim(),
    username: payload.username.trim().replace(/^@+/, ''),
    email: payload.email.trim(),
  };

  const currentUser = getState().auth.user;
  if (currentUser) {
    await saveProfileOverride(currentUser.id, cleaned);
  }

  return cleaned;
});

export const registerThunk = createAsyncThunk<
  RegisterResponse,
  RegisterRequest,
  { rejectValue: string }
>('auth/register', async (payload, { rejectWithValue }) => {
  try {
    return await registerUser(payload);
  } catch (error) {
    if (error instanceof AuthApiError) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue('Registration failed. Please try again.');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.status = 'idle';
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
    clearRegisterState(state) {
      state.registerStatus = 'idle';
      state.registerError = null;
      state.registerMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSessionThunk.pending, (state) => {
        state.isRestoring = true;
        state.hasAttemptedRestore = true;
      })
      .addCase(restoreSessionThunk.fulfilled, (state, action) => {
        state.isRestoring = false;
        if (action.payload) {
          state.user = action.payload.user;
          state.accessToken = action.payload.accessToken;
          state.isAuthenticated = true;
          state.status = 'succeeded';
        } else {
          state.user = null;
          state.accessToken = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(restoreSessionThunk.rejected, (state) => {
        state.isRestoring = false;
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
      })
      .addCase(loginThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.isRestoring = false;
        state.error = null;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.status = 'failed';
        state.error =
          action.payload ?? 'Sign in failed. Please check your details.';
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.status = 'idle';
        state.error = null;
      })
      .addCase(updateProfileThunk.fulfilled, (state, action) => {
        if (state.user) {
          state.user = {
            ...state.user,
            firstName: action.payload.firstName,
            lastName: action.payload.lastName,
            username: action.payload.username,
            email: action.payload.email,
          };
        }
      })
      .addCase(registerThunk.pending, (state) => {
        state.registerStatus = 'loading';
        state.registerError = null;
        state.registerMessage = null;
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.registerStatus = 'succeeded';
        state.registerError = null;
        state.registerMessage = `Account created for ${action.payload.firstName} (@${action.payload.username}). Note: DummyJSON simulates registration and does not persist new accounts.`;
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.registerStatus = 'failed';
        state.registerError =
          action.payload ?? 'Registration failed. Please try again.';
      });
  },
});

export const { logout, clearAuthError, clearRegisterState } = authSlice.actions;

export const selectAuthUser = (state: RootState) => state.auth.user;
export const selectAccessToken = (state: RootState) => state.auth.accessToken;
export const selectIsAuthenticated = (state: RootState) =>
  state.auth.isAuthenticated;
export const selectIsRestoringSession = (state: RootState) =>
  state.auth.isRestoring;
export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectAuthError = (state: RootState) => state.auth.error;
export const selectRegisterStatus = (state: RootState) =>
  state.auth.registerStatus;
export const selectRegisterError = (state: RootState) =>
  state.auth.registerError;
export const selectRegisterMessage = (state: RootState) =>
  state.auth.registerMessage;

export default authSlice.reducer;
