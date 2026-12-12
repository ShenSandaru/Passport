import { memo } from 'react';
import {
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import {
  layout,
  radius,
  spacing,
  typography,
  useAppTheme,
} from '../../../theme';
import type { Country } from '../../../types/country';
import { useCountryImage } from '../hooks/useCountryImage';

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
  const { colors } = useAppTheme();
  const {
    imageSource,
    alt,
    photographer,
    photographerUrl,
    provider,
    providerUrl,
    onImageError,
  } = useCountryImage(country, 'card');

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${country.name} details`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surfaceCard,
          borderColor: colors.borderDefault,
        },
        pressed && styles.cardPressed,
        style,
      ]}
    >
      <View
        style={[styles.imageWrapper, { backgroundColor: colors.skeletonBase }]}
      >
        <Image
          source={imageSource}
          style={styles.image}
          resizeMode="cover"
          onError={onImageError}
          accessibilityLabel={alt}
        />

        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onToggleFavourite();
          }}
          accessibilityRole="button"
          accessibilityState={{ selected: isFavourite }}
          accessibilityLabel={
            isFavourite
              ? `Remove ${country.name} from favourites`
              : `Save ${country.name} to favourites`
          }
          style={({ pressed }) => [
            styles.favouriteButton,
            {
              backgroundColor: isFavourite
                ? colors.actionPrimary
                : colors.heroCircleBackground,
            },
            pressed && styles.favouriteButtonPressed,
          ]}
        >
          <Feather
            name="heart"
            size={20}
            color={isFavourite ? colors.actionOnPrimary : colors.textMuted}
          />
        </Pressable>
      </View>

      <View style={[styles.summary, { backgroundColor: colors.surfaceCard }]}>
        <View style={styles.titleRow}>
          <Text style={styles.flag}>{country.flag}</Text>
          <Text
            style={[styles.name, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            {country.name}
          </Text>
        </View>
        <Text
          style={[styles.capital, { color: colors.textPrimary }]}
          numberOfLines={1}
        >
          {country.capital}
        </Text>
        <Text
          style={[styles.region, { color: colors.textMuted }]}
          numberOfLines={1}
        >
          {country.region.toUpperCase()}
        </Text>
        {photographer ? (
          <Text
            style={[styles.attribution, { color: colors.textMuted }]}
            numberOfLines={2}
          >
            {'Photo by '}
            <Text
              accessibilityRole="link"
              style={[styles.attributionLink, { color: colors.actionPrimary }]}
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
                  accessibilityRole="link"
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
        ) : null}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderWidth: 1,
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
    flexShrink: 1,
  },
  capital: {
    ...typography.label,
  },
  region: {
    ...typography.caption,
  },
  attribution: {
    ...typography.caption,
    marginTop: spacing[4],
  },
  attributionLink: {
    textDecorationLine: 'underline',
  },
});
