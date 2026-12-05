const DUMMYJSON_BASE_URL = 'https://dummyjson.com';
const DEFAULT_AUTH_TIMEOUT_MS = 10000;

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = DEFAULT_AUTH_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

export interface LoginRequest {
  username: string;
  password: string;
  expiresInMins?: number;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender?: string;
  image?: string;
}

export interface LoginResponse extends AuthUser {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  image?: string;
}

export class AuthApiError extends Error {
  status?: number;
  isNetworkError: boolean;

  constructor(message: string, status?: number, isNetworkError = false) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

async function parseErrorMessage(response: Response): Promise<string | null> {
  try {
    const data = (await response.json()) as { message?: string };
    return typeof data?.message === 'string' ? data.message : null;
  } catch {
    return null;
  }
}

/**
 * Authenticates a user against DummyJSON (`POST /auth/login`).
 */
export async function loginUser({
  username,
  password,
  expiresInMins = 60,
}: LoginRequest): Promise<LoginResponse> {
  let response: Response;

  try {
    response = await fetchWithTimeout(`${DUMMYJSON_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: username.trim(),
        password,
        expiresInMins,
      }),
    });
  } catch {
    throw new AuthApiError(
      'Unable to connect. Please check your internet connection and try again.',
      undefined,
      true,
    );
  }

  if (!response.ok) {
    if (response.status === 400 || response.status === 401) {
      throw new AuthApiError(
        'Email and password don’t match. Please check your details and try again.',
        response.status,
      );
    }

    const serverMessage = await parseErrorMessage(response);
    throw new AuthApiError(
      serverMessage ?? 'Sign in failed. Please try again.',
      response.status,
    );
  }

  return (await response.json()) as LoginResponse;
}

/**
 * Retrieves the currently authenticated user using a Bearer access token
 * (`GET /auth/me`). Uses a request timeout so startup session restoration
 * never blocks indefinitely if the API is unreachable.
 */
export async function getCurrentUser(
  accessToken: string,
  timeoutMs = 8000,
): Promise<AuthUser> {
  let response: Response;

  try {
    response = await fetchWithTimeout(
      `${DUMMYJSON_BASE_URL}/auth/me`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
      timeoutMs,
    );
  } catch {
    throw new AuthApiError(
      'Unable to connect. Please check your internet connection and try again.',
      undefined,
      true,
    );
  }

  if (!response.ok) {
    const serverMessage = await parseErrorMessage(response);
    throw new AuthApiError(
      serverMessage ?? 'Could not verify your session. Please sign in again.',
      response.status,
    );
  }

  return (await response.json()) as AuthUser;
}

/**
 * Registers a user against DummyJSON's simulated endpoint (`POST /users/add`).
 *
 * Note: DummyJSON simulates user creation by returning a new user payload,
 * but it does NOT persist the created account on the server. Subsequent login
 * requests against `/auth/login` still require an existing DummyJSON user
 * (for example, `emilys` / `emilyspass`).
 */
export async function registerUser(
  payload: RegisterRequest,
): Promise<RegisterResponse> {
  let response: Response;

  try {
    response = await fetchWithTimeout(`${DUMMYJSON_BASE_URL}/users/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        firstName: payload.firstName.trim(),
        lastName: payload.lastName.trim(),
        username: payload.username.trim(),
        email: payload.email.trim(),
        password: payload.password,
      }),
    });
  } catch {
    throw new AuthApiError(
      'Unable to connect. Please check your internet connection and try again.',
      undefined,
      true,
    );
  }

  if (!response.ok) {
    const serverMessage = await parseErrorMessage(response);
    throw new AuthApiError(
      serverMessage ?? 'Registration failed. Please try again.',
      response.status,
    );
  }

  return (await response.json()) as RegisterResponse;
}
