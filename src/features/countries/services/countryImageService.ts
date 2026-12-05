import {
  COUNTRY_IMAGE_CACHE_TTL_MS,
  loadPersistedCountryImageCache,
  savePersistedCountryImageCache,
  type PersistedCountryImageCache,
} from '../../../storage/countryImageCacheStorage';
import type { CountryImageSource } from '../../../types/country';
import {
  CURATED_COUNTRY_IMAGES,
  DEFAULT_COUNTRY_FALLBACK_IMAGE,
} from '../data/countryImages';
import type {
  CountryImageProxyResponse,
  DynamicPhotoMetadata,
  GetCountryImageOptions,
  ResolvedCountryImage,
  UnsplashPhotoItem,
} from '../types/countryImage';

const ISO_ALPHA_2_REGEX = /^[A-Z]{2}$/;
const FLAG_CDN_BASE = 'https://flagcdn.com/w320';
const IMAGE_FETCH_TIMEOUT_MS = 8000;
const MAX_CONCURRENT_REQUESTS = 3;
const DEFAULT_RATE_LIMIT_COOLDOWN_MS = 60_000;

export const UNSPLASH_UTM_PARAMS =
  'utm_source=passport_travel_app&utm_medium=referral';
export const UNSPLASH_ATTRIBUTION_URL = `https://unsplash.com/?${UNSPLASH_UTM_PARAMS}`;

/**
 * In-memory cache of dynamically retrieved destination photos keyed by ISO alpha-2 code.
 */
const dynamicPhotoCache = new Map<string, DynamicPhotoMetadata>();

/**
 * In-flight request map keyed by ISO alpha-2 code to prevent duplicate simultaneous fetches.
 */
const inFlightRequests = new Map<string, Promise<ResolvedCountryImage>>();

let hasHydratedPersistentCache = false;
let hydrationPromise: Promise<void> | null = null;
let rateLimitedUntil = 0;

// Simple FIFO concurrency limiter to avoid bursting requests during FlatList scrolling.
let activeRequests = 0;
const requestQueue: (() => void)[] = [];

function enqueueRequest<T>(task: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const run = () => {
      activeRequests += 1;
      task()
        .then(resolve, reject)
        .finally(() => {
          activeRequests -= 1;
          const next = requestQueue.shift();
          if (next) {
            next();
          }
        });
    };

    if (activeRequests < MAX_CONCURRENT_REQUESTS) {
      run();
    } else {
      requestQueue.push(run);
    }
  });
}

/**
 * Reads the non-secret backend proxy URL for Unsplash image search.
 * The confidential Unsplash Access Key must live strictly on the backend proxy,
 * never in EXPO_PUBLIC_* variables or committed client code.
 */
export function getImageProxyUrl(): string | null {
  const configured = process.env.EXPO_PUBLIC_IMAGE_PROXY_URL?.trim();
  if (!configured || !isValidRemoteImageUrl(configured)) {
    return null;
  }
  return configured.replace(/\/+$/, '');
}

export function normalizeCountryCode(
  countryCode?: string | null,
): string | null {
  if (typeof countryCode !== 'string') {
    return null;
  }

  const normalized = countryCode.trim().toUpperCase();
  return ISO_ALPHA_2_REGEX.test(normalized) ? normalized : null;
}

export function isValidRemoteImageUrl(url?: string | null): url is string {
  if (typeof url !== 'string') {
    return false;
  }

  const trimmed = url.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
}

