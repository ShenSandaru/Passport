import { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  AppButton,
  AppInput,
  LoadingIndicator,
  ScreenContainer,
} from '../../../components';
import type {
  MainStackParamList,
  MainTabParamList,
} from '../../../navigation/mainTypes';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  typography,
} from '../../../theme';
import { REGION_FILTERS, type Country } from '../../../types/country';
import { selectAuthUser } from '../../auth/authSlice';
import {
  selectFavouriteIds,
  toggleFavourite,
} from '../../favourites/favouritesSlice';
import { CountryCard } from '../components/CountryCard';
import { EmptyState } from '../components/EmptyState';
import { RegionFilterChip } from '../components/RegionFilterChip';
import {
  clearSearchAndFilters,
  fetchCountriesThunk,
  searchCountriesThunk,
  selectAllCountries,
  selectCountriesError,
  selectCountriesSearchStatus,
  selectCountriesStatus,
  selectFilteredCountries,
  selectSearchQuery,
  selectSelectedRegion,
  setSearchQuery,
  setSelectedRegion,
} from '../countriesSlice';
import { SAMPLE_COUNTRIES, SAMPLE_PROFILE } from '../data/sampleCountries';

type ExploreScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Explore'>,
  NativeStackScreenProps<MainStackParamList>
>;

const PAGE_SIZE = 20;
const FEATURED_FALLBACK = SAMPLE_COUNTRIES[0];

function chunkIntoPairs(items: Country[]): Country[][] {
  const rows: Country[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }
  return rows;
}

