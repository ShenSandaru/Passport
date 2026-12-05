import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';

import type { Country } from '../../../types/country';
import { INITIAL_FAVOURITE_IDS, SAMPLE_COUNTRIES } from './sampleCountries';

interface MockFavouritesContextValue {
  favouriteIds: string[];
  countries: Country[];
  setCountries: (items: Country[]) => void;
  isFavourite: (countryId: string) => boolean;
  toggleFavourite: (countryId: string) => void;
}

const MockFavouritesContext = createContext<MockFavouritesContextValue | null>(
  null,
);

export function MockFavouritesProvider({ children }: { children: ReactNode }) {
  const [favouriteIds, setFavouriteIds] = useState<string[]>(
    INITIAL_FAVOURITE_IDS,
  );
  const [countries, setCountriesState] = useState<Country[]>(SAMPLE_COUNTRIES);

  const setCountries = useCallback((items: Country[]) => {
    if (items.length > 0) {
      setCountriesState(items);
    }
  }, []);

  const isFavourite = useCallback(
    (countryId: string) => favouriteIds.includes(countryId),
    [favouriteIds],
  );

  const toggleFavourite = useCallback((countryId: string) => {
    setFavouriteIds((prev) =>
      prev.includes(countryId)
        ? prev.filter((id) => id !== countryId)
        : [...prev, countryId],
    );
  }, []);

  return (
    <MockFavouritesContext.Provider
      value={{
        favouriteIds,
        countries,
        setCountries,
        isFavourite,
        toggleFavourite,
      }}
    >
      {children}
    </MockFavouritesContext.Provider>
  );
}

export function useMockFavourites() {
  const context = useContext(MockFavouritesContext);
  if (!context) {
    throw new Error(
      'useMockFavourites must be used inside MockFavouritesProvider',
    );
  }
  return context;
}
