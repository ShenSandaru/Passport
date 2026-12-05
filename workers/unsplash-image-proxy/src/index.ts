const UNSPLASH_SEARCH_URL = 'https://api.unsplash.com/search/photos';
const UNSPLASH_UTM_SOURCE = 'passport_travel_app';
const UNSPLASH_UTM_MEDIUM = 'referral';
const MIN_QUERY_LENGTH = 2;
const MAX_QUERY_LENGTH = 100;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 40;
const CACHE_TTL_FOUND_SECONDS = 86_400; // 24 hours
const CACHE_TTL_EMPTY_SECONDS = 3_600; // 1 hour

export interface WorkerEnv {
  UNSPLASH_ACCESS_KEY?: string;
}

export interface WorkerExecutionContext {
  waitUntil: (promise: Promise<unknown>) => void;
}

interface UnsplashPhoto {
  alt_description?: string | null;
  description?: string | null;
  urls?: {
    small?: string;
    regular?: string;
  };
  links?: {
    html?: string;
  };
  user?: {
    name?: string;
    links?: {
      html?: string;
    };
  };
}

interface UnsplashSearchApiResponse {
  results?: UnsplashPhoto[];
}

export interface NormalizedUnsplashProxyResponse {
  imageUrl: string;
  heroImageUrl: string;
  photographer: string;
  photographerUrl?: string;
  photoPageUrl?: string;
  alt?: string;
  provider: 'Unsplash';
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const ipRateLimits = new Map<string, RateLimitBucket>();

export function resetWorkerRateLimits(): void {
  ipRateLimits.clear();
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

/**
 * Appends required Unsplash attribution referral query parameters.
 */
export function appendUnsplashUtm(rawUrl?: string): string | undefined {
  if (!rawUrl) {
    return undefined;
  }

  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.set('utm_source', UNSPLASH_UTM_SOURCE);
    parsed.searchParams.set('utm_medium', UNSPLASH_UTM_MEDIUM);
    return parsed.toString();
  } catch {
    return undefined;
  }
}

/**
 * Sanitizes and validates the `query` parameter.
 * Strips control characters, collapses whitespace, and enforces safe length bounds.
 */
export function sanitizeSearchQuery(rawQuery: string | null): string | null {
  if (!rawQuery) {
    return null;
  }

  const cleaned = rawQuery
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (
    cleaned.length < MIN_QUERY_LENGTH ||
    cleaned.length > MAX_QUERY_LENGTH
  ) {
    return null;
  }

  return cleaned;
}

function checkRateLimit(
  clientKey: string,
  now = Date.now(),
): { allowed: boolean; retryAfterSeconds: number } {
  const existing = ipRateLimits.get(clientKey);
  if (!existing || now >= existing.resetAt) {
    ipRateLimits.set(clientKey, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

function getEdgeCache():
  | {
      match: (req: Request) => Promise<Response | undefined>;
      put: (req: Request, res: Response) => Promise<void>;
    }
  | null {
  const maybeCaches = (
    globalThis as unknown as {
      caches?: {
        default?: {
          match: (req: Request) => Promise<Response | undefined>;
          put: (req: Request, res: Response) => Promise<void>;
        };
      };
    }
  ).caches;

  return maybeCaches?.default ?? null;
}

function normalizeUnsplashPhoto(
  photo: UnsplashPhoto | undefined,
  query: string,
): NormalizedUnsplashProxyResponse | null {
  if (!photo?.urls) {
    return null;
  }

  // Hotlink Unsplash CDN URLs directly without downloading or rehosting:
  // `urls.small` for country cards, `urls.regular` for country detail heroes.
  const imageUrl = photo.urls.small ?? photo.urls.regular ?? '';
  const heroImageUrl = photo.urls.regular ?? photo.urls.small ?? '';

  if (!imageUrl || !heroImageUrl) {
    return null;
  }

  return {
    imageUrl,
    heroImageUrl,
    photographer: photo.user?.name?.trim() || 'Unsplash Photographer',
    photographerUrl: appendUnsplashUtm(photo.user?.links?.html),
    photoPageUrl: appendUnsplashUtm(photo.links?.html),
    alt:
      photo.alt_description?.trim() ||
      photo.description?.trim() ||
      query,
    provider: 'Unsplash',
  };
}

export async function handleSearchRequest(
  request: Request,
  env: WorkerEnv,
  ctx?: WorkerExecutionContext,
): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed. Use GET.' }, 405);
  }

  const url = new URL(request.url);
  if (url.pathname !== '/search') {
    return jsonResponse({ error: 'Not found. Use GET /search?query=...' }, 404);
  }

  const query = sanitizeSearchQuery(url.searchParams.get('query'));
  if (!query) {
    return jsonResponse(
      {
        error: `Invalid or missing query parameter (expected ${MIN_QUERY_LENGTH}–${MAX_QUERY_LENGTH} characters).`,
      },
      400,
    );
  }

  const clientIp =
    request.headers.get('CF-Connecting-IP') ??
    request.headers.get('X-Forwarded-For') ??
    'anonymous';
  const rateLimit = checkRateLimit(clientIp);
  if (!rateLimit.allowed) {
    return jsonResponse(
      { error: 'Too many requests. Please slow down and try again.' },
      429,
      { 'Retry-After': String(rateLimit.retryAfterSeconds) },
    );
  }

  const accessKey = env.UNSPLASH_ACCESS_KEY?.trim();
  if (!accessKey) {
    return jsonResponse(
      { error: 'Image proxy is not configured with an Unsplash access key.' },
      503,
    );
  }

  const cacheKeyUrl = new URL(url.origin + '/search');
  cacheKeyUrl.searchParams.set('query', query.toLowerCase());
  const cacheKey = new Request(cacheKeyUrl.toString(), { method: 'GET' });
  const edgeCache = getEdgeCache();

  if (edgeCache) {
    try {
      const cached = await edgeCache.match(cacheKey);
      if (cached) {
        return cached;
      }
    } catch {
      // Proceed to upstream if edge cache lookup fails.
    }
  }

  const unsplashUrl = new URL(UNSPLASH_SEARCH_URL);
  unsplashUrl.searchParams.set('query', query);
  unsplashUrl.searchParams.set('orientation', 'landscape');
  unsplashUrl.searchParams.set('per_page', '1');

  let upstream: Response;
  try {
    upstream = await fetch(unsplashUrl.toString(), {
      method: 'GET',
      headers: {
        Authorization: `Client-ID ${accessKey}`,
        'Accept-Version': 'v1',
      },
    });
  } catch {
    return jsonResponse(
      { error: 'Unable to reach Unsplash API. Please try again later.' },
      502,
    );
  }

  if (upstream.status === 429 || upstream.status === 403) {
    const remaining = upstream.headers.get('x-ratelimit-remaining');
    if (upstream.status === 429 || remaining === '0') {
      const retryAfter = upstream.headers.get('retry-after') ?? '60';
      return jsonResponse(
        { error: 'Upstream Unsplash rate limit exceeded.' },
        429,
        { 'Retry-After': retryAfter },
      );
    }

    return jsonResponse(
      { error: 'Upstream Unsplash authentication failed.' },
      502,
    );
  }

  if (upstream.status === 401) {
    return jsonResponse(
      { error: 'Upstream Unsplash authentication failed.' },
      502,
    );
  }

  if (!upstream.ok) {
    return jsonResponse(
      { error: 'Upstream Unsplash service returned an error.' },
      502,
    );
  }

  let data: UnsplashSearchApiResponse;
  try {
    data = (await upstream.json()) as UnsplashSearchApiResponse;
  } catch {
    return jsonResponse({ error: 'Invalid response from Unsplash API.' }, 502);
  }

  const normalized = normalizeUnsplashPhoto(data.results?.[0], query);
  const response = normalized
    ? jsonResponse(normalized, 200, {
        'Cache-Control': `public, max-age=${CACHE_TTL_FOUND_SECONDS}`,
      })
    : jsonResponse({ results: [] }, 200, {
        'Cache-Control': `public, max-age=${CACHE_TTL_EMPTY_SECONDS}`,
      });

  if (edgeCache) {
    const cachePromise = edgeCache.put(cacheKey, response.clone()).catch(() => {
      // Ignore edge cache write failures so valid responses still succeed.
    });
    if (ctx?.waitUntil) {
      ctx.waitUntil(cachePromise);
    } else {
      await cachePromise;
    }
  }

  return response;
}

const worker = {
  fetch(
    request: Request,
    env: WorkerEnv,
    ctx: WorkerExecutionContext,
  ): Promise<Response> {
    return handleSearchRequest(request, env, ctx);
  },
};

export default worker;