export function ExploreScreen({ navigation }: ExploreScreenProps) {
  const dispatch = useAppDispatch();

  const authUser = useAppSelector(selectAuthUser);
  const allCountries = useAppSelector(selectAllCountries);
  const filteredCountries = useAppSelector(selectFilteredCountries);
  const searchQuery = useAppSelector(selectSearchQuery);
  const selectedRegion = useAppSelector(selectSelectedRegion);
  const status = useAppSelector(selectCountriesStatus);
  const searchStatus = useAppSelector(selectCountriesSearchStatus);
  const errorMessage = useAppSelector(selectCountriesError);
  const favouriteIds = useAppSelector(selectFavouriteIds);

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(fetchCountriesThunk());
    }
  }, [dispatch, status]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      return;
    }

    const timeoutId = setTimeout(() => {
      void dispatch(searchCountriesThunk(trimmed));
      setVisibleCount(PAGE_SIZE);
    }, 350);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [dispatch, searchQuery]);

  const visibleCountries = useMemo(
    () => filteredCountries.slice(0, visibleCount),
    [filteredCountries, visibleCount],
  );

  const hasMore = visibleCountries.length < filteredCountries.length;

  const countryRows = useMemo(
    () => chunkIntoPairs(visibleCountries),
    [visibleCountries],
  );

  const featuredCountry = useMemo(
    () =>
      allCountries.find((item) => item.id === FEATURED_FALLBACK.id) ??
      FEATURED_FALLBACK,
    [allCountries],
  );

  const avatarSource = authUser?.image
    ? { uri: authUser.image }
    : SAMPLE_PROFILE.avatar;

  const greetingName = authUser?.firstName || 'Explorer';
  const isLoading = status === 'loading' || searchStatus === 'loading';

  const handleRetry = () => {
    if (searchQuery.trim()) {
      void dispatch(searchCountriesThunk(searchQuery.trim()));
    } else {
      void dispatch(fetchCountriesThunk());
    }
  };

  const handleClearSearch = () => {
    dispatch(clearSearchAndFilters());
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <ScreenContainer
      scrollable
      edges={['top', 'left', 'right']}
      contentContainerStyle={styles.content}
    >
      <View style={styles.greetingBlock}>
        <View style={styles.brandRow}>
          <View style={styles.wordmarkRow}>
            <Ionicons name="globe-outline" size={24} color={colors.primary} />
            <Text style={styles.wordmark}>passport</Text>
          </View>

          <Pressable
            onPress={() => navigation.navigate('Profile')}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            style={styles.avatarButton}
          >
            <Image
              source={avatarSource}
              style={styles.avatarImage}
              resizeMode="cover"
            />
          </Pressable>
        </View>

        <Text style={styles.greetingTitle}>
          {`Good morning, ${greetingName}`}
        </Text>
        <Text style={styles.greetingSubtitle}>
          Where will curiosity take you today?
        </Text>
      </View>

      <AppInput
        value={searchQuery}
        onChangeText={(text) => dispatch(setSearchQuery(text))}
        placeholder="Search countries..."
        leftIcon="search-outline"
        rightIcon={searchQuery ? 'close-circle-outline' : 'arrow-forward'}
        onRightIconPress={
          searchQuery ? () => dispatch(setSearchQuery('')) : undefined
        }
        returnKeyType="search"
      />

      <Pressable
        onPress={() =>
          navigation.navigate('CountryDetails', {
            countryId: featuredCountry.id,
            country: featuredCountry,
          })
        }
        accessibilityRole="button"
        accessibilityLabel="Discover the World"
        style={({ pressed }) => [
          styles.featuredCard,
          pressed && styles.featuredCardPressed,
        ]}
      >
        <Image
          source={featuredCountry.image}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
        <View style={[StyleSheet.absoluteFill, styles.featuredOverlay]} />

        <Text style={styles.featuredEyebrow}>THE WORLD IS YOURS</Text>
        <Text style={styles.featuredTitle}>Discover the World</Text>
        <Text style={styles.featuredSubtitle}>
          Explore extraordinary places and cultures.
        </Text>
        <View style={styles.featuredCta}>
          <Text style={styles.featuredCtaText}>Find your next journey</Text>
          <Ionicons name="arrow-forward" size={18} color={colors.card} />
        </View>
      </Pressable>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.regionChips}
      >
        {REGION_FILTERS.map((region) => (
          <RegionFilterChip
            key={region}
            label={region}
            selected={selectedRegion === region}
            onPress={() => {
              dispatch(setSelectedRegion(region));
              setVisibleCount(PAGE_SIZE);
            }}
          />
        ))}
      </ScrollView>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Explore Countries</Text>
        <Text style={styles.sectionSubtitle}>Find your next destination.</Text>
      </View>

      {isLoading ? (
        <LoadingIndicator message="Discovering more countries..." />
      ) : errorMessage ? (
        <EmptyState
          title="A little detour"
          subtitle={errorMessage}
          actionLabel="Retry"
          onAction={handleRetry}
        />
      ) : filteredCountries.length === 0 ? (
        <EmptyState
          title="No countries found."
          subtitle="Try a different country name or region."
          actionLabel="Clear search"
          onAction={handleClearSearch}
        />
      ) : (
        <>
          <View style={styles.grid}>
            {countryRows.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.gridRow}>
                {row.map((country) => (
                  <CountryCard
                    key={country.id}
                    country={country}
                    isFavourite={favouriteIds.includes(country.id)}
                    onPress={() =>
                      navigation.navigate('CountryDetails', {
                        countryId: country.id,
                        country,
                      })
                    }
                    onToggleFavourite={() =>
                      dispatch(toggleFavourite(country.id))
                    }
                  />
                ))}
                {row.length === 1 ? <View style={styles.gridSpacer} /> : null}
              </View>
            ))}
          </View>

          {hasMore ? (
            <AppButton
              title={`Load more countries (${filteredCountries.length - visibleCountries.length} remaining)`}
              variant="secondary"
              onPress={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            />
          ) : null}
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing[8],
    gap: spacing[16],
  },
  greetingBlock: {
    gap: spacing[4],
  },
  brandRow: {
    height: layout.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  wordmark: {
    fontFamily: fontFamilies.heading,
    fontSize: 26,
    fontWeight: '400',
    lineHeight: 36,
    color: colors.primary,
  },
  avatarButton: {
    width: layout.touchTarget,
    height: layout.touchTarget,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  greetingTitle: {
    fontFamily: fontFamilies.body,
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 22,
    color: colors.primary,
  },
  greetingSubtitle: {
    fontFamily: fontFamilies.body,
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
    color: colors.textSecondary,
  },
  featuredCard: {
    height: 174,
    width: '100%',
    borderRadius: radius.md,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 18,
    gap: 3,
  },
  featuredCardPressed: {
    opacity: 0.94,
  },
  featuredOverlay: {
    backgroundColor: 'rgba(8, 23, 20, 0.3)',
  },
  featuredEyebrow: {
    fontFamily: fontFamilies.body,
    fontSize: 9,
    fontWeight: '400',
    letterSpacing: 0.4,
    color: colors.card,
  },
  featuredTitle: {
    fontFamily: fontFamilies.heading,
    fontSize: 26,
    fontWeight: '400',
    lineHeight: 34,
    color: colors.card,
  },
  featuredSubtitle: {
    fontFamily: fontFamilies.body,
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
    color: colors.card,
  },
  featuredCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    marginTop: spacing[4],
  },
  featuredCtaText: {
    ...typography.caption,
    color: colors.card,
  },
  regionChips: {
    gap: spacing[8],
  },
  sectionHeading: {
    gap: 2,
  },
  sectionTitle: {
    ...typography.section,
    color: colors.primary,
  },
  sectionSubtitle: {
    ...typography.label,
    color: colors.textSecondary,
  },
  grid: {
    gap: spacing[16],
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing[16],
  },
  gridSpacer: {
    flex: 1,
  },
});
