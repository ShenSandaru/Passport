# Passport — 3-Minute Demo Video Script

**Target duration:** Maximum 3 minutes total (Part 1: ~1 minute live app demo · Part 2: ~2 minutes technical walkthrough).

---

## Part 1 — Live Application Demonstration (~1:00)

**[0:00–0:15] Login & Validation**
- Start on the **Login** screen on Android (Expo Go).
- Briefly tap **Sign In** with empty fields to show inline validation errors, then enter DummyJSON credentials (`emilys` / `emilyspass`) and tap **Sign In**.
- Narrate: *"Passport authenticates against DummyJSON, verifies the token via `/auth/me`, stores the access token in Expo SecureStore, and transitions automatically into the main app."*

**[0:15–0:35] Explore, Infinite Scroll, Search & Filters**
- On **Explore**, scroll down smoothly through the initial 20 countries until the `"Discovering more countries..."` footer loads the next 20 countries (demonstrating **Infinite Scroll**).
- Pull down from the top to briefly show **Pull-to-Refresh**.
- Tap a region chip (e.g., **Asia** or **Europe**) and type a country name in the search bar (e.g., `Japan` or `Albania`) to show dynamic filtering and Unsplash photography.

**[0:35–0:48] Country Details & Favourites**
- Tap a country card to open **Country Details** (point out the full-bleed hero image, Unsplash photographer attribution link, flag/region header, "At a glance" facts, and border countries).
- Tap the **Save to Favourites** button (or heart icon), then open the **Favourites** tab to show the updated wishlist count and saved card.

**[0:48–1:00] Persistence Across App Restart & Dark Mode**
- Open the **Profile** tab and toggle **Theme preference** to **Dark** to show instant Figma Dark Mode switching.
- Force-close (kill) Expo Go / the app and relaunch it.
- Point out `"Restoring your session..."` loading directly back into **Explore** (session restored from SecureStore, Dark Mode restored from AsyncStorage), then open **Favourites** to confirm the saved country persisted.

---

## Part 2 — Technical Walkthrough (~2:00)

**[1:00–1:15] Stack & Project Structure**
- Show `package.json` and the `src/` folder tree (`app/`, `components/`, `features/`, `navigation/`, `storage/`, `theme/`).
- Narrate: *"Passport is built with Expo SDK 58, React Native, TypeScript in strict mode, Redux Toolkit, React Navigation, and Feather icons, organized by feature."*

**[1:15–1:35] Navigation Architecture**
- Open `App.tsx`, `src/navigation/RootNavigator.tsx`, `src/navigation/MainNavigator.tsx`, and `src/navigation/mainTypes.ts`.
- Highlight: `App.tsx` loads Playfair Display & Inter fonts and hydrates theme, auth session, and favourites before rendering; `RootNavigator` switches between `AuthNavigator` and `MainNavigator` based on Redux `isAuthenticated`; `MainStackParamList` passes only `{ countryId: string }` to `CountryDetails`.

**[1:35–2:00] Redux Toolkit & Persistence**
- Open `src/app/store.ts` and `src/features/favourites/favouritesSlice.ts`.
- Highlight: 4 slices (`auth`, `countries`, `favourites`, `theme`), `createAsyncThunk` for async API/storage work, memoized `createSelector` queries, and `createListenerMiddleware` automatically saving favourites and theme to `AsyncStorage` without storage code in UI screens.
- Briefly show `src/storage/secureStorage.ts` (token in `expo-secure-store`, never `AsyncStorage`).

**[2:00–2:25] API Layer & Unsplash Cloudflare Worker**
- Open `src/features/countries/countriesApi.ts` and `workers/unsplash-image-proxy/src/index.ts`.
- Explain: `apicountries.com` provides live keyless country data after `restcountries.com/v3.1` was deprecated; `countryImageService.ts` + the Cloudflare Worker fetch landscape Unsplash photos using a server-side `UNSPLASH_ACCESS_KEY` secret, with 7-day caching, request deduplication, 429 handling, and UTM attribution.

**[2:25–2:45] Infinite Scroll Implementation (Assigned Twist)**
- Open `src/features/countries/screens/ExploreScreen.tsx` and `src/features/countries/countriesSlice.ts`.
- Highlight: two-column `FlatList` (`numColumns={2}`), `selectVisibleCountries` (20 per page), `onEndReached` guarded by `isLoadingMoreRef` to prevent duplicate loads, `RefreshControl` resetting pagination, ISO-code deduplication, and stale-search protection.

**[2:45–3:00] Testing & Wrap-Up**
- Open `__tests__/countries.test.ts` or show terminal output of `npx tsc --noEmit`, `npx expo lint`, and `npm test -- --runInBand` (7 suites, 41 tests passing offline with mocked APIs and storage).
- Close cleanly.
