import worker, {
  appendUnsplashUtm,
  handleSearchRequest,
  resetWorkerRateLimits,
  sanitizeSearchQuery,
} from '../workers/unsplash-image-proxy/src/index';

function makeMockUpstream(
  body: unknown,
  status = 200,
  headers?: Record<string, string>,
): Promise<Response> {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (key: string) => headers?.[key.toLowerCase()] ?? null,
    },
    json: () => Promise.resolve(body),
  } as unknown as Response);
}

function makeRequest(
  path: string,
  options?: { method?: string; ip?: string },
): Request {
  const headers = new Headers();
  if (options?.ip) {
    headers.set('CF-Connecting-IP', options.ip);
  }
  return new Request(`https://passport-unsplash-proxy.workers.dev${path}`, {
    method: options?.method ?? 'GET',
    headers,
  });
}

describe('Unsplash Cloudflare Worker proxy', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    resetWorkerRateLimits();
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it('validates and sanitizes query parameters and appends Unsplash UTM parameters', async () => {
    expect(sanitizeSearchQuery('  Japan\n\ttravel   landscape  ')).toBe(
      'Japan travel landscape',
    );
    expect(sanitizeSearchQuery('a')).toBeNull();
    expect(sanitizeSearchQuery('a'.repeat(101))).toBeNull();
    expect(sanitizeSearchQuery(null)).toBeNull();

    expect(appendUnsplashUtm('https://unsplash.com/@haruto')).toBe(
      'https://unsplash.com/@haruto?utm_source=passport_travel_app&utm_medium=referral',
    );

    const missingQuery = await handleSearchRequest(makeRequest('/search'), {
      UNSPLASH_ACCESS_KEY: 'secret-access-key',
    });
    expect(missingQuery.status).toBe(400);

    const wrongPath = await handleSearchRequest(
      makeRequest('/unknown?query=Japan'),
      { UNSPLASH_ACCESS_KEY: 'secret-access-key' },
    );
    expect(wrongPath.status).toBe(404);

    const wrongMethod = await handleSearchRequest(
      makeRequest('/search?query=Japan', { method: 'POST' }),
      { UNSPLASH_ACCESS_KEY: 'secret-access-key' },
    );
    expect(wrongMethod.status).toBe(405);
  });

  it('returns 503 when UNSPLASH_ACCESS_KEY secret is missing', async () => {
    const response = await handleSearchRequest(
      makeRequest('/search?query=Japan%20travel%20landscape'),
      {},
    );

    expect(response.status).toBe(503);
    const json = (await response.json()) as { error: string };
    expect(json.error).toContain('Unsplash access key');
  });

  it('forwards search to Unsplash, selects small/regular URLs, adds UTM attribution, and never leaks the access key', async () => {
    const fetchMock = jest.fn().mockImplementationOnce(() =>
      makeMockUpstream({
        results: [
          {
            alt_description: 'Mount Fuji at golden hour',
            urls: {
              small: 'https://images.unsplash.com/photo-123?w=400',
              regular: 'https://images.unsplash.com/photo-123?w=1080',
            },
            links: {
              html: 'https://unsplash.com/photos/mount-fuji-123',
            },
            user: {
              name: 'Haruto Sato',
              links: {
                html: 'https://unsplash.com/@haruto',
              },
            },
          },
        ],
      }),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const response = await worker.fetch(
      makeRequest('/search?query=Japan%20travel%20landscape'),
      { UNSPLASH_ACCESS_KEY: 'super-secret-unsplash-key' },
      { waitUntil: jest.fn() },
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toContain('max-age=86400');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [calledUrl, calledInit] = fetchMock.mock.calls[0] as [
      string,
      { headers: Record<string, string> },
    ];
    expect(calledUrl).toContain('https://api.unsplash.com/search/photos');
    expect(calledUrl).toContain('query=Japan+travel+landscape');
    expect(calledUrl).toContain('orientation=landscape');
    expect(calledUrl).toContain('per_page=1');
    expect(calledInit.headers.Authorization).toBe(
      'Client-ID super-secret-unsplash-key',
    );

    const bodyText = await response.text();
    expect(bodyText).not.toContain('super-secret-unsplash-key');

    const json = JSON.parse(bodyText) as Record<string, unknown>;
    expect(json).toEqual({
      imageUrl: 'https://images.unsplash.com/photo-123?w=400',
      heroImageUrl: 'https://images.unsplash.com/photo-123?w=1080',
      photographer: 'Haruto Sato',
      photographerUrl:
        'https://unsplash.com/@haruto?utm_source=passport_travel_app&utm_medium=referral',
      photoPageUrl:
        'https://unsplash.com/photos/mount-fuji-123?utm_source=passport_travel_app&utm_medium=referral',
      alt: 'Mount Fuji at golden hour',
      provider: 'Unsplash',
    });
  });

  it('returns empty results array when Unsplash has no matches', async () => {
    globalThis.fetch = jest
      .fn()
      .mockImplementationOnce(() =>
        makeMockUpstream({ results: [] }),
      ) as unknown as typeof fetch;

    const response = await handleSearchRequest(
      makeRequest('/search?query=UnknownPlace%20travel%20landscape'),
      { UNSPLASH_ACCESS_KEY: 'secret-key' },
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ results: [] });
  });

  it('handles upstream Unsplash HTTP errors and network failures with 502', async () => {
    globalThis.fetch = jest
      .fn()
      .mockImplementationOnce(() => makeMockUpstream({}, 500))
      .mockImplementationOnce(() => makeMockUpstream({}, 401))
      .mockRejectedValueOnce(
        new Error('Network failure'),
      ) as unknown as typeof fetch;

    const serverError = await handleSearchRequest(
      makeRequest('/search?query=Japan%20travel', { ip: '1.1.1.1' }),
      { UNSPLASH_ACCESS_KEY: 'secret-key' },
    );
    expect(serverError.status).toBe(502);

    const authError = await handleSearchRequest(
      makeRequest('/search?query=Japan%20travel', { ip: '1.1.1.1' }),
      { UNSPLASH_ACCESS_KEY: 'secret-key' },
    );
    expect(authError.status).toBe(502);

    const networkError = await handleSearchRequest(
      makeRequest('/search?query=Japan%20travel', { ip: '1.1.1.1' }),
      { UNSPLASH_ACCESS_KEY: 'secret-key' },
    );
    expect(networkError.status).toBe(502);
  });

  it('propagates upstream HTTP 429 and 403 rate-limit exhaustion with Retry-After', async () => {
    globalThis.fetch = jest
      .fn()
      .mockImplementationOnce(() =>
        makeMockUpstream({}, 429, { 'retry-after': '120' }),
      )
      .mockImplementationOnce(() =>
        makeMockUpstream({}, 403, { 'x-ratelimit-remaining': '0' }),
      ) as unknown as typeof fetch;

    const r429 = await handleSearchRequest(
      makeRequest('/search?query=Algeria%20travel%20landscape', {
        ip: '2.2.2.2',
      }),
      { UNSPLASH_ACCESS_KEY: 'secret-key' },
    );
    expect(r429.status).toBe(429);
    expect(r429.headers.get('Retry-After')).toBe('120');

    const r403RateLimited = await handleSearchRequest(
      makeRequest('/search?query=Albania%20travel%20landscape', {
        ip: '2.2.2.2',
      }),
      { UNSPLASH_ACCESS_KEY: 'secret-key' },
    );
    expect(r403RateLimited.status).toBe(429);
    expect(r403RateLimited.headers.get('Retry-After')).toBe('60');
  });

  it('enforces per-client rate limits and returns 429 when exceeded', async () => {
    globalThis.fetch = jest
      .fn()
      .mockImplementation(() =>
        makeMockUpstream({ results: [] }),
      ) as unknown as typeof fetch;

    for (let i = 0; i < 40; i += 1) {
      const res = await handleSearchRequest(
        makeRequest('/search?query=Albania%20travel', { ip: '9.9.9.9' }),
        { UNSPLASH_ACCESS_KEY: 'secret-key' },
      );
      expect(res.status).toBe(200);
    }

    const limited = await handleSearchRequest(
      makeRequest('/search?query=Albania%20travel', { ip: '9.9.9.9' }),
      { UNSPLASH_ACCESS_KEY: 'secret-key' },
    );
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get('Retry-After'))).toBeGreaterThan(0);
  });
});
