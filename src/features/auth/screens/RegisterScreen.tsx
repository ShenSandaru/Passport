import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
  clearRegisterState,
  registerThunk,
  selectRegisterError,
  selectRegisterMessage,
  selectRegisterStatus,
} from '../authSlice';
import { PassportWordmark } from '../components/PassportWordmark';
import {
  validateRegisterForm,
  type RegisterFormErrors,
} from '../validation';

type RegisterScreenProps = NativeStackScreenProps<
  AuthStackParamList,
  'Register'
>;

export function RegisterScreen({ navigation }: RegisterScreenProps) {
  const { colors } = useAppTheme();
  const dispatch = useAppDispatch();
  const registerStatus = useAppSelector(selectRegisterStatus);
  const apiError = useAppSelector(selectRegisterError);
  const successMessage = useAppSelector(selectRegisterMessage);
  const isSubmitting = registerStatus === 'loading';

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<RegisterFormErrors>({});

  useEffect(() => {
    return () => {
      dispatch(clearRegisterState());
    };
  }, [dispatch]);

  const clearFieldError = (field: keyof RegisterFormErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const nextErrors = validateRegisterForm({
      fullName,
      username,
      email,
      password,
      confirmPassword,
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCreateAccount = () => {
    if (!validate()) {
      return;
    }

    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts[0] ?? '';
    const lastName = nameParts.slice(1).join(' ');

    void dispatch(
      registerThunk({
        firstName,
        lastName,
        username,
        email,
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

      <View style={styles.welcomeBlock}>
        <Text style={[styles.title, { color: colors.textHeading }]}>
          Create Your Account
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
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

      <Text style={[styles.termsText, { color: colors.textMuted }]}>
        {'By joining, you agree to our Terms of Service\nand Privacy Policy.'}
      </Text>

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

      {successMessage ? (
        <View
          style={[
            styles.successBanner,
            { backgroundColor: colors.statusSuccessSurface },
          ]}
          accessibilityRole="alert"
        >
          <Text
            style={[
              styles.successBannerText,
              { color: colors.statusSuccess },
            ]}
          >
            {successMessage}
          </Text>
        </View>
      ) : null}

      <AppButton
        title="Create Account"
        loading={isSubmitting}
        onPress={handleCreateAccount}
      />

      <View style={styles.footer}>
        <Text style={[styles.footerPrompt, { color: colors.textSecondary }]}>
          Already have an account?
        </Text>
        <Pressable
          onPress={() => navigation.navigate('Login')}
          hitSlop={spacing[8]}
          accessibilityRole="button"
        >
          <Text
            style={[styles.footerAction, { color: colors.actionPrimary }]}
          >
            Sign In
          </Text>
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
  termsText: {
    ...typography.caption,
    textAlign: 'center',
  },
  errorBanner: {
    borderRadius: radius.sm,
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[12],
  },
  errorBannerText: {
    ...typography.label,
  },
  successBanner: {
    borderRadius: radius.sm,
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[12],
  },
  successBannerText: {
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
