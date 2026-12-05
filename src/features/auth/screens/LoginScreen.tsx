import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton, AppInput, ScreenContainer } from '../../../components';
import type { AuthStackParamList } from '../../../navigation/AuthNavigator';
import {
  fontFamilies,
  layout,
  radius,
  spacing,
  typography,
  useAppTheme,
} from '../../../theme';
import {
  clearAuthError,
  loginThunk,
  selectAuthError,
  selectAuthStatus,
} from '../authSlice';
import { PassportWordmark } from '../components/PassportWordmark';
import { validateLoginForm, type LoginFormErrors } from '../validation';

type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const loginHeroImage = require('../../../../assets/images/login-hero.png');

export function LoginScreen({ navigation }: LoginScreenProps) {
  const { colors } = useAppTheme();
  const dispatch = useAppDispatch();
  const authStatus = useAppSelector(selectAuthStatus);
  const apiError = useAppSelector(selectAuthError);
  const isSubmitting = authStatus === 'loading';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<LoginFormErrors>({});

  const validate = (): boolean => {
    const nextErrors = validateLoginForm({ identifier, password });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSignIn = () => {
    if (apiError) {
      dispatch(clearAuthError());
    }

    if (!validate()) {
      return;
    }

    void dispatch(
      loginThunk({
        username: identifier,
        password,
      }),
    );
  };

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      contentContainerStyle={styles.content}
    >
      <PassportWordmark />

      <View style={styles.heroCard}>
        <Image
          source={loginHeroImage}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          accessibilityLabel="Alpine village landscape"
        />
        <View
          style={[
            styles.editorialBadge,
            { backgroundColor: colors.badgeBackground },
          ]}
        >
          <Text
            style={[styles.editorialBadgeText, { color: colors.badgeText }]}
          >
            A WORLD OF POSSIBILITY
          </Text>
        </View>
      </View>

      <View style={styles.welcomeBlock}>
        <Text style={[styles.title, { color: colors.textHeading }]}>
          Welcome Back
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Your next journey starts here.
        </Text>
      </View>

      <View style={styles.fields}>
        <AppInput
          label="Email or username"
          value={identifier}
          onChangeText={(text) => {
            setIdentifier(text);
            if (errors.identifier) {
              setErrors((prev) => ({ ...prev, identifier: undefined }));
            }
            if (apiError) {
              dispatch(clearAuthError());
            }
          }}
          placeholder="Enter your email or username"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="username"
          returnKeyType="next"
          error={errors.identifier}
        />

        <AppInput
          label="Password"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (errors.password) {
              setErrors((prev) => ({ ...prev, password: undefined }));
            }
            if (apiError) {
              dispatch(clearAuthError());
            }
          }}
          placeholder="Enter your password"
          secureTextEntry
          autoCapitalize="none"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={handleSignIn}
          error={errors.password}
        />
      </View>

      <View style={styles.optionsRow}>
        <Pressable
          onPress={() => setRememberMe((prev) => !prev)}
          style={styles.rememberMe}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: rememberMe }}
        >
          <View
            style={[
              styles.checkbox,
              {
                borderColor: rememberMe
                  ? colors.actionPrimary
                  : colors.borderDefault,
                backgroundColor: rememberMe
                  ? colors.actionPrimary
                  : colors.inputBackground,
              },
            ]}
          >
            {rememberMe ? (
              <Ionicons
                name="checkmark"
                size={12}
                color={colors.actionOnPrimary}
              />
            ) : null}
          </View>
          <Text
            style={[styles.rememberMeText, { color: colors.textSecondary }]}
          >
            Remember me
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {}}
          hitSlop={spacing[8]}
          accessibilityRole="button"
        >
          <Text
            style={[
              styles.forgotPasswordText,
              { color: colors.actionPrimary },
            ]}
          >
            Forgot password?
          </Text>
        </Pressable>
      </View>

      {apiError ? (
        <View
          style={[
            styles.errorBanner,
            { backgroundColor: colors.statusErrorSurface },
          ]}
          accessibilityRole="alert"
        >
          <Text
            style={[styles.errorBannerText, { color: colors.statusError }]}
          >
            {apiError}
          </Text>
        </View>
      ) : null}

      <AppButton
        title="Sign In"
        loading={isSubmitting}
        onPress={handleSignIn}
      />

      <View style={styles.footer}>
        <Text style={[styles.footerPrompt, { color: colors.textSecondary }]}>
          Don’t have an account?
        </Text>
        <Pressable
          onPress={() => navigation.navigate('Register')}
          hitSlop={spacing[8]}
          accessibilityRole="button"
        >
          <Text
            style={[styles.footerAction, { color: colors.actionPrimary }]}
          >
            Create one
          </Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing[8],
    gap: 20,
  },
  heroCard: {
    height: 168,
    width: '100%',
    borderRadius: radius.md,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: spacing[16],
  },
  editorialBadge: {
    alignSelf: 'flex-start',
    height: 28,
    paddingHorizontal: spacing[12],
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editorialBadgeText: {
    fontFamily: fontFamilies.body,
    fontSize: 8,
    fontWeight: '400',
    letterSpacing: 0.4,
  },
  welcomeBlock: {
    gap: spacing[4],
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
  fields: {
    gap: spacing[12],
  },
  optionsRow: {
    minHeight: spacing[32],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rememberMe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    minHeight: spacing[32],
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rememberMeText: {
    ...typography.label,
  },
  forgotPasswordText: {
    ...typography.label,
  },
  errorBanner: {
    borderRadius: radius.sm,
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[12],
  },
  errorBannerText: {
    ...typography.label,
  },
  footer: {
    minHeight: layout.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[4],
  },
  footerPrompt: {
    ...typography.label,
  },
  footerAction: {
    ...typography.label,
  },
});
