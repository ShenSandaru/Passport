# Passport — Travel & Countries Discovery App

**Passport** is a React Native (Expo + TypeScript) mobile application built for **IN3210 Mobile Applications Development — Assignment 2**.  
It pairs an editorial travel-companion aesthetic (Light Mode & Figma-approved Dark Mode) with live country data, dynamic Unsplash destination photography via a Cloudflare Worker proxy, secure token persistence, and **Infinite Scroll** exploration.

---

## Main Features

- **Authentication & Session Persistence**: Login via DummyJSON (`POST /auth/login` + `GET /auth/me`), simulated registration (`POST /users/add`), client-side form validation, encrypted token storage in `expo-secure-store`, automatic startup session restoration, and clean logout.
- **Explore with Infinite Scroll (Assigned Twist)**: Two-column virtualized `FlatList` loading 20 countries at a time with `onEndReached`, loading-more footer, end-of-list indicator, pull-to-refresh (`RefreshControl`), debounced search, and horizontal region filters (`All`, `Africa`, `Americas`, `Asia`, `Europe`, `Oceania`).
- **Country Details**: Full-bleed destination hero photograph, secondary flag & subregion header, official name, About overview, 2×3 "At a glance" fact grid (capital, population, area, currency, languages, time zone), clickable border countries and "Across the sea" neighbours, and sticky favourite toggle.
- **Favourites (Wishlist)**: Add/remove favourites from Explore, Country Details, or Favourites, synced via Redux Toolkit and persisted across restarts in `AsyncStorage`, with live region counts and an empty wishlist state.
- **Profile, Edit Profile & Theme Switching**: Displays the signed-in user's circular framed avatar, name, `@username`, email, saved-country & explored-region statistics, an **Edit profile** modal (persisted per user in `AsyncStorage`), instant Light/Dark theme switching (persisted in `AsyncStorage`), app version, and Logout.
- **Dynamic Destination Photography (Unsplash)**: Lazy-loaded landscape photography via a standalone Cloudflare Worker proxy, with in-memory + 7-day persistent caching, request deduplication, rate-limit handling, loop-safe fallbacks, and clickable Unsplash photographer attribution.

---

## Screenshots

> Capture these 5 screenshots on your Android device (Expo Go) and place them under `docs/screenshots/` to display them in this README:

| Login | Explore (Home) | Country Details | Favourites | Infinite Scroll |
|---|---|---|---|---|
| `docs/screenshots/login.png` | `docs/screenshots/explore.png` | `docs/screenshots/country-details.png` | `docs/screenshots/favourites.png` | `docs/screenshots/infinite-scroll.png` |

---

## Technology Stack

