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
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  AppButton,
  AppCard,
  LoadingIndicator,
  ScreenContainer,
} from '../../../components';
import type { MainStackParamList } from '../../../navigation/mainTypes';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  typography,
} from '../../../theme';
import type { Country } from '../../../types/country';
import { EmptyState } from '../components/EmptyState';
import { CountriesApiError, fetchCountryByCode } from '../countriesApi';
import { useMockFavourites } from '../data/MockFavouritesContext';

type CountryDetailsScreenProps = NativeStackScreenProps<
  MainStackParamList,
  'CountryDetails'
>;

interface FactItemProps {
  label: string;
  value: string;
}

function FactCard({ label, value }: FactItemProps) {
  return (
    <AppCard padding={12} shadow="none" bordered style={styles.factCard}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </AppCard>
  );
}

export function CountryDetailsScreen({
  navigation,
  route,
}: CountryDetailsScreenProps) {
  const { countryId, country: initialCountry } = route.params;
  const { countries, isFavourite, toggleFavourite } = useMockFavourites();

  const cachedCountry = useMemo(
    () => initialCountry ?? countries.find((item) => item.id === countryId),
    [initialCountry, countries, countryId],
  );

  const [country, setCountry] = useState<Country | null>(cachedCountry ?? null);
  const [isLoading, setIsLoading] = useState(!cachedCountry);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    fetchCountryByCode(countryId)
      .then((fullCountry) => {
        if (!isCancelled) {
          setCountry(fullCountry);
          setErrorMessage(null);
        }
      })
      .catch((error: unknown) => {
        if (!isCancelled && !cachedCountry) {
          if (error instanceof CountriesApiError) {
            setErrorMessage(error.message);
          } else {
            setErrorMessage('Unable to load country details.');
          }
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [countryId, cachedCountry, reloadKey]);

  const handleRetry = () => {
    setErrorMessage(null);
    setIsLoading(true);
    setReloadKey((prev) => prev + 1);
  };

  const borderLabels = useMemo(() => {
    if (!country) {
      return [];
    }

    const byCode = new Map(countries.map((item) => [item.id, item]));
    return country.borders.map((code) => {
      const match = byCode.get(code);
      return match ? `${match.flag}  ${match.name}` : code;
    });
  }, [country, countries]);

  if (isLoading && !country) {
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
          subtitle={errorMessage ?? 'We couldn’t load this destination.'}
          actionLabel="Retry"
          onAction={handleRetry}
        />
      </ScreenContainer>
    );
  }

  const saved = isFavourite(country.id);

  return (
    <ScreenContainer padded={false} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Image
            source={country.image}
            style={styles.heroImage}
            resizeMode="cover"
            accessibilityLabel={country.name}
          />
          <View style={styles.heroScrim} pointerEvents="none" />

          <View style={styles.heroControls}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Back to Explore"
              style={({ pressed }) => [
                styles.circleButton,
                pressed && styles.circleButtonPressed,
              ]}
            >
              <Ionicons name="chevron-back" size={24} color={colors.primary} />
            </Pressable>

            <Pressable
              onPress={() => toggleFavourite(country.id)}
              accessibilityRole="button"
              accessibilityLabel={
                saved ? 'Remove from favourites' : 'Save to favourites'
              }
              style={({ pressed }) => [
                styles.circleButton,
                pressed && styles.circleButtonPressed,
              ]}
            >
              <Ionicons
                name={saved ? 'heart' : 'heart-outline'}
                size={24}
                color={colors.primary}
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.identity}>
            <View style={styles.regionRow}>
              <Text style={styles.flag}>{country.flag}</Text>
              <Text style={styles.regionText}>
                {`${country.region.toUpperCase()}  /  ${country.subregion.toUpperCase()}`}
              </Text>
            </View>

            <Text style={styles.countryName}>{country.name}</Text>
            <Text style={styles.officialName}>
              {`Official name: ${country.officialName}`}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About this country</Text>
            <Text style={styles.aboutText}>{country.about}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>At a glance</Text>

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

            <Text style={styles.footnote}>
              {`Region: ${country.region} · ${country.subregion}.`}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Border countries</Text>
            {borderLabels.length === 0 ? (
              <Text style={styles.borderEmptyText}>
                {`${country.name} has no land borders.`}
              </Text>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.nearbyList}
              >
                {borderLabels.map((border) => (
                  <View key={border} style={styles.nearbyCard}>
                    <Text style={styles.nearbyText}>{border}</Text>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>

          {country.nearbyCountries && country.nearbyCountries.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Across the sea</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.nearbyList}
              >
                {country.nearbyCountries.map((nearby) => (
                  <View key={nearby.name} style={styles.nearbyCard}>
                    <Text style={styles.nearbyText}>
                      {`${nearby.flag}  ${nearby.name}`}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={styles.actionBar}>
        <AppButton
          title={saved ? 'Saved to Favourites' : 'Save to Favourites'}
          iconName={saved ? 'heart' : 'heart-outline'}
          onPress={() => toggleFavourite(country.id)}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  scrollContent: {
    paddingBottom: spacing[32],
    backgroundColor: colors.ivory,
  },
  hero: {
    height: 274,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: colors.deep,
    paddingTop: spacing[12],
    paddingHorizontal: layout.screenHorizontal,
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 96,
    backgroundColor: 'rgba(16, 47, 41, 0.16)',
  },
  heroControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  circleButton: {
    width: layout.touchTarget,
    height: layout.touchTarget,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleButtonPressed: {
    opacity: 0.85,
  },
  body: {
    backgroundColor: colors.ivory,
    paddingHorizontal: layout.screenHorizontal,
    paddingTop: spacing[24],
    gap: 20,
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
    color: colors.textSecondary,
  },
  countryName: {
    fontFamily: fontFamilies.heading,
    fontSize: 38,
    fontWeight: '400',
    lineHeight: 52,
    color: colors.primary,
  },
  officialName: {
    ...typography.label,
    color: colors.textSecondary,
  },
  section: {
    gap: spacing[8],
  },
  sectionTitle: {
    ...typography.section,
    color: colors.primary,
  },
  aboutText: {
    fontFamily: fontFamilies.body,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 20,
    color: colors.text,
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
    color: colors.textSecondary,
  },
  factValue: {
    ...typography.label,
    color: colors.text,
  },
  footnote: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing[4],
  },
  borderEmptyText: {
    ...typography.label,
    color: colors.textSecondary,
  },
  nearbyList: {
    gap: spacing[12],
    marginTop: spacing[4],
  },
  nearbyCard: {
    minWidth: 160,
    height: 60,
    paddingHorizontal: spacing[16],
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nearbyText: {
    ...typography.label,
    color: colors.text,
  },
  actionBar: {
    backgroundColor: colors.ivory,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: layout.screenHorizontal,
    paddingVertical: spacing[12],
  },
});
