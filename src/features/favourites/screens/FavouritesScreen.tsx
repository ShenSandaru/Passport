import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ScreenContainer } from '../../../components';
import type {
  MainStackParamList,
  MainTabParamList,
} from '../../../navigation/mainTypes';
import { colors, fontFamilies, spacing, typography } from '../../../theme';
import { CountryCard } from '../../countries/components/CountryCard';
import { EmptyState } from '../../countries/components/EmptyState';
import { useMockFavourites } from '../../countries/data/MockFavouritesContext';
import {
  SAMPLE_COUNTRIES,
  type SampleCountry,
} from '../../countries/data/sampleCountries';

type FavouritesScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Favourites'>,
  NativeStackScreenProps<MainStackParamList>
>;

function chunkIntoPairs(items: SampleCountry[]): SampleCountry[][] {
  const rows: SampleCountry[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }
  return rows;
}

export function FavouritesScreen({ navigation }: FavouritesScreenProps) {
  const { favouriteIds, toggleFavourite } = useMockFavourites();

  const savedCountries = useMemo(
    () => SAMPLE_COUNTRIES.filter((country) => favouriteIds.includes(country.id)),
    [favouriteIds],
  );

  const regionCount = useMemo(
    () => new Set(savedCountries.map((country) => country.region)).size,
    [savedCountries],
  );

  const countryRows = useMemo(
    () => chunkIntoPairs(savedCountries),
    [savedCountries],
  );

  return (
    <ScreenContainer
      scrollable
      edges={['top', 'left', 'right']}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headingBlock}>
        <Text style={styles.eyebrow}>YOUR COLLECTION</Text>
        <Text style={styles.title}>Your Wishlist</Text>
        <Text style={styles.subtitle}>The places you want to explore.</Text>
      </View>

      {savedCountries.length === 0 ? (
        <EmptyState
          title="Your journey starts here"
          subtitle="Save the countries you dream of visiting."
          actionLabel="Explore Countries"
          onAction={() => navigation.navigate('Explore')}
        />
      ) : (
        <>
          <View style={styles.countRow}>
            <Text style={styles.countText}>
              {`${savedCountries.length} saved ${
                savedCountries.length === 1 ? 'country' : 'countries'
              }`}
            </Text>
            <Text style={styles.regionsText}>
              {`${regionCount} ${
                regionCount === 1 ? 'region' : 'regions'
              } · endless possibilities`}
            </Text>
          </View>

          <View style={styles.grid}>
            {countryRows.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.gridRow}>
                {row.map((country) => (
                  <CountryCard
                    key={country.id}
                    country={country}
                    isFavourite
                    onPress={() =>
                      navigation.navigate('CountryDetails', {
                        countryId: country.id,
                      })
                    }
                    onToggleFavourite={() => toggleFavourite(country.id)}
                  />
                ))}
                {row.length === 1 ? <View style={styles.gridSpacer} /> : null}
              </View>
            ))}
          </View>

          <Text style={styles.footerNote}>
            A little dreaming is the start of every great journey.
          </Text>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing[16],
    gap: spacing[24],
  },
  headingBlock: {
    gap: spacing[4],
  },
  eyebrow: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  title: {
    ...typography.display,
    color: colors.primary,
  },
  subtitle: {
    fontFamily: fontFamilies.body,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
    color: colors.textSecondary,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countText: {
    ...typography.body,
    color: colors.primary,
  },
  regionsText: {
    ...typography.caption,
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
  footerNote: {
    fontFamily: fontFamilies.body,
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
    color: colors.textSecondary,
  },
});
