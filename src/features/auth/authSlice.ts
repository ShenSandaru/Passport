import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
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
  status: 'idle',
  error: null,
  registerStatus: 'idle',
  registerError: null,
  registerMessage: null,
};

export const loginThunk = createAsyncThunk<
  { user: AuthUser; accessToken: string },
  LoginRequest,
  { rejectValue: string }
>('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const loginData = await loginUser(credentials);
    const currentUser = await getCurrentUser(loginData.accessToken);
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
      .addCase(loginThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.status = 'failed';
        state.error =
          action.payload ?? 'Sign in failed. Please check your details.';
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
export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectAuthError = (state: RootState) => state.auth.error;
export const selectRegisterStatus = (state: RootState) =>
  state.auth.registerStatus;
export const selectRegisterError = (state: RootState) =>
  state.auth.registerError;
export const selectRegisterMessage = (state: RootState) =>
  state.auth.registerMessage;

export default authSlice.reducer;
