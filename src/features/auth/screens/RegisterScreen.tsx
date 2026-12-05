import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
import { AuthApiError, registerUser } from '../authApi';
import { PassportWordmark } from '../components/PassportWordmark';

type RegisterScreenProps = NativeStackScreenProps<
  AuthStackParamList,
  'Register'
>;

interface RegisterFormErrors {
  fullName?: string;
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export function RegisterScreen({ navigation }: RegisterScreenProps) {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const clearFieldError = (field: keyof RegisterFormErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const nextErrors: RegisterFormErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    if (!username.trim()) {
      nextErrors.username = 'Please enter a username.';
    }

    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = 'Use at least 8 characters.';
    }

    if (!confirmPassword || confirmPassword !== password) {
      nextErrors.confirmPassword = 'Your passwords don’t match.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCreateAccount = async () => {
    setApiError(null);
    setSuccessMessage(null);

    if (!validate()) {
      return;
    }

    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts[0] ?? '';
    const lastName = nameParts.slice(1).join(' ');

    setIsSubmitting(true);
    try {
      const created = await registerUser({
        firstName,
        lastName,
        username,
        email,
        password,
      });
      setSuccessMessage(
        `Account created for ${created.firstName} (@${created.username}). Note: DummyJSON simulates registration and does not persist new accounts.`,
      );
    } catch (error) {
      if (error instanceof AuthApiError) {
        setApiError(error.message);
      } else {
        setApiError('Registration failed. Please try again.');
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

      <View style={styles.welcomeBlock}>
        <Text style={styles.title}>Create Your Account</Text>
        <Text style={styles.subtitle}>
          Start exploring the world with Passport.
        </Text>
      </View>

      <View style={styles.fields}>
        <AppInput
          label="Full name"
          value={fullName}
          onChangeText={(text) => {
            setFullName(text);
            clearFieldError('fullName');
          }}
          placeholder="Alex Morgan"
          autoCapitalize="words"
          textContentType="name"
          returnKeyType="next"
          error={errors.fullName}
        />

        <AppInput
          label="Username"
          value={username}
          onChangeText={(text) => {
            setUsername(text);
            clearFieldError('username');
          }}
          placeholder="alex.explores"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="username"
          returnKeyType="next"
          error={errors.username}
        />

        <AppInput
          label="Email"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            clearFieldError('email');
          }}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
          returnKeyType="next"
          error={errors.email}
        />

        <AppInput
          label="Password"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            clearFieldError('password');
          }}
          placeholder="Enter your password"
          secureTextEntry
          autoCapitalize="none"
          textContentType="newPassword"
          returnKeyType="next"
          error={errors.password}
        />

        <AppInput
          label="Confirm password"
          value={confirmPassword}
          onChangeText={(text) => {
            setConfirmPassword(text);
            clearFieldError('confirmPassword');
          }}
          placeholder="Enter your password"
          secureTextEntry
          autoCapitalize="none"
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={handleCreateAccount}
          error={errors.confirmPassword}
        />
      </View>

      <Text style={styles.termsText}>
        {'By joining, you agree to our Terms of Service\nand Privacy Policy.'}
      </Text>

      {apiError ? (
        <View style={styles.errorBanner} accessibilityRole="alert">
          <Text style={styles.errorBannerText}>{apiError}</Text>
        </View>
      ) : null}

      {successMessage ? (
        <View style={styles.successBanner} accessibilityRole="alert">
          <Text style={styles.successBannerText}>{successMessage}</Text>
        </View>
      ) : null}

      <AppButton
        title="Create Account"
        loading={isSubmitting}
        onPress={handleCreateAccount}
      />

      <View style={styles.footer}>
        <Text style={styles.footerPrompt}>Already have an account?</Text>
        <Pressable
          onPress={() => navigation.navigate('Login')}
          hitSlop={spacing[8]}
          accessibilityRole="button"
        >
          <Text style={styles.footerAction}>Sign In</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing[8],
    gap: spacing[16],
  },
  welcomeBlock: {
    gap: spacing[4],
  },
  title: {
    ...typography.title,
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
  termsText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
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
