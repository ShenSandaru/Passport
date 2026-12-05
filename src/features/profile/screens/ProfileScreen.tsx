import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  AppButton,
  AppCard,
  AppInput,
  ScreenContainer,
} from '../../../components';
import {
  fontFamilies,
  layout,
  radius,
  spacing,
  typography,
  useAppTheme,
} from '../../../theme';
import {
  logoutThunk,
  selectAuthUser,
  updateProfileThunk,
} from '../../auth/authSlice';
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

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [formErrors, setFormErrors] = useState<{
    firstName?: string;
    username?: string;
    email?: string;
  }>({});
  const [isSaving, setIsSaving] = useState(false);

  const displayName = authUser
    ? `${authUser.firstName} ${authUser.lastName}`.trim() || authUser.username
    : SAMPLE_PROFILE.name;

  const displayHandle = authUser
    ? `@${authUser.username}`
    : SAMPLE_PROFILE.handle;

  const displayEmail = authUser?.email || SAMPLE_PROFILE.email;
  const avatarSource = SAMPLE_PROFILE.avatar;

  const handleOpenEdit = () => {
    const fallbackParts = SAMPLE_PROFILE.name.split(' ');
    setFirstName(authUser?.firstName ?? fallbackParts[0] ?? '');
    setLastName(authUser?.lastName ?? fallbackParts.slice(1).join(' '));
    setUsername(
      authUser?.username ?? SAMPLE_PROFILE.handle.replace(/^@+/, ''),
    );
    setEmail(authUser?.email ?? SAMPLE_PROFILE.email);
    setFormErrors({});
    setIsEditOpen(true);
  };

  const handleSaveProfile = async () => {
    const trimmedFirstName = firstName.trim();
    const trimmedUsername = username.trim().replace(/^@+/, '');
    const trimmedEmail = email.trim();

    const nextErrors: {
      firstName?: string;
      username?: string;
      email?: string;
    } = {};

    if (!trimmedFirstName) {
      nextErrors.firstName = 'First name is required.';
    }
    if (!trimmedUsername) {
      nextErrors.username = 'Username is required.';
    } else if (/\s/.test(trimmedUsername)) {
      nextErrors.username = 'Username cannot contain spaces.';
    }
    if (!trimmedEmail) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setIsSaving(true);
    try {
      await dispatch(
        updateProfileThunk({
          firstName: trimmedFirstName,
          lastName: lastName.trim(),
          username: trimmedUsername,
          email: trimmedEmail,
        }),
      );
      setIsEditOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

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
        <View
          style={[
            styles.avatarRing,
            {
              borderColor: colors.borderDefault,
              backgroundColor: colors.backgroundPrimary,
            },
          ]}
        >
          <Image
            source={avatarSource}
            style={styles.avatar}
            resizeMode="cover"
            accessibilityLabel={displayName}
          />
        </View>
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
          bordered={false}
          onPress={handleOpenEdit}
          accessibilityLabel="Edit profile"
          style={styles.settingRow}
        >
          <Feather
            name="edit-2"
            size={20}
            color={colors.iconPrimary}
          />
          <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>
            Edit profile
          </Text>
          <Feather
            name="chevron-right"
            size={20}
            color={colors.iconPrimary}
          />
        </AppCard>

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
          <Feather
            name="sun"
            size={22}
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
          <Feather
            name="chevron-right"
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
          <Feather
            name="info"
            size={22}
            color={colors.iconPrimary}
          />
          <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>
            About Passport
          </Text>
          <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
            {SAMPLE_PROFILE.appVersion}
          </Text>
          <Feather
            name="chevron-right"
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

      <Modal
        visible={isEditOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsEditOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: colors.surfaceCard,
                borderColor: colors.borderDefault,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textHeading }]}>
                Edit profile
              </Text>
              <Pressable
                onPress={() => setIsEditOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Close edit profile"
                hitSlop={spacing[8]}
                style={styles.modalCloseButton}
              >
                <Feather name="x" size={22} color={colors.iconPrimary} />
              </Pressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalForm}
            >
              <AppInput
                label="First name"
                value={firstName}
                onChangeText={(value) => {
                  setFirstName(value);
                  if (formErrors.firstName) {
                    setFormErrors((prev) => ({ ...prev, firstName: undefined }));
                  }
                }}
                placeholder="First name"
                autoCapitalize="words"
                error={formErrors.firstName}
              />

              <AppInput
                label="Last name"
                value={lastName}
                onChangeText={setLastName}
                placeholder="Last name"
                autoCapitalize="words"
              />

              <AppInput
                label="Username"
                value={username}
                onChangeText={(value) => {
                  setUsername(value);
                  if (formErrors.username) {
                    setFormErrors((prev) => ({ ...prev, username: undefined }));
                  }
                }}
                placeholder="username"
                autoCapitalize="none"
                autoCorrect={false}
                error={formErrors.username}
              />

              <AppInput
                label="Email"
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  if (formErrors.email) {
                    setFormErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                error={formErrors.email}
              />

              <View style={styles.modalActions}>
                <AppButton
                  title="Save changes"
                  onPress={() => void handleSaveProfile()}
                  loading={isSaving}
                />
                <AppButton
                  title="Cancel"
                  variant="secondary"
                  onPress={() => setIsEditOpen(false)}
                  disabled={isSaving}
                />
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1.5,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[4],
  },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderTopWidth: 1,
    paddingHorizontal: layout.screenHorizontal,
    paddingTop: spacing[24],
    paddingBottom: spacing[24],
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[16],
  },
  modalTitle: {
    ...typography.section,
  },
  modalCloseButton: {
    width: layout.touchTarget,
    height: layout.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalForm: {
    gap: spacing[12],
    paddingBottom: spacing[8],
  },
  modalActions: {
    marginTop: spacing[8],
    gap: spacing[8],
  },
});
