import { useState, type ComponentProps } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { radius, spacing, typography, useAppTheme } from '../theme';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export interface AppInputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  secureTextEntry?: boolean;
  leftIcon?: IoniconName;
  rightIcon?: IoniconName;
  onRightIconPress?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const ICON_SIZE = 24;

export function AppInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry = false,
  leftIcon,
  rightIcon,
  onRightIconPress,
  containerStyle,
  editable = true,
  onFocus,
  onBlur,
  ...rest
}: AppInputProps) {
  const { colors } = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const hasError = Boolean(error);
  const showPasswordToggle = secureTextEntry && !rightIcon;
  const resolvedRightIcon: IoniconName | undefined = showPasswordToggle
    ? isPasswordVisible
      ? 'eye-off-outline'
      : 'eye-outline'
    : rightIcon;

  const handleRightIconPress = () => {
    if (showPasswordToggle) {
      setIsPasswordVisible((prev) => !prev);
      return;
    }
    onRightIconPress?.();
  };

  const borderColor = hasError
    ? colors.statusError
    : isFocused
      ? colors.borderFocus
      : colors.borderDefault;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <Text style={[styles.label, { color: colors.textPrimary }]}>
          {label}
        </Text>
      ) : null}

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: editable
              ? colors.inputBackground
              : colors.backgroundPrimary,
            borderColor,
          },
          !editable && styles.inputDisabled,
        ]}
      >
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={ICON_SIZE}
            color={hasError ? colors.statusError : colors.textSecondary}
          />
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          editable={editable}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, { color: colors.textPrimary }]}
          {...rest}
        />

        {resolvedRightIcon ? (
          <Pressable
            onPress={handleRightIconPress}
            disabled={!showPasswordToggle && !onRightIconPress}
            hitSlop={spacing[8]}
            accessibilityRole={
              showPasswordToggle || onRightIconPress ? 'button' : undefined
            }
            accessibilityLabel={
              showPasswordToggle
                ? isPasswordVisible
                  ? 'Hide password'
                  : 'Show password'
                : undefined
            }
          >
            <Ionicons
              name={resolvedRightIcon}
              size={ICON_SIZE}
              color={showPasswordToggle ? colors.iconPrimary : colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>

      {hasError ? (
        <Text
          style={[styles.errorText, { color: colors.statusError }]}
          accessibilityRole="alert"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    ...typography.label,
    marginBottom: spacing[4],
  },
  inputContainer: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing[16],
  },
  inputDisabled: {
    opacity: 0.6,
  },
  input: {
    flex: 1,
    ...typography.body,
    paddingVertical: spacing[12],
  },
  errorText: {
    ...typography.label,
    marginTop: spacing[4],
  },
});
