import { useEffect, useMemo } from 'react';
import {
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  AppButton,
  AppCard,
  LoadingIndicator,
  ScreenContainer,
} from '../../../components';
import type { MainStackParamList } from '../../../navigation/mainTypes';
import {
  fontFamilies,
  layout,
  radius,
  spacing,
  typography,
  useAppTheme,
} from '../../../theme';
import {
  selectIsFavourite,
  toggleFavourite,
} from '../../favourites/favouritesSlice';
import { EmptyState } from '../components/EmptyState';
import {
  fetchCountryDetailsThunk,
  selectAllCountries,
  selectCountryDetailsById,
  selectCountryDetailsError,
  selectCountryDetailsStatus,
  selectHasFullCountryDetails,
} from '../countriesSlice';
import { useCountryImage } from '../hooks/useCountryImage';

type CountryDetailsScreenProps = NativeStackScreenProps<
  MainStackParamList,
  'CountryDetails'
>;

interface FactItemProps {
  label: string;
  value: string;
}

function FactCard({ label, value }: FactItemProps) {
  const { colors } = useAppTheme();

  return (
    <AppCard padding={12} shadow="none" bordered style={styles.factCard}>
      <Text style={[styles.factLabel, { color: colors.textMuted }]}>
        {label}
      </Text>
      <Text style={[styles.factValue, { color: colors.textPrimary }]}>
        {value}
      </Text>
    </AppCard>
  );
}

