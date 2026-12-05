import type { CountryImageSource } from '../../../types/country';
import type { CuratedCountryImage } from '../types/countryImage';

/**
 * Dedicated neutral travel-themed fallback image (minimalist topographic
 * contours and compass motif — does not represent any specific country).
 */
export const DEFAULT_COUNTRY_FALLBACK_IMAGE: CountryImageSource = require('../../../../assets/images/country-fallback.jpg');

const FIGMA_ATTRIBUTION = 'Passport Figma Design System';
const GENERATED_ATTRIBUTION = 'Generated original asset for Passport';
const PROJECT_LICENSE = 'Project-owned / Royalty-free';

/**
 * Curated destination photography keyed by ISO 3166-1 alpha-2 country code.
 * Bundled locally for instant offline rendering, zero per-card API calls,
 * and predictable mobile performance.
 */
export const CURATED_COUNTRY_IMAGES: Readonly<
  Record<string, CuratedCountryImage>
> = {
  JP: {
    countryCode: 'JP',
    source: require('../../../../assets/images/country-japan.png'),
    landmark: 'Mount Fuji & Chureito Pagoda',
    alt: 'Mount Fuji framed by cherry blossoms and Chureito Pagoda in Japan',
    attribution: FIGMA_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  CH: {
    countryCode: 'CH',
    source: require('../../../../assets/images/country-switzerland.png'),
    landmark: 'Lauterbrunnen Valley, Swiss Alps',
    alt: 'Alpine chalets and waterfalls in Lauterbrunnen Valley, Switzerland',
    attribution: FIGMA_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  IT: {
    countryCode: 'IT',
    source: require('../../../../assets/images/country-italy.png'),
    landmark: 'Cinque Terre Coastline',
    alt: 'Colourful cliffside village overlooking the sea in Italy',
    attribution: FIGMA_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  LK: {
    countryCode: 'LK',
    source: require('../../../../assets/images/country-sri-lanka.png'),
    landmark: 'Sigiriya & Highland Views',
    alt: 'Lush tropical hills and heritage landscape in Sri Lanka',
    attribution: FIGMA_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  AU: {
    countryCode: 'AU',
    source: require('../../../../assets/images/country-australia.png'),
    landmark: 'Australian Coastline & Harbour',
    alt: 'Sunlit coastal skyline and harbour in Australia',
    attribution: FIGMA_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  CA: {
    countryCode: 'CA',
    source: require('../../../../assets/images/country-canada.png'),
    landmark: 'Moraine Lake, Canadian Rockies',
    alt: 'Turquoise glacial lake surrounded by mountain peaks in Canada',
    attribution: FIGMA_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  FR: {
    countryCode: 'FR',
    source: require('../../../../assets/images/country-france.jpg'),
    landmark: 'Eiffel Tower & Parisian Skyline',
    alt: 'Eiffel Tower rising above Parisian rooftops at golden hour in France',
    attribution: GENERATED_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  IN: {
    countryCode: 'IN',
    source: require('../../../../assets/images/country-india.jpg'),
    landmark: 'Taj Mahal, Agra',
    alt: 'Taj Mahal reflected in tranquil pools at sunrise in India',
    attribution: GENERATED_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  US: {
    countryCode: 'US',
    source: require('../../../../assets/images/country-united-states.jpg'),
    landmark: 'Grand Canyon, Arizona',
    alt: 'Sunlit terracotta cliffs of the Grand Canyon in the United States',
    attribution: GENERATED_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  GB: {
    countryCode: 'GB',
    source: require('../../../../assets/images/country-united-kingdom.jpg'),
    landmark: 'Tower Bridge, London',
    alt: 'Tower Bridge illuminated at twilight over the River Thames in the United Kingdom',
    attribution: GENERATED_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  ES: {
    countryCode: 'ES',
    source: require('../../../../assets/images/country-spain.jpg'),
    landmark: 'Plaza de España, Seville',
    alt: 'Warm terracotta arches and canal at Plaza de España in Spain',
    attribution: GENERATED_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  GR: {
    countryCode: 'GR',
    source: require('../../../../assets/images/country-greece.jpg'),
    landmark: 'Santorini & Aegean Sea',
    alt: 'Whitewashed cliffside homes and blue domes overlooking the Aegean Sea in Greece',
    attribution: GENERATED_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  TH: {
    countryCode: 'TH',
    source: require('../../../../assets/images/country-thailand.jpg'),
    landmark: 'Wat Arun, Bangkok',
    alt: 'Wat Arun temple spires along the Chao Phraya River at sunset in Thailand',
    attribution: GENERATED_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  ID: {
    countryCode: 'ID',
    source: require('../../../../assets/images/country-indonesia.jpg'),
    landmark: 'Tegallalang Rice Terraces, Bali',
    alt: 'Emerald green terraced rice fields and palm trees in Bali, Indonesia',
    attribution: GENERATED_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  NZ: {
    countryCode: 'NZ',
    source: require('../../../../assets/images/country-new-zealand.jpg'),
    landmark: 'Milford Sound, Fiordland',
    alt: 'Misty mountain peaks mirrored in Milford Sound, New Zealand',
    attribution: GENERATED_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  BR: {
    countryCode: 'BR',
    source: require('../../../../assets/images/country-brazil.jpg'),
    landmark: 'Sugarloaf Mountain, Rio de Janeiro',
    alt: 'Rio de Janeiro bay and Sugarloaf Mountain at sunset in Brazil',
    attribution: GENERATED_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
  ZA: {
    countryCode: 'ZA',
    source: require('../../../../assets/images/country-south-africa.jpg'),
    landmark: 'Table Mountain, Cape Town',
    alt: 'Table Mountain overlooking the turquoise coastal bay in Cape Town, South Africa',
    attribution: GENERATED_ATTRIBUTION,
    license: PROJECT_LICENSE,
  },
};
