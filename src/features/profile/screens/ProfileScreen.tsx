import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton, AppCard, ScreenContainer } from '../../../components';
import {
  fontFamilies,
  radius,
  spacing,
  typography,
  useAppTheme,
} from '../../../theme';
import { logoutThunk, selectAuthUser } from '../../auth/authSlice';
import { SAMPLE_PROFILE } from '../../countries/data/sampleCountries';
import {
  selectFavouriteCount,
  selectFavouriteRegionsCount,
} from '../../favourites/favouritesSlice';
import { toggleThemeMode } from '../../theme/themeSlice';

export function ProfileScreen() {
  const { colors, isDark } = useAppTheme();
  const dispatch = useAppDispatch();
  const authUser = useAppSelector(selectAuthUser);
  const savedCount = useAppSelector(selectFavouriteCount);
  const regionsExplored = useAppSelector(selectFavouriteRegionsCount);

  const displayName = authUser
    ? `${authUser.firstName} ${authUser.lastName}`.trim() || authUser.username
    : SAMPLE_PROFILE.name;

  const displayHandle = authUser
    ? `@${authUser.username}`
    : SAMPLE_PROFILE.handle;

  const displayEmail = authUser?.email || SAMPLE_PROFILE.email;
  const avatarSource = SAMPLE_PROFILE.avatar;

  return (
    <ScreenContainer
      scrollable
      edges={['top', 'left', 'right']}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headingBlock}>
        <Text style={[styles.eyebrow, { color: colors.textMuted }]}>
          A WORLD OF POSSIBILITY
        </Text>
        <Text style={[styles.title, { color: colors.textHeading }]}>
          Your Passport
        </Text>
      </View>

      <View style={styles.identity}>
        <Image
          source={avatarSource}
          style={styles.avatar}
          resizeMode="cover"
          accessibilityLabel={displayName}
        />
        <Text style={[styles.name, { color: colors.textHeading }]}>
          {displayName}
        </Text>
        <Text style={[styles.handle, { color: colors.textSecondary }]}>
          {displayHandle}
        </Text>
        <Text style={[styles.email, { color: colors.textMuted }]}>
          {displayEmail}
        </Text>
      </View>

      <View
        style={[
          styles.statsCard,
          { backgroundColor: colors.statsCardBackground },
        ]}
      >
        <View style={styles.statColumn}>
          <Text style={[styles.statValue, { color: colors.statsCardText }]}>
            {savedCount}
          </Text>
          <Text style={[styles.statLabel, { color: colors.statsCardLabel }]}>
            Saved countries
          </Text>
        </View>

        <View style={styles.statColumn}>
          <Text style={[styles.statValue, { color: colors.statsCardText }]}>
            {regionsExplored}
          </Text>
          <Text style={[styles.statLabel, { color: colors.statsCardLabel }]}>
            Regions explored
          </Text>
        </View>
      </View>

      <View style={styles.settingsSection}>
        <Text style={[styles.settingsTitle, { color: colors.textHeading }]}>
          Settings
        </Text>

        <AppCard
          padding={16}
          shadow="none"
          bordered={isDark}
          onPress={() => dispatch(toggleThemeMode())}
          accessibilityLabel={`Theme preference: ${isDark ? 'Dark' : 'Light'}`}
          style={[
            styles.settingRow,
            isDark && { borderColor: colors.actionPrimary },
          ]}
        >
          <Ionicons
            name="sunny-outline"
            size={24}
            color={colors.iconPrimary}
          />
          <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>
            Theme preference
          </Text>
          <Text
            style={[
              styles.settingValue,
              { color: isDark ? colors.actionPrimary : colors.textSecondary },
            ]}
          >
            {isDark ? '✓ Dark' : 'Light'}
          </Text>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.iconPrimary}
          />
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
            color={colors.iconPrimary}
          />
          <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>
            About Passport
          </Text>
          <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
            {SAMPLE_PROFILE.appVersion}
          </Text>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.iconPrimary}
          />
        </AppCard>
      </View>

      <AppButton
        title="Log out"
        variant="secondary"
        onPress={() => void dispatch(logoutThunk())}
      />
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
  },
  handle: {
    ...typography.label,
  },
  email: {
    ...typography.caption,
  },
  statsCard: {
    flexDirection: 'row',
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
  },
  statLabel: {
    fontFamily: fontFamilies.body,
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
  },
  settingsSection: {
    gap: spacing[8],
  },
  settingsTitle: {
    fontFamily: fontFamilies.heading,
    fontSize: 20,
    fontWeight: '400',
    lineHeight: 28,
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
  },
  settingValue: {
    fontFamily: fontFamilies.body,
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
  },
});