- **Framework**: React Native `0.88.1` with Expo SDK `58` & TypeScript (`strict: true`)
- **State Management**: Redux Toolkit (`@reduxjs/toolkit`, `react-redux`)
- **Navigation**: React Navigation (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`)
- **Icons & Typography**: `@expo/vector-icons` (`Feather`), `@expo-google-fonts/playfair-display`, `@expo-google-fonts/inter`, `expo-font`
- **Persistence**: `expo-secure-store` (auth token) and `@react-native-async-storage/async-storage` (favourites, theme, profile overrides, image cache)
- **Image Proxy**: Cloudflare Worker (`workers/unsplash-image-proxy/`) → Unsplash Search Photos API
- **Testing & Quality**: Jest (`jest-expo`), ESLint (`eslint-config-expo`), TypeScript (`tsc --noEmit`)

---

## Architecture Overview

Passport follows a **feature-based architecture** with strict separation between UI screens, reusable components, API services, Redux slices, and device storage:

```mermaid
flowchart TD
    subgraph UI["Presentation & Navigation Layer"]
        Nav["RootNavigator (AuthStack / MainTabs + CountryDetails)"]
        Screens["Screens: Login, Register, Explore, CountryDetails, Favourites, Profile"]
        SharedUI["Shared Components & Semantic Theme (Light / Dark)"]
        Nav --> Screens
        Screens --> SharedUI
    end

    subgraph State["Redux Toolkit Store (src/app/store.ts)"]
        AuthSlice["authSlice (Session & Profile Edits)"]
        CountriesSlice["countriesSlice (List, Search, Region, Pagination)"]
        FavSlice["favouritesSlice (Saved Country IDs)"]
        ThemeSlice["themeSlice (Light / Dark Mode)"]
        Middleware["createListenerMiddleware (Side-Effect Persistence)"]
    end

    subgraph Services["Service & Data Layer"]
        AuthAPI["authApi.ts"]
        CountriesAPI["countriesApi.ts"]
        ImageSvc["countryImageService.ts + useCountryImage"]
    end

    subgraph Storage["Device Storage (src/storage/)"]
        SecureStore["expo-secure-store (Auth Token)"]
        AsyncStorage["AsyncStorage (Favourites, Theme, Profile Overrides, 7-Day Image Cache)"]
    end

    subgraph External["External APIs & Edge Proxy"]
        DummyJSON["DummyJSON Auth API"]
        APICountries["APICountries REST API"]
        CFWorker["Cloudflare Worker (unsplash-image-proxy)"]
        Unsplash["Unsplash Search Photos API"]
        CFWorker -->|"Server-side Client-ID + 24h Edge Cache"| Unsplash
    end

    Screens -->|"Dispatch Thunks & Actions"| State
    State -->|"Memoized Selectors"| Screens

    AuthSlice --> AuthAPI
    AuthSlice --> SecureStore
    AuthSlice --> AsyncStorage
    CountriesSlice --> CountriesAPI
    Screens --> ImageSvc
    ImageSvc --> AsyncStorage
    FavSlice --> Middleware
    ThemeSlice --> Middleware
    Middleware --> AsyncStorage

    AuthAPI --> DummyJSON
    CountriesAPI --> APICountries
    ImageSvc -->|"EXPO_PUBLIC_IMAGE_PROXY_URL"| CFWorker
```

- **UI Layer (`src/components/`, `src/features/*/screens/`)**: Consumes semantic theme tokens via `useAppTheme()` and dispatches typed Redux actions via `useAppDispatch` / `useAppSelector`. No direct `AsyncStorage` or `SecureStore` calls inside screens.
- **State Layer (`src/app/store.ts`, `src/features/*/*Slice.ts`)**: Centralized Redux Toolkit store with `auth`, `countries`, `favourites`, and `theme` slices, async thunks, memoized `createSelector` queries, and a `createListenerMiddleware` for side-effect persistence.
- **Service Layer (`src/features/auth/authApi.ts`, `src/features/countries/countriesApi.ts`, `src/features/countries/services/countryImageService.ts`)**: Encapsulates all HTTP requests, timeouts, response normalization, and error mapping.
- **Storage Layer (`src/storage/`)**: Isolated wrappers around `expo-secure-store` and `AsyncStorage` with graceful error handling.

---

## Project Folder Structure

```text
Passport/
├── App.tsx                                 # Providers, font loading, startup hydration, NavigationContainer
├── eas.json                                # EAS Build profiles (preview APK, production AAB)
├── __tests__/                              # Jest test suites (42 offline unit tests)
├── assets/images/                          # Curated photography, avatar, and neutral fallback asset
├── docs/
│   ├── QA_CHECKLIST.md                     # Manual Android QA testing checklist
│   └── REQUIREMENTS_TRACEABILITY.md        # Assignment requirements audit matrix
├── src/
│   ├── app/
│   │   ├── hooks.ts                        # Typed useAppDispatch & useAppSelector
│   │   └── store.ts                        # Redux Toolkit store + persistence listener middleware
│   ├── components/                         # Shared UI: AppButton, AppInput, AppCard, ScreenContainer, LoadingIndicator
│   ├── features/
│   │   ├── auth/                           # authApi, authSlice, validation, PassportWordmark, Login & Register screens
│   │   ├── countries/                      # countriesApi, countriesSlice, countryImageService, useCountryImage, CountryCard, Explore & Details screens
│   │   ├── favourites/                     # favouritesSlice, FavouritesScreen
│   │   ├── profile/                        # ProfileScreen (with Edit Profile modal)
│   │   └── theme/                          # themeSlice
│   ├── navigation/                         # RootNavigator, AuthNavigator, MainNavigator, mainTypes
│   ├── storage/                            # secureStorage, favouritesStorage, themeStorage, profileStorage, countryImageCacheStorage
│   ├── theme/                              # Semantic light/dark themes, typography, spacing, radius, shadows, useAppTheme
│   └── types/                              # Shared Country TypeScript interfaces
└── workers/
    └── unsplash-image-proxy/               # Standalone Cloudflare Worker proxying Unsplash Search Photos API
```

---

## API Integration Details

1. **Authentication — DummyJSON (`https://dummyjson.com`)**:
   - `POST /auth/login` — authenticates demo credentials (e.g., `emilys` / `emilyspass`) and returns `accessToken`.
   - `GET /auth/me` — validates the Bearer token on login and startup session restoration.
   - `POST /users/add` — simulates user registration (DummyJSON does not persist newly created accounts; this is clearly surfaced in the UI).
2. **Countries — APICountries (`https://www.apicountries.com`)**:
   - `GET /countries` — retrieves all ~250 countries with ISO alpha-2/alpha-3 codes, flags, capitals, regions, subregions, population, area, currencies, languages, time zones, and borders.
   - `GET /name/{name}` — debounced country search (`404` handled cleanly as empty results).
   - `GET /alpha/{code}` — fetches full country details by ISO alpha-3 identifier for `CountryDetailsScreen`.
3. **Destination Photography — Unsplash via Cloudflare Worker**:
   - Mobile app calls `GET ${EXPO_PUBLIC_IMAGE_PROXY_URL}?query=<Country> travel landscape&orientation=landscape&per_page=1`.
   - Worker forwards to `GET https://api.unsplash.com/search/photos` with server-side `Authorization: Client-ID <UNSPLASH_ACCESS_KEY>` and returns `urls.small` (cards), `urls.regular` (hero), and UTM-tagged attribution links (`utm_source=passport_travel_app&utm_medium=referral`).

---

## Authentication & Secure Token Storage

- Access tokens are stored exclusively in **`expo-secure-store`** (`src/storage/secureStorage.ts`) and are never written to `AsyncStorage`.
- On startup, `App.tsx` dispatches `hydrateThemeThunk()`, `restoreSessionThunk()`, and `hydrateFavouritesThunk()`. `RootNavigator` displays a full-screen loading indicator while `restoreSessionThunk` validates any stored token against `/auth/me` (with an 8-second `AbortController` timeout), avoiding any brief flash of the Login screen.
- Invalid or expired tokens (`401`/`403`) are deleted automatically; network timeouts fall back safely to Login without blocking indefinitely.
- Logout (`logoutThunk`) deletes the stored token, clears Redux auth state, and preserves saved favourites.

---

## Redux Toolkit & State Management

All cross-screen state lives in Redux Toolkit (`auth`, `countries`, `favourites`, `theme`):
- Async flows use `createAsyncThunk` with typed `rejectValue` errors and single-run `condition` guards for startup hydration.
- Derived lists (`selectFilteredCountries`, `selectVisibleCountries`, `selectHasMoreCountries`, `selectFavouriteCountries`, `selectFavouriteCount`, `selectFavouriteRegionsCount`) use memoized `createSelector` selectors to minimize re-renders.
- Persistence side effects (`saveFavouriteIds`, `saveThemeMode`) run in `createListenerMiddleware` inside `src/app/store.ts`, keeping UI components free of storage code.

---

## Persistence Strategy

| Data | Storage Backend | Key | Notes |
|---|---|---|---|
| Auth access token | `expo-secure-store` | `passport_auth_access_token` | Encrypted device keychain/keystore |
| Favourite country codes | `AsyncStorage` | `passport_favourite_country_ids` | Stores compact ISO alpha-3 string array only |
| Theme preference (`light`/`dark`) | `AsyncStorage` | `passport_theme_preference` | Restored before first screen paint |
| Profile edits (per user ID) | `AsyncStorage` | `passport_profile_overrides_v1` | Persists local Edit Profile changes across restarts |
| Dynamic Unsplash photo cache | `AsyncStorage` | `passport_country_image_cache_v1` | 7-day TTL; expired & failed entries evicted |

---

## Infinite Scroll Implementation

Because the countries API returns the full country list rather than cursor-paginated pages, `ExploreScreen` implements **client-side infinite scrolling** over a virtualized two-column `FlatList`:
- Renders `20` countries initially (`COUNTRIES_PAGE_SIZE = 20`) and appends `+20` via `loadNextPage()` when `onEndReached` fires (`onEndReachedThreshold={0.4}`).
- Prevents duplicate loads using a synchronous `isLoadingMoreRef` lock and cancels pending page timers on search/filter changes or unmount.
- Deduplicates countries by ISO code in `countriesSlice` and ignores stale search responses if the user has already typed a newer query.
- Supports `RefreshControl` pull-to-refresh (resets pagination to page 1 while preserving active search/region filters) and displays a `LoadingIndicator` footer while paging and `"A world well explored"` at the end of the list.

---

## Unsplash Image Integration

- See [workers/unsplash-image-proxy/README.md](workers/unsplash-image-proxy/README.md) for Cloudflare Worker setup and deployment instructions.
- Priority order: **Dynamic Unsplash photo → Cached photo (memory / 7-day AsyncStorage) → Curated local photo → Reliable country flag (`flagcdn.com` fix for Afghanistan) → Dedicated neutral travel fallback (`country-fallback.jpg`)**.
- Both `CountryCard` and `CountryDetailsScreen` display clickable `Photo by [Photographer] on [Unsplash]` attribution with required UTM parameters whenever an Unsplash photo is shown.

---

## Setup & Installation

```bash
# 1. Clone the repository
git clone https://github.com/ShenSandaru/Passport.git
cd Passport

# 2. Install dependencies
npm install
```

### Environment Variable Configuration

Create a `.env` file in the project root (git-ignored) if you have deployed the Unsplash Cloudflare Worker:

```env
EXPO_PUBLIC_IMAGE_PROXY_URL=https://passport-unsplash-proxy.<your-subdomain>.workers.dev/search
```

- **Never** place `UNSPLASH_ACCESS_KEY` in `.env` or any `EXPO_PUBLIC_*` variable — configure it only as a Cloudflare Worker secret (`wrangler secret put UNSPLASH_ACCESS_KEY`).
- If `EXPO_PUBLIC_IMAGE_PROXY_URL` is omitted, the app runs seamlessly using curated photographs, flags, and the neutral travel fallback.

---

## Running the Application

```bash
# Start Expo dev server
npx expo start

# Or clear Metro cache after updating .env
npx expo start --clear
```

Open in **Expo Go** on Android/iOS or an emulator. Sign in with DummyJSON demo credentials:
- **Username:** `emilys`
- **Password:** `emilyspass`

---

## Running Tests & Quality Checks

```bash
# TypeScript strict typecheck
npx tsc --noEmit

# Expo ESLint check
npx expo lint

# Jest automated test suite (42 tests, offline / mocked)
npm test -- --runInBand

# Build an installable Android APK via EAS Build
npx eas-cli@latest build --platform android --profile preview
```

---

## Key Decisions

1. **Selecting `apicountries.com` instead of `restcountries.com/v3.1`**:
   During live device testing, `https://restcountries.com/v3.1/all` returned a deprecation payload (`countries.version_deprecated`) because REST Countries retired its open v1–v4 endpoints in favour of a keyed v5 API. Rather than requiring every reviewer to register a paid/keyed countries API key or falling back to hardcoded sample data, the service was pointed to `https://www.apicountries.com` — a keyless, live REST Countries–compatible API returning all ~250 countries with full ISO codes, capitals, regions, currencies, languages, time zones, and borders.
2. **Redux Toolkit with `createListenerMiddleware` for State & Persistence**:
   Redux Toolkit was chosen over plain Context API or Zustand because Passport manages four interrelated domains (`auth`, `countries`, `favourites`, `theme`) with async thunks, memoized cross-slice selectors (e.g., `selectFavouriteCountries` joining `favourites.ids` with `countries.items`), and automatic persistence. Using `createListenerMiddleware` in `store.ts` keeps `AsyncStorage` writes completely out of UI components.
3. **Proxying Unsplash through a Cloudflare Worker**:
   Calling `api.unsplash.com` directly from a React Native bundle would expose `UNSPLASH_ACCESS_KEY` inside the client JavaScript bundle and quickly exhaust Unsplash's 50 req/hour Demo limit across scrolling users. A lightweight Cloudflare Worker keeps the secret strictly server-side, enforces per-IP rate limits, normalizes the response payload, and caches results at Cloudflare's edge for 24 hours.
4. **Client-Side Pagination on `FlatList` for Infinite Scroll**:
   Because the countries endpoint does not offer server-side page cursors, client-side slicing (`visibleCount` in `countriesSlice`) paired with `FlatList` virtualization (`numColumns={2}`, `React.memo` on `CountryCard`, `onEndReached`, `RefreshControl`) delivers authentic infinite-scroll UX without inventing unsupported query parameters or mounting 250 cards at once.