export function CountryDetailsScreen({
  navigation,
  route,
}: CountryDetailsScreenProps) {
  const { colors } = useAppTheme();
  const { countryId } = route.params;
  const dispatch = useAppDispatch();

  const storeCountry = useAppSelector((state) =>
    selectCountryDetailsById(state, countryId),
  );
  const hasFullDetails = useAppSelector((state) =>
    selectHasFullCountryDetails(state, countryId),
  );
  const detailsStatus = useAppSelector(selectCountryDetailsStatus);
  const detailsError = useAppSelector(selectCountryDetailsError);
  const allCountries = useAppSelector(selectAllCountries);
  const saved = useAppSelector((state) => selectIsFavourite(state, countryId));

  const country = storeCountry ?? null;
  const {
    imageSource: heroSource,
    alt: heroAlt,
    photographer,
    photographerUrl,
    photoPageUrl,
    provider,
    providerUrl,
    onImageError: handleHeroError,
  } = useCountryImage(country, 'hero');

  useEffect(() => {
    if (!hasFullDetails) {
      void dispatch(fetchCountryDetailsThunk(countryId));
    }
  }, [dispatch, countryId, hasFullDetails]);

  const borderItems = useMemo(() => {
    if (!country) {
      return [];
    }

    const byCode = new Map(allCountries.map((item) => [item.id, item]));
    return country.borders.map((code) => {
      const match = byCode.get(code);
      const id =
        match?.id ?? (/^[A-Z]{3}$/.test(code.trim()) ? code.trim() : undefined);
      return {
        key: code,
        id,
        label: match ? `${match.flag}  ${match.name}` : code,
        name: match?.name ?? code,
      };
    });
  }, [country, allCountries]);

  if (detailsStatus === 'loading' && !country) {
    return (
      <ScreenContainer padded={false} edges={['top', 'bottom', 'left', 'right']}>
        <LoadingIndicator fullScreen message="Loading country details..." />
      </ScreenContainer>
    );
  }

  if (!country) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <EmptyState
          title="A little detour"
          subtitle={detailsError ?? 'We couldn’t load this destination.'}
          actionLabel="Retry"
          onAction={() => void dispatch(fetchCountryDetailsThunk(countryId))}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer padded={false} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView
        style={[styles.scroll, { backgroundColor: colors.backgroundPrimary }]}
        contentContainerStyle={[
          styles.scrollContent,
          { backgroundColor: colors.backgroundPrimary },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.hero,
            { backgroundColor: colors.skeletonBase },
          ]}
        >
          <Image
            source={heroSource}
            style={styles.heroImage}
            resizeMode="cover"
            onError={handleHeroError}
            accessibilityLabel={heroAlt}
          />
          <View
            style={[styles.heroScrim, { backgroundColor: colors.imageScrim }]}
            pointerEvents="none"
          />

          <View style={styles.heroControls}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Back to Explore"
              style={({ pressed }) => [
                styles.circleButton,
                { backgroundColor: colors.heroCircleBackground },
                pressed && styles.circleButtonPressed,
              ]}
            >
              <Feather
                name="chevron-left"
                size={24}
                color={colors.heroCircleIcon}
              />
            </Pressable>

            <Pressable
              onPress={() => dispatch(toggleFavourite(country.id))}
              accessibilityRole="button"
              accessibilityState={{ selected: saved }}
              accessibilityLabel={
                saved ? 'Remove from favourites' : 'Save to favourites'
              }
              style={({ pressed }) => [
                styles.circleButton,
                {
                  backgroundColor: saved
                    ? colors.actionPrimary
                    : colors.heroCircleBackground,
                },
                pressed && styles.circleButtonPressed,
              ]}
            >
              <Feather
                name="heart"
                size={20}
                color={saved ? colors.actionOnPrimary : colors.textMuted}
              />
            </Pressable>
          </View>
        </View>

        <View
          style={[styles.body, { backgroundColor: colors.backgroundPrimary }]}
        >
          {photographer ? (
            <View style={styles.attributionRow}>
              <Text
                style={[styles.attributionText, { color: colors.textMuted }]}
              >
                {'Photo by '}
                <Text
                  style={[
                    styles.attributionLink,
                    { color: colors.actionPrimary },
                  ]}
                  onPress={() => {
                    if (photographerUrl) {
                      void Linking.openURL(photographerUrl);
                    }
                  }}
                >
                  {photographer}
                </Text>
                {provider ? (
                  <>
                    {' on '}
                    <Text
                      style={[
                        styles.attributionLink,
                        { color: colors.actionPrimary },
                      ]}
                      onPress={() => {
                        if (providerUrl) {
                          void Linking.openURL(providerUrl);
                        }
                      }}
                    >
                      {provider}
                    </Text>
                  </>
                ) : null}
              </Text>
              {photoPageUrl ? (
                <Pressable
                  onPress={() => void Linking.openURL(photoPageUrl)}
                  hitSlop={spacing[8]}
                  accessibilityRole="link"
                  accessibilityLabel="View original photo on Unsplash"
                >
                  <Feather
                    name="external-link"
                    size={13}
                    color={colors.actionPrimary}
                  />
                </Pressable>
              ) : null}
            </View>
          ) : null}

          <View style={styles.identity}>
            <View style={styles.regionRow}>
              <Text style={styles.flag}>{country.flag}</Text>
              <Text style={[styles.regionText, { color: colors.textMuted }]}>
                {`${country.region.toUpperCase()}  /  ${country.subregion.toUpperCase()}`}
              </Text>
            </View>

            <Text style={[styles.countryName, { color: colors.textHeading }]}>
              {country.name}
            </Text>
            <Text style={[styles.officialName, { color: colors.textSecondary }]}>
              {`Official name: ${country.officialName}`}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textHeading }]}>
              About this country
            </Text>
            <Text style={[styles.aboutText, { color: colors.textPrimary }]}>
              {country.about}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textHeading }]}>
              At a glance
            </Text>

            <View style={styles.factsGrid}>
              <View style={styles.factsRow}>
                <FactCard label="Capital city" value={country.capital} />
                <FactCard label="Population" value={country.population} />
              </View>

              <View style={styles.factsRow}>
                <FactCard label="Area" value={country.area} />
                <FactCard label="Currency" value={country.currency} />
              </View>

              <View style={styles.factsRow}>
                <FactCard label="Languages" value={country.languages} />
                <FactCard label="Time zone" value={country.timeZone} />
              </View>
            </View>

            <Text style={[styles.footnote, { color: colors.textMuted }]}>
              {`Region: ${country.region} · ${country.subregion}.`}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textHeading }]}>
              Border countries
            </Text>
            {borderItems.length === 0 ? (
              <Text
                style={[styles.borderEmptyText, { color: colors.textSecondary }]}
              >
                {`${country.name} has no land borders.`}
              </Text>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.nearbyList}
              >
                {borderItems.map((border) => (
                  <Pressable
                    key={border.key}
                    disabled={!border.id}
                    onPress={() => {
                      if (border.id) {
                        navigation.push('CountryDetails', {
                          countryId: border.id,
                        });
                      }
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`View ${border.name} details`}
                    style={({ pressed }) => [
                      styles.nearbyCard,
                      {
                        backgroundColor: colors.surfaceCard,
                        borderColor: colors.borderDefault,
                      },
                      pressed && border.id ? styles.nearbyCardPressed : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.nearbyText,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {border.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </View>

          {country.nearbyCountries && country.nearbyCountries.length > 0 ? (
            <View style={styles.section}>
              <Text
                style={[styles.sectionTitle, { color: colors.textHeading }]}
              >
                Across the sea
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.nearbyList}
              >
                {country.nearbyCountries.map((nearby) => (
                  <Pressable
                    key={nearby.id}
                    onPress={() =>
                      navigation.push('CountryDetails', {
                        countryId: nearby.id,
                      })
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`View ${nearby.name} details`}
                    style={({ pressed }) => [
                      styles.nearbyCard,
                      {
                        backgroundColor: colors.surfaceCard,
                        borderColor: colors.borderDefault,
                      },
                      pressed && styles.nearbyCardPressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.nearbyText,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {`${nearby.flag}  ${nearby.name}`}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View
        style={[
          styles.actionBar,
          {
            backgroundColor: colors.backgroundPrimary,
            borderTopColor: colors.borderDefault,
          },
        ]}
      >
        <AppButton
          title={saved ? 'Saved to Favourites' : 'Save to Favourites'}
          iconName={saved ? 'check' : 'heart'}
          variant={saved ? 'secondary' : 'primary'}
          onPress={() => dispatch(toggleFavourite(country.id))}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing[32],
  },
  hero: {
    height: 274,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 96,
  },
  heroControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: spacing[12],
    paddingHorizontal: layout.screenHorizontal,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  circleButton: {
    width: layout.touchTarget,
    height: layout.touchTarget,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleButtonPressed: {
    opacity: 0.85,
  },
  body: {
    paddingHorizontal: layout.screenHorizontal,
    paddingTop: spacing[24],
    gap: 20,
  },
  attributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    marginBottom: -spacing[12],
  },
  attributionText: {
    ...typography.caption,
    flexShrink: 1,
  },
  attributionLink: {
    textDecorationLine: 'underline',
  },
  identity: {
    gap: spacing[4],
  },
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  flag: {
    fontSize: 20,
  },
  regionText: {
    ...typography.caption,
    flexShrink: 1,
  },
  countryName: {
    fontFamily: fontFamilies.heading,
    fontSize: 38,
    fontWeight: '400',
    lineHeight: 52,
  },
  officialName: {
    ...typography.label,
  },
  section: {
    gap: spacing[8],
  },
  sectionTitle: {
    ...typography.section,
  },
  aboutText: {
    fontFamily: fontFamilies.body,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 20,
  },
  factsGrid: {
    gap: spacing[12],
    marginTop: spacing[4],
  },
  factsRow: {
    flexDirection: 'row',
    gap: spacing[12],
  },
  factCard: {
    flex: 1,
    minHeight: 68,
    justifyContent: 'center',
    gap: spacing[4],
  },
  factLabel: {
    ...typography.caption,
  },
  factValue: {
    ...typography.label,
  },
  footnote: {
    ...typography.caption,
    marginTop: spacing[4],
  },
  borderEmptyText: {
    ...typography.label,
  },
  nearbyList: {
    gap: spacing[12],
    marginTop: spacing[4],
  },
  nearbyCard: {
    minWidth: 160,
    height: 60,
    paddingHorizontal: spacing[16],
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nearbyCardPressed: {
    opacity: 0.75,
  },
  nearbyText: {
    ...typography.label,
  },
  actionBar: {
    borderTopWidth: 1,
    paddingHorizontal: layout.screenHorizontal,
    paddingVertical: spacing[12],
  },
});
