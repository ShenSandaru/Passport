import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  AppInput,
  LoadingIndicator,
  ScreenContainer,
} from '../../../components';
import type {
  MainStackParamList,
  MainTabParamList,
} from '../../../navigation/mainTypes';
import {
  fontFamilies,
  layout,
  radius,
  spacing,
  typography,
  useAppTheme,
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
  loadNextPage,
  resetPagination,
  searchCountriesThunk,
  selectAllCountries,
  selectCountriesError,
  selectCountriesSearchStatus,
  selectCountriesStatus,
  selectHasMoreCountries,
  selectSearchQuery,
  selectSelectedRegion,
  selectVisibleCountries,
  setSearchQuery,
  setSelectedRegion,
} from '../countriesSlice';
import { SAMPLE_COUNTRIES, SAMPLE_PROFILE } from '../data/sampleCountries';

type ExploreScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Explore'>,
  NativeStackScreenProps<MainStackParamList>
>;

const FEATURED_FALLBACK = SAMPLE_COUNTRIES[0];
const LOAD_MORE_DELAY_MS = 250;

export function ExploreScreen({ navigation }: ExploreScreenProps) {
  const { colors } = useAppTheme();
  const dispatch = useAppDispatch();

  const authUser = useAppSelector(selectAuthUser);
  const allCountries = useAppSelector(selectAllCountries);
  const visibleCountries = useAppSelector(selectVisibleCountries);
  const hasMore = useAppSelector(selectHasMoreCountries);
  const searchQuery = useAppSelector(selectSearchQuery);
  const selectedRegion = useAppSelector(selectSelectedRegion);
  const status = useAppSelector(selectCountriesStatus);
  const searchStatus = useAppSelector(selectCountriesSearchStatus);
  const errorMessage = useAppSelector(selectCountriesError);
  const favouriteIds = useAppSelector(selectFavouriteIds);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const isLoadingMoreRef = useRef(false);
  const loadMoreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPendingLoadMore = useCallback(() => {
    if (loadMoreTimerRef.current) {
      clearTimeout(loadMoreTimerRef.current);
      loadMoreTimerRef.current = null;
    }
    isLoadingMoreRef.current = false;
    setIsLoadingMore(false);
  }, []);

  useEffect(() => {
    return () => {
      if (loadMoreTimerRef.current) {
        clearTimeout(loadMoreTimerRef.current);
      }
    };
  }, []);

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
    }, 350);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [dispatch, searchQuery]);

  const featuredCountry = useMemo(
    () =>
      allCountries.find((item) => item.id === FEATURED_FALLBACK.id) ??
      FEATURED_FALLBACK,
    [allCountries],
  );

  const favouriteSet = useMemo(() => new Set(favouriteIds), [favouriteIds]);

  const avatarSource = SAMPLE_PROFILE.avatar;
  const greetingName = authUser?.firstName || 'Explorer';
  const isInitialLoading =
    !isRefreshing && (status === 'loading' || searchStatus === 'loading');

  const listData =
    isInitialLoading || Boolean(errorMessage) ? [] : visibleCountries;

  const handleRefresh = useCallback(async () => {
    clearPendingLoadMore();
    setIsRefreshing(true);
    dispatch(resetPagination());

    try {
      const trimmed = searchQuery.trim();
      if (trimmed) {
        await dispatch(searchCountriesThunk(trimmed));
      } else {
        await dispatch(fetchCountriesThunk());
      }
    } finally {
      setIsRefreshing(false);
    }
  }, [clearPendingLoadMore, dispatch, searchQuery]);

  const handleLoadMore = useCallback(() => {
    if (
      isLoadingMoreRef.current ||
      !hasMore ||
      isInitialLoading ||
      isRefreshing ||
      Boolean(errorMessage)
    ) {
      return;
    }

    isLoadingMoreRef.current = true;
    setIsLoadingMore(true);

    loadMoreTimerRef.current = setTimeout(() => {
      dispatch(loadNextPage());
      isLoadingMoreRef.current = false;
      setIsLoadingMore(false);
      loadMoreTimerRef.current = null;
    }, LOAD_MORE_DELAY_MS);
  }, [dispatch, errorMessage, hasMore, isInitialLoading, isRefreshing]);

  const handleRetry = useCallback(() => {
    clearPendingLoadMore();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      void dispatch(searchCountriesThunk(trimmed));
    } else {
      void dispatch(fetchCountriesThunk());
    }
  }, [clearPendingLoadMore, dispatch, searchQuery]);

  const handleClearSearch = useCallback(() => {
    clearPendingLoadMore();
    dispatch(clearSearchAndFilters());
  }, [clearPendingLoadMore, dispatch]);

  const handleSearchChange = useCallback(
    (text: string) => {
      clearPendingLoadMore();
      dispatch(setSearchQuery(text));
    },
    [clearPendingLoadMore, dispatch],
  );

  const handleSelectRegion = useCallback(
    (region: (typeof REGION_FILTERS)[number]) => {
      clearPendingLoadMore();
      dispatch(setSelectedRegion(region));
    },
    [clearPendingLoadMore, dispatch],
  );

  const handleOpenCountry = useCallback(
    (country: Country) => {
      navigation.navigate('CountryDetails', {
        countryId: country.id,
      });
    },
    [navigation],
  );

  const handleToggleFavourite = useCallback(
    (countryId: string) => {
      dispatch(toggleFavourite(countryId));
    },
    [dispatch],
  );

  const renderCountryItem: ListRenderItem<Country> = useCallback(
    ({ item }) => (
      <CountryCard
        country={item}
        isFavourite={favouriteSet.has(item.id)}
        onPress={() => handleOpenCountry(item)}
        onToggleFavourite={() => handleToggleFavourite(item.id)}
        style={styles.gridCard}
      />
    ),
    [favouriteSet, handleOpenCountry, handleToggleFavourite],
  );

  const keyExtractor = useCallback((item: Country) => item.id, []);

  // Memoized React element (not a component function) so AppInput keeps focus while typing.
  const listHeader = useMemo(
    () => (
      <View style={styles.headerContainer}>
        <View style={styles.greetingBlock}>
          <View style={styles.brandRow}>
            <View style={styles.wordmarkRow}>
              <Feather
                name="globe"
                size={24}
                color={colors.textHeading}
              />
              <Text style={[styles.wordmark, { color: colors.textHeading }]}>
                passport
              </Text>
            </View>

            <Pressable
              onPress={() => navigation.navigate('Profile')}
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              style={({ pressed }) => [
                styles.avatarButton,
                {
                  borderColor: colors.borderDefault,
                  backgroundColor: colors.backgroundPrimary,
                },
                pressed && styles.avatarButtonPressed,
              ]}
            >
              <Image
                source={avatarSource}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            </Pressable>
          </View>

          <Text style={[styles.greetingTitle, { color: colors.textHeading }]}>
            {`Good morning, ${greetingName}`}
          </Text>
          <Text
            style={[styles.greetingSubtitle, { color: colors.textSecondary }]}
          >
            Where will curiosity take you today?
          </Text>
        </View>

        <AppInput
          value={searchQuery}
          onChangeText={handleSearchChange}
          placeholder="Search countries..."
          leftIcon="search"
          rightIcon={searchQuery ? 'x-circle' : 'arrow-right'}
          onRightIconPress={
            searchQuery ? () => handleSearchChange('') : undefined
          }
          returnKeyType="search"
        />

        <Pressable
          onPress={() => handleOpenCountry(featuredCountry)}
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

          <Text
            style={[styles.featuredEyebrow, { color: colors.imageOnImage }]}
          >
            THE WORLD IS YOURS
          </Text>
          <Text style={[styles.featuredTitle, { color: colors.imageOnImage }]}>
            Discover the World
          </Text>
          <Text
            style={[styles.featuredSubtitle, { color: colors.imageOnImage }]}
          >
            Explore extraordinary places and cultures.
          </Text>
          <View style={styles.featuredCta}>
            <Text
              style={[styles.featuredCtaText, { color: colors.imageOnImage }]}
            >
              Find your next journey
            </Text>
            <Feather
              name="arrow-right"
              size={18}
              color={colors.imageOnImage}
            />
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
              onPress={() => handleSelectRegion(region)}
            />
          ))}
        </ScrollView>

        <View style={styles.sectionHeading}>
          <Text style={[styles.sectionTitle, { color: colors.textHeading }]}>
            Explore Countries
          </Text>
          <Text
            style={[styles.sectionSubtitle, { color: colors.textSecondary }]}
          >
            Find your next destination.
          </Text>
        </View>
      </View>
    ),
    [
      avatarSource,
      colors,
      featuredCountry,
      greetingName,
      handleOpenCountry,
      handleSearchChange,
      handleSelectRegion,
      navigation,
      searchQuery,
      selectedRegion,
    ],
  );

  const listEmpty = useMemo(() => {
    if (isInitialLoading) {
      return <LoadingIndicator message="Discovering more countries..." />;
    }

    if (errorMessage) {
      return (
        <EmptyState
          title="A little detour"
          subtitle={errorMessage}
          actionLabel="Retry"
          onAction={handleRetry}
        />
      );
    }

    const subtitle =
      selectedRegion !== 'All' && !searchQuery.trim()
        ? `No countries found in ${selectedRegion}.`
        : 'Try a different country name or region.';

    return (
      <EmptyState
        title="No countries found."
        subtitle={subtitle}
        actionLabel="Clear search"
        onAction={handleClearSearch}
      />
    );
  }, [
    errorMessage,
    handleClearSearch,
    handleRetry,
    isInitialLoading,
    searchQuery,
    selectedRegion,
  ]);

  const listFooter = useMemo(() => {
    if (listData.length === 0) {
      return undefined;
    }

    if (isLoadingMore) {
      return (
        <LoadingIndicator
          size="small"
          layout="horizontal"
          message="Discovering more countries..."
        />
      );
    }

    if (!hasMore) {
      return (
        <View style={styles.endOfList}>
          <Feather
            name="check-circle"
            size={24}
            color={colors.iconAccent}
          />
          <Text style={[styles.endOfListTitle, { color: colors.textHeading }]}>
            A world well explored
          </Text>
          <Text
            style={[styles.endOfListSubtitle, { color: colors.textSecondary }]}
          >
            You’ve reached the end. Where to next?
          </Text>
        </View>
      );
    }

    return undefined;
  }, [colors, hasMore, isLoadingMore, listData.length]);

  return (
    <ScreenContainer padded={false} edges={['top', 'left', 'right']}>
      <FlatList
        data={listData}
        renderItem={renderCountryItem}
        keyExtractor={keyExtractor}
        numColumns={2}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        ListFooterComponent={listFooter}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        initialNumToRender={8}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void handleRefresh()}
            tintColor={colors.actionPrimary}
            colors={[colors.actionPrimary]}
          />
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: layout.screenHorizontal,
    paddingTop: spacing[8],
    paddingBottom: spacing[24],
    flexGrow: 1,
  },
  headerContainer: {
    gap: spacing[16],
    marginBottom: spacing[16],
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
  },
  avatarButton: {
    width: layout.touchTarget,
    height: layout.touchTarget,
    borderRadius: layout.touchTarget / 2,
    borderWidth: 1,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarButtonPressed: {
    opacity: 0.8,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: layout.touchTarget / 2,
  },
  greetingTitle: {
    fontFamily: fontFamilies.body,
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 22,
  },
  greetingSubtitle: {
    fontFamily: fontFamilies.body,
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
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
    backgroundColor: 'rgba(8, 23, 20, 0.35)',
  },
  featuredEyebrow: {
    fontFamily: fontFamilies.body,
    fontSize: 9,
    fontWeight: '400',
    letterSpacing: 0.4,
  },
  featuredTitle: {
    fontFamily: fontFamilies.heading,
    fontSize: 26,
    fontWeight: '400',
    lineHeight: 34,
  },
  featuredSubtitle: {
    fontFamily: fontFamilies.body,
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
  },
  featuredCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    marginTop: spacing[4],
  },
  featuredCtaText: {
    ...typography.caption,
  },
  regionChips: {
    gap: spacing[8],
  },
  sectionHeading: {
    gap: 2,
  },
  sectionTitle: {
    ...typography.section,
  },
  sectionSubtitle: {
    ...typography.label,
  },
  columnWrapper: {
    gap: spacing[16],
    marginBottom: spacing[16],
  },
  gridCard: {
    maxWidth: '48%',
  },
  endOfList: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[24],
    gap: spacing[8],
  },
  endOfListTitle: {
    ...typography.section,
    textAlign: 'center',
  },
  endOfListSubtitle: {
    ...typography.label,
    textAlign: 'center',
  },
});
