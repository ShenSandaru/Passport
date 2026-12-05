import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { ScreenContainer } from '../../../components';
import type {
  MainStackParamList,
  MainTabParamList,
} from '../../../navigation/mainTypes';
import {
  fontFamilies,
  spacing,
  typography,
  useAppTheme,
} from '../../../theme';
import type { Country } from '../../../types/country';
import { CountryCard } from '../../countries/components/CountryCard';
import { EmptyState } from '../../countries/components/EmptyState';
import {
  selectFavouriteCount,
  selectFavouriteCountries,
  selectFavouriteRegionsCount,
  toggleFavourite,
} from '../favouritesSlice';

type FavouritesScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Favourites'>,
  NativeStackScreenProps<MainStackParamList>
>;

function chunkIntoPairs(items: Country[]): Country[][] {
  const rows: Country[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }
  return rows;
}

export function FavouritesScreen({ navigation }: FavouritesScreenProps) {
  const { colors } = useAppTheme();
  const dispatch = useAppDispatch();
  const savedCountries = useAppSelector(selectFavouriteCountries);
  const savedCount = useAppSelector(selectFavouriteCount);
  const regionCount = useAppSelector(selectFavouriteRegionsCount);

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
        <Text style={[styles.eyebrow, { color: colors.textMuted }]}>
          YOUR COLLECTION
        </Text>
        <Text style={[styles.title, { color: colors.textHeading }]}>
          Your Wishlist
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          The places you want to explore.
        </Text>
      </View>

      {savedCount === 0 ? (
        <EmptyState
          title="Your journey starts here"
          subtitle="Save the countries you dream of visiting."
          actionLabel="Explore Countries"
          onAction={() => navigation.navigate('Explore')}
        />
      ) : (
        <>
          <View style={styles.countRow}>
            <Text style={[styles.countText, { color: colors.textHeading }]}>
              {`${savedCount} saved ${
                savedCount === 1 ? 'country' : 'countries'
              }`}
            </Text>
            <Text style={[styles.regionsText, { color: colors.textMuted }]}>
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

          <Text style={[styles.footerNote, { color: colors.textSecondary }]}>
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
  },
  title: {
    ...typography.display,
  },
  subtitle: {
    fontFamily: fontFamilies.body,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
  },
  countRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  countText: {
    ...typography.body,
  },
  regionsText: {
    ...typography.caption,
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
  },
});
