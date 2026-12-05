import { configureStore } from '@reduxjs/toolkit';

import { mapApiCountryToCountry } from '../src/features/countries/countriesApi';
import countriesReducer, {
  COUNTRIES_PAGE_SIZE,
  fetchCountriesThunk,
  loadNextPage,
  resetPagination,
  searchCountriesThunk,
  selectFilteredCountries,
  selectHasMoreCountries,
  selectVisibleCountries,
  setSearchQuery,
  setSelectedRegion,
} from '../src/features/countries/countriesSlice';
import type { RootState } from '../src/app/store';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

function createCountriesStore() {
  return configureStore({
    reducer: {
      countries: countriesReducer,
    },
  });
}

function makeApiCountry(code: string, name: string, region: string) {
  return {
    alpha3Code: code,
    name,
    flag: '🏳️',
    flags: { png: `https://example.com/${code.toLowerCase()}.png` },
    capital: `${name} City`,
    region,
    subregion: `Central ${region}`,
    population: 12_500_000,
    area: 100_000,
    currencies: [{ code: 'TST', name: 'Test Dollar' }],
    languages: [{ name: 'English' }],
    timezones: ['UTC+00:00'],
    borders: [],
  };
}

function mockFetchResponse(body: unknown, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response);
}

describe('Countries', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it('maps API country data safely including missing optional fields', () => {
    const mapped = mapApiCountryToCountry({
      alpha3Code: 'TST',
      name: 'Testland',
    });

    expect(mapped.id).toBe('TST');
    expect(mapped.name).toBe('Testland');
    expect(mapped.officialName).toBe('Testland');
    expect(mapped.capital).toBe('Not available');
    expect(mapped.population).toBe('Not available');
    expect(mapped.area).toBe('Not available');
    expect(mapped.currency).toBe('Not available');
    expect(mapped.languages).toBe('Not available');
    expect(mapped.timeZone).toBe('Not available');
    expect(mapped.borders).toEqual([]);
  });

  it('deduplicates countries by ISO code and supports client-side pagination', async () => {
    const batch = Array.from({ length: 25 }, (_, i) =>
      makeApiCountry(`C${String(i).padStart(2, '0')}`, `Country ${i}`, 'Asia'),
    );
    // Inject a duplicate of C00
    batch.push(makeApiCountry('C00', 'Country 0 Duplicate', 'Asia'));

    globalThis.fetch = jest
      .fn()
      .mockImplementationOnce(() =>
        mockFetchResponse(batch),
      ) as unknown as typeof fetch;

    const store = createCountriesStore();
    await store.dispatch(fetchCountriesThunk());

    const stateAfterLoad = store.getState() as unknown as RootState;
    expect(stateAfterLoad.countries.items).toHaveLength(25);
    expect(selectVisibleCountries(stateAfterLoad)).toHaveLength(
      COUNTRIES_PAGE_SIZE,
    );
    expect(selectHasMoreCountries(stateAfterLoad)).toBe(true);

    store.dispatch(loadNextPage());
    const stateAfterPage2 = store.getState() as unknown as RootState;
    expect(selectVisibleCountries(stateAfterPage2)).toHaveLength(25);
    expect(selectHasMoreCountries(stateAfterPage2)).toBe(false);
  });

  it('filters by region and resets pagination on filter change', async () => {
    globalThis.fetch = jest
      .fn()
      .mockImplementationOnce(() =>
        mockFetchResponse([
          makeApiCountry('JPN', 'Japan', 'Asia'),
          makeApiCountry('FRA', 'France', 'Europe'),
          makeApiCountry('KEN', 'Kenya', 'Africa'),
        ]),
      ) as unknown as typeof fetch;

    const store = createCountriesStore();
    await store.dispatch(fetchCountriesThunk());
    store.dispatch(loadNextPage());
    expect(store.getState().countries.visibleCount).toBe(
      COUNTRIES_PAGE_SIZE * 2,
    );

    store.dispatch(setSelectedRegion('Europe'));
    const state = store.getState() as unknown as RootState;
    expect(state.countries.visibleCount).toBe(COUNTRIES_PAGE_SIZE);
    const filtered = selectFilteredCountries(state);
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('FRA');
  });

  it('searches countries by name and ignores stale search responses', async () => {
    let resolveFirst!: (value: Response) => void;
    const firstPromise = new Promise<Response>((resolve) => {
      resolveFirst = resolve;
    });

    globalThis.fetch = jest
      .fn()
      .mockImplementationOnce(() => firstPromise)
      .mockImplementationOnce(() =>
        mockFetchResponse([makeApiCountry('ITA', 'Italy', 'Europe')]),
      ) as unknown as typeof fetch;

    const store = createCountriesStore();

    // Start first search ("Jap")
    store.dispatch(setSearchQuery('Jap'));
    const firstDispatch = store.dispatch(searchCountriesThunk('Jap'));

    // Before first finishes, user changes query to "Italy"
    store.dispatch(setSearchQuery('Italy'));
    await store.dispatch(searchCountriesThunk('Italy'));

    // Now the stale first search resolves
    resolveFirst({
      ok: true,
      status: 200,
      json: () => Promise.resolve([makeApiCountry('JPN', 'Japan', 'Asia')]),
    } as Response);
    await firstDispatch;

    const state = store.getState() as unknown as RootState;
    const filtered = selectFilteredCountries(state);
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('ITA');
  });

  it('recovers from API errors on retry and resets pagination on refresh', async () => {
    const batch = Array.from({ length: 25 }, (_, i) =>
      makeApiCountry(`R${String(i).padStart(2, '0')}`, `Country ${i}`, 'Asia'),
    );

    globalThis.fetch = jest
      .fn()
      .mockRejectedValueOnce(new Error('Network down'))
      .mockImplementationOnce(() =>
        mockFetchResponse(batch),
      ) as unknown as typeof fetch;

    const store = createCountriesStore();

    // First attempt fails
    await store.dispatch(fetchCountriesThunk());
    expect(store.getState().countries.status).toBe('failed');
    expect(store.getState().countries.error).toBeTruthy();

    // Retry succeeds and unblocks pagination
    await store.dispatch(fetchCountriesThunk());
    expect(store.getState().countries.status).toBe('succeeded');
    expect(store.getState().countries.error).toBeNull();

    store.dispatch(loadNextPage());
    expect(store.getState().countries.visibleCount).toBe(
      COUNTRIES_PAGE_SIZE * 2,
    );

    // Pull-to-refresh resets pagination to page 1
    store.dispatch(resetPagination());
    expect(store.getState().countries.visibleCount).toBe(COUNTRIES_PAGE_SIZE);
  });
});
