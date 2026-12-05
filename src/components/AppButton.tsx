import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius, spacing, typography } from '../theme';

export type AppButtonVariant = 'primary' | 'secondary' | 'outline';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  iconName?: ComponentProps<typeof Ionicons>['name'];
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const ICON_SIZE = 24;

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  iconName,
  icon,
  iconPosition = 'left',
  fullWidth = true,
  style,
  accessibilityLabel,
}: AppButtonProps) {
  const isDisabled = disabled || loading;

  const contentColor =
    variant === 'primary' ? colors.card : colors.primary;

  const renderIcon = () => {
    if (icon) {
      return icon;
    }
    if (iconName) {
      return <Ionicons name={iconName} size={ICON_SIZE} color={contentColor} />;
    }
    return null;
  };

  const renderedIcon = renderIcon();

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        fullWidth && styles.fullWidth,
        variantStyles[variant],
        pressed && !isDisabled && pressedVariantStyles[variant],
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={contentColor} />
      ) : (
        <View style={styles.content}>
          {renderedIcon && iconPosition === 'left' ? renderedIcon : null}
          <Text
            style={[styles.label, { color: contentColor }]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {renderedIcon && iconPosition === 'right' ? renderedIcon : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.sm,
    paddingHorizontal: spacing[24],
    paddingVertical: spacing[12],
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[8],
  },
  label: {
    ...typography.body,
  },
  disabled: {
    opacity: 0.5,
  },
});

const variantStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.ivory,
    borderWidth: 1,
    borderColor: colors.border,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
  },
});

const pressedVariantStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.deep,
  },
  secondary: {
    backgroundColor: colors.sage,
  },
  outline: {
    backgroundColor: colors.sage,
  },
});
