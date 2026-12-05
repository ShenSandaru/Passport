# Passport — Manual QA Checklist (Android)

Use this checklist to verify the Passport application on a physical Android device or Android emulator.

## 1. Login & Registration
- [ ] Launch app fresh -> Login screen appears cleanly with Playfair Display / Inter fonts loaded, no layout jump, and dark status bar icons on ivory background.
- [ ] Tap **Sign In** with empty fields -> inline required-field errors appear under both inputs.
- [ ] Enter invalid credentials (e.g. `wrong` / `wrong`) -> loading spinner appears on button, then Figma-styled error banner displays `"Email and password don’t match. Please check your details and try again."`.
- [ ] Toggle the password visibility eye icon -> switches between masked and plain text cleanly.
- [ ] Tap **Create one** -> navigates to Registration screen.
- [ ] Submit Registration with invalid email, `< 8`-character password, and mismatched confirm password -> inline validation errors match Figma copy (`"Please enter a valid email address."`, `"Use at least 8 characters."`, `"Your passwords don’t match."`).
- [ ] Submit valid Registration -> simulated DummyJSON confirmation banner appears explaining that DummyJSON does not persist new accounts.
- [ ] Return to Login and sign in with `emilys` / `emilyspass` -> transitions smoothly into the main bottom-tab navigator (`Explore`).

## 2. Session Restoration
- [ ] While signed in, completely force-close (kill) the app and reopen it.
- [ ] Verify `"Restoring your session..."` loading screen appears immediately (no brief flash of the Login screen).
- [ ] Verify the app opens directly to the `Explore` screen with the authenticated user restored.

## 3. Logout
- [ ] Open the **Profile** tab and verify the logged-in user's name, `@username`, email, avatar, and saved counts.
- [ ] Tap **Log out** -> returns to the Login screen.
- [ ] Force-close and reopen the app -> remains on Login screen (token was removed from SecureStore).
- [ ] Sign back in -> previously saved favourites are still preserved.

## 4. Explore Screen
- [ ] Verify greeting header, circular profile avatar (tapping navigates to Profile), search input, `"Discover the World"` featured banner, horizontal region chips, and two-column country grid.
- [ ] Verify curated photography renders for Japan, Switzerland, Italy, Sri Lanka, Australia, and Canada, and flag imagery renders cleanly for other countries.
- [ ] Verify long country names and capitals truncate cleanly with ellipsis without breaking two-column card heights.

## 5. Infinite Scrolling
- [ ] Scroll down through the initial 20 countries -> `"Discovering more countries..."` footer indicator appears briefly and loads the next 20 countries smoothly.
- [ ] Continue scrolling until all countries in the current filter are loaded -> loading stops and `"A world well explored"` end-of-list footer appears.
- [ ] Verify no duplicate country cards appear.

## 6. Search & Region Filters
- [ ] Type a country name (e.g. `Japan` or `Sri`) -> debounced search displays matching countries cleanly without dismissing the keyboard.
- [ ] Type a non-existent name (e.g. `zzzzzz`) -> `"No countries found."` empty state appears with **Clear search** button; tapping **Clear search** restores the full list.
- [ ] Tap region chips (`Africa`, `Americas`, `Asia`, `Europe`, `Oceania`, `All`) -> list filters immediately and resets pagination to the first page.

## 7. Pull-to-Refresh
- [ ] Pull down from the top of the Explore list -> Android refresh spinner appears (only one loading indicator visible, not two).
- [ ] Verify active search query and selected region filter are preserved after refresh completes.

## 8. Country Details
- [ ] Tap any country card (including Sri Lanka and a country with land borders such as Switzerland or Italy).
- [ ] Verify hero photograph is strictly clipped to the top `274px` and NEVER bleeds behind the country name, official name, About section, or At a glance cards.
- [ ] Verify all text has strong contrast on the warm ivory background and all fact cards (capital, population, area, currency, languages, time zone) render cleanly.
- [ ] Scroll to the bottom -> Border countries (or island note + Across the sea) are fully visible above the sticky **Save to Favourites** button without overlap.
- [ ] Toggle the heart button (top-right or sticky bottom button) -> state updates immediately and stays synced on Explore and Favourites.

## 9. Favourites Persistence
- [ ] Add and remove favourites from Explore, Country Details, and Favourites.
- [ ] Force-close and reopen the app -> exact favourite list is restored from AsyncStorage.
- [ ] Remove all favourites -> `"Your journey starts here"` empty wishlist state appears with **Explore Countries** button; force-close and reopen -> wishlist remains empty (`0` saved).

## 10. Profile
- [ ] Verify saved countries count and regions explored count update live when favourites change.
- [ ] Tap **Theme preference** -> toggles between `Light` and `Dark` label cleanly.
- [ ] Verify **About Passport** shows `1.0.0`.

## 11. Network Failure Handling
- [ ] Enable Airplane Mode and trigger pull-to-refresh on Explore -> `"A little detour"` error state appears with **Retry** button.
- [ ] Disable Airplane Mode and tap **Retry** -> countries load cleanly.
- [ ] Enable Airplane Mode on Login screen and tap **Sign In** -> friendly connection error banner displays after timeout/failure without crashing.
- [ ] Enable Airplane Mode while signed in, force-close, and reopen -> session restoration times out safely (~8s) and falls back to Login without hanging indefinitely.
