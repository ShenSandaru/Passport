import { memo } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, layout, radius, spacing, typography } from '../../../theme';
import type { Country } from '../../../types/country';

export interface CountryCardProps {
  country: Country;
  isFavourite: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
  style?: StyleProp<ViewStyle>;
}

export const CountryCard = memo(function CountryCard({
  country,
  isFavourite,
  onPress,
  onToggleFavourite,
  style,
}: CountryCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${country.name} details`}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
        style,
      ]}
    >
      <View style={styles.imageWrapper}>
        <Image
          source={country.image}
          style={styles.image}
          resizeMode="cover"
          accessibilityLabel={country.name}
        />

        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onToggleFavourite();
          }}
          accessibilityRole="button"
          accessibilityLabel={
            isFavourite
              ? `Remove ${country.name} from favourites`
              : `Save ${country.name} to favourites`
          }
          style={({ pressed }) => [
            styles.favouriteButton,
            pressed && styles.favouriteButtonPressed,
          ]}
        >
          <Ionicons
            name={isFavourite ? 'heart' : 'heart-outline'}
            size={24}
            color={colors.primary}
          />
        </Pressable>
      </View>

      <View style={styles.summary}>
        <View style={styles.titleRow}>
          <Text style={styles.flag}>{country.flag}</Text>
          <Text style={styles.name} numberOfLines={1}>
            {country.name}
          </Text>
        </View>
        <Text style={styles.capital} numberOfLines={1}>
          {country.capital}
        </Text>
        <Text style={styles.region} numberOfLines={1}>
          {country.region.toUpperCase()}
        </Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.92,
  },
  imageWrapper: {
    height: 114,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  favouriteButton: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: layout.touchTarget,
    height: layout.touchTarget,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favouriteButtonPressed: {
    opacity: 0.85,
  },
  summary: {
    minHeight: 104,
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[12],
    justifyContent: 'center',
    gap: 2,
    backgroundColor: colors.card,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  flag: {
    fontSize: 18,
  },
  name: {
    ...typography.card,
    color: colors.text,
    flexShrink: 1,
  },
  capital: {
    ...typography.label,
    color: colors.text,
  },
  region: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
