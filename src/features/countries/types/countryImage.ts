import type { CountryImageSource } from '../../../types/country';

export type CountryImageOrigin =
  | 'dynamic'
  | 'cached'
  | 'curated'
  | 'flag'
  | 'fallback';

export type ImageProviderName = 'Unsplash';

export interface CuratedCountryImage {
  countryCode: string;
  source: CountryImageSource;
  landmark: string;
  alt: string;
  attribution: string;
  license: string;
}

export interface DynamicPhotoMetadata {
  imageUrl: string;
  heroImageUrl?: string;
  photographer: string;
  photographerUrl?: string;
  photoPageUrl?: string;
  provider: ImageProviderName;
  alt?: string;
  cachedAt: number;
}

export interface GetCountryImageOptions {
  flagImageUrl?: string;
  countryName?: string;
  variant?: 'card' | 'hero';
}

export interface ResolvedCountryImage {
  source: CountryImageSource;
  fallbackSource: CountryImageSource;
  /**
   * Ordered list of subsequent fallbacks if `source` fails to load at runtime.
   * Always terminates cleanly without repeating sources to prevent error loops.
   */
  fallbackChain: CountryImageSource[];
  origin: CountryImageOrigin;
  alt: string;
  photographer?: string;
  photographerUrl?: string;
  photoPageUrl?: string;
  provider?: ImageProviderName;
}

export interface UnsplashPhotoItem {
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

export interface CountryImageProxyResponse {
  imageUrl?: string;
  heroImageUrl?: string;
  photographer?: string;
  photographerUrl?: string;
  photoPageUrl?: string;
  alt?: string;
  provider?: ImageProviderName;
  results?: UnsplashPhotoItem[];
}

/**
 * Abstraction for plugging in an external image provider (e.g., an Unsplash
 * backend proxy) without coupling UI components to provider details.
 */
export interface CountryImageProvider {
  fetchImage: (
    countryCode: string,
    countryName: string,
  ) => Promise<DynamicPhotoMetadata | null>;
}
