# AI Usage Disclosure — Passport (IN3210 Assignment 2)

This document records how AI tools were used during the development of the **Passport** React Native application, what was reviewed and tested by the developer, and concrete cases where AI-generated code or assumptions had to be corrected.

---

## AI Tools Used

- **Antigravity (Google Deepmind coding assistant)** — used interactively inside the workspace for scaffolding components, Redux slices, API services, Cloudflare Worker proxy code, Jest unit tests, and documentation, as well as inspecting Figma design frames via the Figma MCP plugin.

---

## Tasks Assisted by AI

- Translating Figma Light Mode and Dark Mode ("Forest after dusk") design frames into semantic theme tokens (`src/theme/themes.ts`) and reusable UI components (`src/components/`).
- Scaffolding the four Redux Toolkit slices (`authSlice`, `countriesSlice`, `favouritesSlice`, `themeSlice`) and `createListenerMiddleware` persistence wiring.
- Implementing the `apicountries.com` service, DummyJSON auth service, `expo-secure-store` / `AsyncStorage` wrappers, and the standalone Cloudflare Worker Unsplash proxy (`workers/unsplash-image-proxy/`).
- Writing offline Jest unit test suites (`__tests__/*.test.ts`) and QA/traceability documentation.

---

## Developer Review, Testing & Steering

- The developer supplied the Figma design file (`Passport — Mobile App` and `Passport — Dark Mode`), reviewed each phase sequentially, and tested builds on a **real Android device** via Expo Go.
- Real-device testing by the developer drove multiple bug fixes and architectural decisions (including switching from Pexels to Unsplash, restoring the editorial profile portrait over DummyJSON's cartoon avatar, and configuring `.gitignore` / Cloudflare Worker deployment).

---

## Concrete Examples Where AI Output Was Corrected

1. **Country Details Hero Image Overflow on Real Android Device (`CountryDetailsScreen.tsx`)**:
   - *Initial AI implementation*: Used `StyleSheet.absoluteFill` on `<Image>` inside a `hero` container without `overflow: 'hidden'` or explicit bounds. On Android, the high-resolution PNG bled vertically behind the entire country information section, making dark green headings unreadable over the photograph.
   - *Correction*: Caught by the developer testing Sri Lanka on a real Android device; fixed by adding `overflow: 'hidden'` to `styles.hero`, explicit edge-to-edge bounds, a subtle top scrim (`colors.imageScrim`), and an explicit `colors.backgroundPrimary` background on the information body.

2. **Country Details Hero Right-Side Width Gap (`CountryDetailsScreen.tsx`)**:
   - *Initial AI implementation*: Kept `paddingHorizontal: layout.screenHorizontal` (`24px` each side) on `styles.hero` while giving `styles.heroImage` `position: 'absolute', left: 0, width: '100%'`. In React Native's Yoga engine, `width: '100%'` on an absolute child resolves to the parent's inner content box (`screenWidth - 48px`), creating a visible empty gap on the right side.
   - *Correction*: Caught via an Android device screenshot from the developer; fixed by removing padding from `styles.hero`, positioning `styles.heroImage` with `top: 0, right: 0, bottom: 0, left: 0`, and moving padding onto `styles.heroControls`.

3. **REST Countries v3.1 Deprecation (`countriesApi.ts`)**:
   - *Initial AI implementation*: Integrated `https://restcountries.com/v3.1/all?fields=...`, which returned HTTP `200` with a JSON deprecation error (`countries.version_deprecated`) instead of an array, resulting in an empty Explore screen.
   - *Correction*: When the developer reported that the home screen was not loading country data, inspecting the live response body revealed the deprecation; migrated to `https://www.apicountries.com` and added an explicit `Array.isArray` guard so non-array error payloads surface a clear error state instead of silently returning `[]`.

4. **Afghanistan Broken Flag URL & Fallback Reuse (`countryImageService.ts`)**:
   - *Initial AI implementation*: Used `login-hero.png` as the fallback image and trusted every API `flags.png` URL directly. On device, Afghanistan displayed the alpine login hero because `apicountries.com` returned a Wikimedia thumbnail URL yielding `HTTP 400`.
   - *Correction*: Caught by the developer noticing Afghanistan's unexpected image; fixed by rewriting broken Wikimedia thumbnail flag URLs to `https://flagcdn.com/w320/{alpha2}.png` (verified `HTTP 200`), introducing a dedicated neutral travel fallback (`country-fallback.jpg`), and evicting runtime-failed cached images.

5. **Expo SDK 58 & React 19 Compatibility Fixes (`App.tsx`, `ExploreScreen.tsx`, `CountryDetailsScreen.tsx`)**:
   - *Initial AI implementation*: Used `StatusBar`'s removed `backgroundColor` prop, `StyleSheet.absoluteFillObject` (removed in RN 0.88 types), and synchronous `setState` inside `useEffect` (flagged by React 19's `react-hooks/set-state-in-effect` ESLint rule).
   - *Correction*: Caught by `npx tsc --noEmit` and `npx expo lint`; updated to `<StatusBar style={...} />`, `StyleSheet.absoluteFill`, and clean async effect / event-handler state updates.
