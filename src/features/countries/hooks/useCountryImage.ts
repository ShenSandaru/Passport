import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Country, CountryImageSource } from '../../../types/country';
import {
  evictCachedCountryPhoto,
  getCountryImage,
  getImageSourceAtStep,
  resolveCountryImageAsync,
  UNSPLASH_ATTRIBUTION_URL,
} from '../services/countryImageService';
import type {
  ImageProviderName,
  ResolvedCountryImage,
} from '../types/countryImage';

export interface UseCountryImageResult {
  imageSource: CountryImageSource;
  alt: string;
  isLoadingDynamic: boolean;
  photographer?: string;
  photographerUrl?: string;
  photoPageUrl?: string;
  provider?: ImageProviderName;
  providerUrl?: string;
  onImageError: () => void;
}

export function useCountryImage(
  country: Country | null,
  variant: 'card' | 'hero' = 'card',
): UseCountryImageResult {
  const countryId = country?.id ?? '';
  const alpha2Code = country?.alpha2Code;
  const countryName = country?.name;
  const flagImageUrl = country?.flagImageUrl;

  const syncResolved = useMemo(
    () =>
      getCountryImage(alpha2Code, {
        flagImageUrl,
        countryName,
        variant,
      }),
    [alpha2Code, countryName, flagImageUrl, variant],
  );

  const [asyncResolved, setAsyncResolved] = useState<{
    countryId: string;
    resolved: ResolvedCountryImage;
  } | null>(null);

  const [fallbackState, setFallbackState] = useState<{
    countryId: string;
    step: number;
  }>({ countryId, step: 0 });

  const [loadingCountryId, setLoadingCountryId] = useState<string | null>(null);

  useEffect(() => {
    if (!countryId || !alpha2Code || !countryName) {
      return;
    }

    // Already dynamically cached in memory — no async fetch needed.
    if (syncResolved.origin === 'cached') {
      return;
    }

    let isCancelled = false;

    resolveCountryImageAsync(alpha2Code, countryName, {
      flagImageUrl,
      variant,
    })
      .then((resolved) => {
        if (!isCancelled) {
          setAsyncResolved({ countryId, resolved });
          setLoadingCountryId(null);
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setLoadingCountryId(null);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [
    alpha2Code,
    countryId,
    countryName,
    flagImageUrl,
    syncResolved.origin,
    variant,
  ]);

  const activeResolved =
    asyncResolved && asyncResolved.countryId === countryId
      ? asyncResolved.resolved
      : syncResolved;

  const currentStep =
    fallbackState.countryId === countryId ? fallbackState.step : 0;

  const imageSource = getImageSourceAtStep(activeResolved, currentStep);

  const onImageError = useCallback(() => {
    if (
      currentStep === 0 &&
      (activeResolved.origin === 'dynamic' ||
        activeResolved.origin === 'cached')
    ) {
      evictCachedCountryPhoto(alpha2Code);
    }

    const maxStep = activeResolved.fallbackChain.length;
    if (currentStep >= maxStep) {
      return;
    }
    setFallbackState({
      countryId,
      step: currentStep + 1,
    });
  }, [
    activeResolved.fallbackChain.length,
    activeResolved.origin,
    alpha2Code,
    countryId,
    currentStep,
  ]);

  const isUsingPrimaryDynamic =
    currentStep === 0 &&
    (activeResolved.origin === 'dynamic' || activeResolved.origin === 'cached');

  return {
    imageSource,
    alt: activeResolved.alt,
    isLoadingDynamic: loadingCountryId === countryId,
    photographer: isUsingPrimaryDynamic
      ? activeResolved.photographer
      : undefined,
    photographerUrl: isUsingPrimaryDynamic
      ? activeResolved.photographerUrl
      : undefined,
    photoPageUrl: isUsingPrimaryDynamic
      ? activeResolved.photoPageUrl
      : undefined,
    provider: isUsingPrimaryDynamic ? activeResolved.provider : undefined,
    providerUrl: isUsingPrimaryDynamic ? UNSPLASH_ATTRIBUTION_URL : undefined,
    onImageError,
  };
}
