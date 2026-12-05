import { useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppButton, AppCard, ScreenContainer } from '../../../components';
import { colors, fontFamilies, radius, spacing, typography } from '../../../theme';
import { useMockFavourites } from '../../countries/data/MockFavouritesContext';
import {
  SAMPLE_COUNTRIES,
  SAMPLE_PROFILE,
} from '../../countries/data/sampleCountries';

export function ProfileScreen() {
  const [themePreference, setThemePreference] = useState<'Light' | 'Dark'>(
    'Light',
  );
  const { favouriteIds } = useMockFavourites();

  const savedCountries = useMemo(
    () => SAMPLE_COUNTRIES.filter((country) => favouriteIds.includes(country.id)),
    [favouriteIds],
  );

  const regionsExplored = useMemo(
    () => new Set(savedCountries.map((country) => country.region)).size,
    [savedCountries],
  );

  const handleToggleTheme = () => {
    setThemePreference((prev) => (prev === 'Light' ? 'Dark' : 'Light'));
  };

  return (
    <ScreenContainer
      scrollable
      edges={['top', 'left', 'right']}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headingBlock}>
        <Text style={styles.eyebrow}>A WORLD OF POSSIBILITY</Text>
        <Text style={styles.title}>Your Passport</Text>
      </View>

      <View style={styles.identity}>
        <Image
          source={SAMPLE_PROFILE.avatar}
          style={styles.avatar}
          resizeMode="cover"
          accessibilityLabel={SAMPLE_PROFILE.name}
        />
        <Text style={styles.name}>{SAMPLE_PROFILE.name}</Text>
        <Text style={styles.handle}>{SAMPLE_PROFILE.handle}</Text>
        <Text style={styles.email}>{SAMPLE_PROFILE.email}</Text>
      </View>

      <View style={styles.statsCard}>
        <View style={styles.statColumn}>
          <Text style={styles.statValue}>{savedCountries.length}</Text>
          <Text style={styles.statLabel}>Saved countries</Text>
        </View>

        <View style={styles.statColumn}>
          <Text style={styles.statValue}>{regionsExplored}</Text>
          <Text style={styles.statLabel}>Regions explored</Text>
        </View>
      </View>

      <View style={styles.settingsSection}>
        <Text style={styles.settingsTitle}>Settings</Text>

        <AppCard
          padding={16}
          shadow="none"
          bordered={false}
          onPress={handleToggleTheme}
          accessibilityLabel="Theme preference"
          style={styles.settingRow}
        >
          <Ionicons name="sunny-outline" size={24} color={colors.primary} />
          <Text style={styles.settingLabel}>Theme preference</Text>
          <Text style={styles.settingValue}>{themePreference}</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.primary} />
        </AppCard>

        <AppCard
          padding={16}
          shadow="none"
          bordered={false}
          onPress={() => {}}
          accessibilityLabel="About Passport"
          style={styles.settingRow}
        >
          <Ionicons
            name="information-circle-outline"
            size={24}
            color={colors.primary}
          />
          <Text style={styles.settingLabel}>About Passport</Text>
          <Text style={styles.settingValue}>{SAMPLE_PROFILE.appVersion}</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.primary} />
        </AppCard>
      </View>

      <AppButton title="Log out" variant="secondary" onPress={() => {}} />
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
  identity: {
    alignItems: 'center',
    gap: spacing[4],
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    marginBottom: spacing[4],
  },
  name: {
    fontFamily: fontFamilies.heading,
    fontSize: 24,
    fontWeight: '400',
    lineHeight: 34,
    color: colors.primary,
  },
  handle: {
    ...typography.label,
    color: colors.textSecondary,
  },
  email: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: colors.sage,
    borderRadius: radius.md,
    height: 98,
    alignItems: 'center',
  },
  statColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  statValue: {
    fontFamily: fontFamilies.heading,
    fontSize: 30,
    fontWeight: '400',
    lineHeight: 40,
    color: colors.primary,
  },
  statLabel: {
    fontFamily: fontFamilies.body,
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
    color: colors.primary,
  },
  settingsSection: {
    gap: spacing[8],
  },
  settingsTitle: {
    fontFamily: fontFamilies.heading,
    fontSize: 20,
    fontWeight: '400',
    lineHeight: 28,
    color: colors.primary,
  },
  settingRow: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  settingLabel: {
    flex: 1,
    fontFamily: fontFamilies.body,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
    color: colors.text,
  },
  settingValue: {
    fontFamily: fontFamilies.body,
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
    color: colors.textSecondary,
  },
});
