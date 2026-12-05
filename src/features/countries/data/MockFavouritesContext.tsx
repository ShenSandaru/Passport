import { createContext, useContext, useState, type ReactNode } from 'react';

import { INITIAL_FAVOURITE_IDS } from './sampleCountries';

interface MockFavouritesContextValue {
  favouriteIds: string[];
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

  const isFavourite = (countryId: string) => favouriteIds.includes(countryId);

  const toggleFavourite = (countryId: string) => {
    setFavouriteIds((prev) =>
      prev.includes(countryId)
        ? prev.filter((id) => id !== countryId)
        : [...prev, countryId],
    );
  };

  return (
    <MockFavouritesContext.Provider
      value={{ favouriteIds, isFavourite, toggleFavourite }}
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