export function ensureUnsplashUtmUrl(url?: string | null): string | undefined {
  if (!isValidRemoteImageUrl(url)) {
    return undefined;
  }

  try {
    const parsed = new URL(url.trim());
    if (!parsed.searchParams.has('utm_source')) {
      parsed.searchParams.set('utm_source', 'passport_travel_app');
    }
    if (!parsed.searchParams.has('utm_medium')) {
      parsed.searchParams.set('utm_medium', 'referral');
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function buildCountrySearchQuery(countryName?: string | null): string {
  const cleaned = typeof countryName === 'string' ? countryName.trim() : '';
  if (!cleaned) {
    return '';
  }
  return `${cleaned} travel landscape`;
}

/**
 * Normalizes a country's flag URL.
 * Replaces known-broken Wikimedia Commons thumbnail URLs (such as Afghanistan's
 * HTTP 400 URL) with the reliable `flagcdn.com` PNG for that ISO alpha-2 code.
 */
export function resolveReliableFlagUrl(
  countryCode?: string | null,
  flagImageUrl?: string | null,
): string | null {
  const normalized = normalizeCountryCode(countryCode);
  const trimmedUrl = typeof flagImageUrl === 'string' ? flagImageUrl.trim() : '';

  if (
    normalized &&
    trimmedUrl.includes('upload.wikimedia.org/wikipedia/commons/thumb/')
  ) {
    return `${FLAG_CDN_BASE}/${normalized.toLowerCase()}.png`;
  }

  if (isValidRemoteImageUrl(trimmedUrl)) {
    return trimmedUrl;
  }

  return null;
}

export function hasCuratedCountryImage(countryCode?: string | null): boolean {
  const normalized = normalizeCountryCode(countryCode);
  return normalized !== null && normalized in CURATED_COUNTRY_IMAGES;
}

export function getFallbackCountryImage(): CountryImageSource {
  return DEFAULT_COUNTRY_FALLBACK_IMAGE;
}

export function isRateLimited(now = Date.now()): boolean {
  return now < rateLimitedUntil;
}

function getFreshCachedPhoto(
  normalizedCode: string,
  now = Date.now(),
): DynamicPhotoMetadata | null {
  const cached = dynamicPhotoCache.get(normalizedCode);
  if (!cached) {
    return null;
  }

  if (now - cached.cachedAt >= COUNTRY_IMAGE_CACHE_TTL_MS) {
    dynamicPhotoCache.delete(normalizedCode);
    return null;
  }

  return cached;
}

function persistCacheSnapshot(): void {
  const snapshot: PersistedCountryImageCache = {};
  for (const [code, record] of dynamicPhotoCache.entries()) {
    snapshot[code] = record;
  }
  void savePersistedCountryImageCache(snapshot);
}

async function ensurePersistentCacheHydrated(): Promise<void> {
  if (hasHydratedPersistentCache) {
    return;
  }

  if (!hydrationPromise) {
    hydrationPromise = loadPersistedCountryImageCache()
      .then((persisted) => {
        for (const [code, record] of Object.entries(persisted)) {
          if (!dynamicPhotoCache.has(code)) {
            dynamicPhotoCache.set(code, record);
          }
        }
        hasHydratedPersistentCache = true;
      })
      .finally(() => {
        hydrationPromise = null;
      });
  }

  await hydrationPromise;
}

export function cacheDynamicCountryPhoto(
  countryCode: string,
  metadata: DynamicPhotoMetadata,
): void {
  const normalized = normalizeCountryCode(countryCode);
  if (!normalized) {
    return;
  }
  dynamicPhotoCache.set(normalized, metadata);
  persistCacheSnapshot();
}

export function cacheCountryImage(
  countryCode: string,
  source: CountryImageSource,
): void {
  if (typeof source === 'number') {
    return;
  }
  cacheDynamicCountryPhoto(countryCode, {
    imageUrl: source.uri,
    heroImageUrl: source.uri,
    photographer: 'Unsplash Photographer',
    provider: 'Unsplash',
    cachedAt: Date.now(),
  });
}

export function evictCachedCountryPhoto(countryCode?: string | null): void {
  const normalized = normalizeCountryCode(countryCode);
  if (!normalized) {
    return;
  }

  if (dynamicPhotoCache.delete(normalized)) {
    persistCacheSnapshot();
  }
}

export function clearCountryImageCache(): void {
  dynamicPhotoCache.clear();
  inFlightRequests.clear();
  hasHydratedPersistentCache = false;
  hydrationPromise = null;
  rateLimitedUntil = 0;
  activeRequests = 0;
  requestQueue.length = 0;
}

function parseUnsplashPhoto(
  photo: UnsplashPhotoItem | undefined,
  countryName: string,
): DynamicPhotoMetadata | null {
  if (!photo?.urls) {
    return null;
  }

  const cardUrl = photo.urls.small ?? photo.urls.regular ?? '';
  const heroUrl = photo.urls.regular ?? photo.urls.small ?? '';

  if (!isValidRemoteImageUrl(cardUrl)) {
    return null;
  }

  return {
    imageUrl: cardUrl,
    heroImageUrl: isValidRemoteImageUrl(heroUrl) ? heroUrl : cardUrl,
    photographer: photo.user?.name?.trim() || 'Unsplash Photographer',
    photographerUrl: ensureUnsplashUtmUrl(photo.user?.links?.html),
    photoPageUrl: ensureUnsplashUtmUrl(photo.links?.html),
    provider: 'Unsplash',
    alt:
      photo.alt_description?.trim() ||
      photo.description?.trim() ||
      `${countryName} travel destination`,
    cachedAt: Date.now(),
  };
}

function parseProxyResponse(
  data: CountryImageProxyResponse,
  countryName: string,
): DynamicPhotoMetadata | null {
  if (Array.isArray(data.results)) {
    return parseUnsplashPhoto(data.results[0], countryName);
  }

  if (isValidRemoteImageUrl(data.imageUrl)) {
    return {
      imageUrl: data.imageUrl,
      heroImageUrl: isValidRemoteImageUrl(data.heroImageUrl)
        ? data.heroImageUrl
        : data.imageUrl,
      photographer: data.photographer?.trim() || 'Unsplash Photographer',
      photographerUrl: ensureUnsplashUtmUrl(data.photographerUrl),
      photoPageUrl: ensureUnsplashUtmUrl(data.photoPageUrl),
      provider: 'Unsplash',
      alt: data.alt?.trim() || `${countryName} travel destination`,
      cachedAt: Date.now(),
    };
  }

  return null;
}

async function fetchFromImageProxy(
  proxyBaseUrl: string,
  countryName: string,
): Promise<DynamicPhotoMetadata | null> {
  if (isRateLimited()) {
    return null;
  }

  const query = buildCountrySearchQuery(countryName);
  if (!query) {
    return null;
  }

  const separator = proxyBaseUrl.includes('?') ? '&' : '?';
  const url = `${proxyBaseUrl}${separator}query=${encodeURIComponent(
    query,
  )}&orientation=landscape&per_page=1`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), IMAGE_FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
    });

    if (response.status === 429) {
      const retryAfterHeader = response.headers?.get?.('retry-after');
      const retrySeconds = retryAfterHeader ? Number(retryAfterHeader) : NaN;
      const cooldownMs =
        Number.isFinite(retrySeconds) && retrySeconds > 0
          ? retrySeconds * 1000
          : DEFAULT_RATE_LIMIT_COOLDOWN_MS;
      rateLimitedUntil = Date.now() + cooldownMs;
      return null;
    }

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as CountryImageProxyResponse;
    return parseProxyResponse(data, countryName);
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

function buildFallbackChain(
  curatedSource: CountryImageSource | null,
  flagSource: CountryImageSource | null,
): CountryImageSource[] {
  const chain: CountryImageSource[] = [];
  if (curatedSource) {
    chain.push(curatedSource);
  }
  if (flagSource) {
    chain.push(flagSource);
  }
  chain.push(DEFAULT_COUNTRY_FALLBACK_IMAGE);
  return chain;
}

function buildResolvedFromDynamic(
  photo: DynamicPhotoMetadata,
  origin: 'dynamic' | 'cached',
  curatedSource: CountryImageSource | null,
  flagSource: CountryImageSource | null,
  variant: 'card' | 'hero',
  label: string,
): ResolvedCountryImage {
  const chosenUrl =
    variant === 'hero' && photo.heroImageUrl
      ? photo.heroImageUrl
      : photo.imageUrl;

  return {
    source: { uri: chosenUrl },
    fallbackSource: DEFAULT_COUNTRY_FALLBACK_IMAGE,
    fallbackChain: buildFallbackChain(curatedSource, flagSource),
    origin,
    alt: photo.alt || `${label} travel destination`,
    photographer: photo.photographer,
    photographerUrl: photo.photographerUrl,
    photoPageUrl: photo.photoPageUrl,
    provider: photo.provider,
  };
}

/**
 * Returns the image source at a given runtime fallback step (0 = primary,
 * 1..N = entries in `fallbackChain`). Clamps to the final neutral fallback so
 * repeated `onError` callbacks can never trigger an infinite loop.
 */
export function getImageSourceAtStep(
  resolved: ResolvedCountryImage,
  step: number,
): CountryImageSource {
  if (step <= 0) {
    return resolved.source;
  }

  const index = Math.min(step - 1, resolved.fallbackChain.length - 1);
  if (index < 0) {
    return resolved.fallbackSource;
  }

  return resolved.fallbackChain[index];
}

/**
 * Synchronously resolves the best immediately available image for a country
 * without triggering network requests:
 * 1. Cached dynamic destination photograph (if in memory & not expired)
 * 2. Curated destination photograph (local fallback)
 * 3. Reliable country flag PNG
 * 4. Dedicated neutral travel fallback
 */
export function getCountryImage(
  countryCode?: string | null,
  options?: GetCountryImageOptions,
): ResolvedCountryImage {
  const normalized = normalizeCountryCode(countryCode);
  const label = options?.countryName?.trim() || 'Destination';
  const variant = options?.variant ?? 'card';

  const reliableFlagUrl = resolveReliableFlagUrl(
    normalized,
    options?.flagImageUrl,
  );
  const flagSource: CountryImageSource | null = reliableFlagUrl
    ? { uri: reliableFlagUrl }
    : null;
  const curated = normalized ? CURATED_COUNTRY_IMAGES[normalized] : undefined;
  const curatedSource = curated?.source ?? null;

  if (normalized) {
    const cached = getFreshCachedPhoto(normalized);
    if (cached) {
      return buildResolvedFromDynamic(
        cached,
        'cached',
        curatedSource,
        flagSource,
        variant,
        label,
      );
    }

    if (curated) {
      return {
        source: curated.source,
        fallbackSource: DEFAULT_COUNTRY_FALLBACK_IMAGE,
        fallbackChain: buildFallbackChain(null, flagSource),
        origin: 'curated',
        alt: curated.alt,
      };
    }
  }

  if (flagSource) {
    return {
      source: flagSource,
      fallbackSource: DEFAULT_COUNTRY_FALLBACK_IMAGE,
      fallbackChain: [DEFAULT_COUNTRY_FALLBACK_IMAGE],
      origin: 'flag',
      alt: `Flag of ${label}`,
    };
  }

  return {
    source: DEFAULT_COUNTRY_FALLBACK_IMAGE,
    fallbackSource: DEFAULT_COUNTRY_FALLBACK_IMAGE,
    fallbackChain: [],
    origin: 'fallback',
    alt: `${label} travel landscape`,
  };
}

/**
 * Asynchronously resolves a country's destination photograph using the full
 * priority chain:
 * 1. Dynamically retrieved Unsplash photograph (via configured proxy)
 * 2. Existing cached destination photograph (memory or persistent AsyncStorage)
 * 3. Curated destination photograph (local fallback)
 * 4. Valid country flag PNG
 * 5. Dedicated neutral travel fallback
 *
 * Deduplicates simultaneous requests for the same country code and limits
 * concurrent proxy requests.
 */
export async function resolveCountryImageAsync(
  countryCode?: string | null,
  countryName?: string | null,
  options?: Omit<GetCountryImageOptions, 'countryName'>,
): Promise<ResolvedCountryImage> {
  const normalized = normalizeCountryCode(countryCode);
  const label = countryName?.trim() || 'Destination';
  const variant = options?.variant ?? 'card';
  const fullOptions: GetCountryImageOptions = {
    flagImageUrl: options?.flagImageUrl,
    countryName: label,
    variant,
  };

  if (!normalized) {
    return getCountryImage(countryCode, fullOptions);
  }

  await ensurePersistentCacheHydrated();

  const existingCached = getFreshCachedPhoto(normalized);
  if (existingCached) {
    const reliableFlagUrl = resolveReliableFlagUrl(
      normalized,
      options?.flagImageUrl,
    );
    const curatedSource = CURATED_COUNTRY_IMAGES[normalized]?.source ?? null;
    return buildResolvedFromDynamic(
      existingCached,
      'cached',
      curatedSource,
      reliableFlagUrl ? { uri: reliableFlagUrl } : null,
      variant,
      label,
    );
  }

  const proxyBaseUrl = getImageProxyUrl();
  if (!proxyBaseUrl || !countryName?.trim()) {
    return getCountryImage(normalized, fullOptions);
  }

  const existingInFlight = inFlightRequests.get(normalized);
  if (existingInFlight) {
    const sharedResult = await existingInFlight;
    const cachedAfter = getFreshCachedPhoto(normalized);
    if (cachedAfter) {
      const reliableFlagUrl = resolveReliableFlagUrl(
        normalized,
        options?.flagImageUrl,
      );
      const curatedSource = CURATED_COUNTRY_IMAGES[normalized]?.source ?? null;
      return buildResolvedFromDynamic(
        cachedAfter,
        sharedResult.origin === 'dynamic' ? 'dynamic' : 'cached',
        curatedSource,
        reliableFlagUrl ? { uri: reliableFlagUrl } : null,
        variant,
        label,
      );
    }
    return sharedResult;
  }

  const requestPromise = enqueueRequest(async (): Promise<ResolvedCountryImage> => {
    const dynamicPhoto = await fetchFromImageProxy(proxyBaseUrl, label);
    if (dynamicPhoto) {
      cacheDynamicCountryPhoto(normalized, dynamicPhoto);
      const reliableFlagUrl = resolveReliableFlagUrl(
        normalized,
        options?.flagImageUrl,
      );
      const curatedSource = CURATED_COUNTRY_IMAGES[normalized]?.source ?? null;
      return buildResolvedFromDynamic(
        dynamicPhoto,
        'dynamic',
        curatedSource,
        reliableFlagUrl ? { uri: reliableFlagUrl } : null,
        variant,
        label,
      );
    }

    return getCountryImage(normalized, fullOptions);
  }).finally(() => {
    inFlightRequests.delete(normalized);
  });

  inFlightRequests.set(normalized, requestPromise);
  return requestPromise;
}
