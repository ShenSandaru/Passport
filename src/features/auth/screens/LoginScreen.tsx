import { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton, AppInput, ScreenContainer } from '../../../components';
import type { AuthStackParamList } from '../../../navigation/AuthNavigator';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  typography,
} from '../../../theme';
import { AuthApiError, getCurrentUser, loginUser } from '../authApi';
import { PassportWordmark } from '../components/PassportWordmark';

type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

interface LoginFormErrors {
  identifier?: string;
  password?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const loginHeroImage = require('../../../../assets/images/login-hero.png');

export function LoginScreen({ navigation }: LoginScreenProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [welcomeBanner, setWelcomeBanner] = useState<string | null>(null);

  const validate = (): boolean => {
    const nextErrors: LoginFormErrors = {};
    const trimmedIdentifier = identifier.trim();

    if (!trimmedIdentifier) {
      nextErrors.identifier = 'Please enter your email or username.';
    } else if (
      trimmedIdentifier.includes('@') &&
      !EMAIL_REGEX.test(trimmedIdentifier)
    ) {
      nextErrors.identifier = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSignIn = async () => {
    setApiError(null);
    setWelcomeBanner(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const loginData = await loginUser({
        username: identifier,
        password,
      });
      const currentUser = await getCurrentUser(loginData.accessToken);
      setWelcomeBanner(
        `Signed in as ${currentUser.firstName} ${currentUser.lastName} (@${currentUser.username}).`,
      );
    } catch (error) {
      if (error instanceof AuthApiError) {
        setApiError(error.message);
      } else {
        setApiError('Something went wrong while signing in. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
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
        <View style={styles.editorialBadge}>
          <Text style={styles.editorialBadgeText}>A WORLD OF POSSIBILITY</Text>
        </View>
      </View>

      <View style={styles.welcomeBlock}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Your next journey starts here.</Text>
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
            style={[styles.checkbox, rememberMe && styles.checkboxChecked]}
          >
            {rememberMe ? (
              <Ionicons name="checkmark" size={12} color={colors.card} />
            ) : null}
          </View>
          <Text style={styles.rememberMeText}>Remember me</Text>
        </Pressable>

        <Pressable
          onPress={() => {}}
          hitSlop={spacing[8]}
          accessibilityRole="button"
        >
          <Text style={styles.forgotPasswordText}>Forgot password?</Text>
        </Pressable>
      </View>

      {apiError ? (
        <View style={styles.errorBanner} accessibilityRole="alert">
          <Text style={styles.errorBannerText}>{apiError}</Text>
        </View>
      ) : null}

      {welcomeBanner ? (
        <View style={styles.successBanner} accessibilityRole="alert">
          <Text style={styles.successBannerText}>{welcomeBanner}</Text>
        </View>
      ) : null}

      <AppButton
        title="Sign In"
        loading={isSubmitting}
        onPress={handleSignIn}
      />

      <View style={styles.footer}>
        <Text style={styles.footerPrompt}>Don’t have an account?</Text>
        <Pressable
          onPress={() => navigation.navigate('Register')}
          hitSlop={spacing[8]}
          accessibilityRole="button"
        >
          <Text style={styles.footerAction}>Create one</Text>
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
    backgroundColor: colors.ivory,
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
    color: colors.primary,
  },
  welcomeBlock: {
    gap: spacing[4],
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
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  rememberMeText: {
    ...typography.label,
    color: colors.textSecondary,
  },
  forgotPasswordText: {
    ...typography.label,
    color: colors.primary,
  },
  errorBanner: {
    backgroundColor: '#F3E4E0',
    borderRadius: radius.sm,
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[12],
  },
  errorBannerText: {
    ...typography.label,
    color: colors.error,
  },
  successBanner: {
    backgroundColor: colors.sage,
    borderRadius: radius.sm,
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[12],
  },
  successBannerText: {
    ...typography.label,
    color: colors.primary,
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
    color: colors.textSecondary,
  },
  footerAction: {
    ...typography.label,
    color: colors.primary,
  },
});
