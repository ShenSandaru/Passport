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

import { radius, spacing, typography, useAppTheme } from '../theme';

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
  const { colors } = useAppTheme();
  const isDisabled = disabled || loading;

  const contentColor = disabled
    ? colors.textDisabled
    : variant === 'primary'
      ? colors.actionOnPrimary
      : variant === 'secondary'
        ? colors.actionSecondaryText
        : colors.actionPrimary;

  const getVariantStyle = (): ViewStyle => {
    if (disabled && variant === 'primary') {
      return { backgroundColor: colors.actionDisabled };
    }
    if (variant === 'primary') {
      return { backgroundColor: colors.actionPrimary };
    }
    if (variant === 'secondary') {
      return {
        backgroundColor: colors.actionSecondaryBackground,
        borderWidth: 1,
        borderColor: colors.borderDefault,
      };
    }
    return {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.actionPrimary,
    };
  };

  const getPressedStyle = (): ViewStyle => {
    if (variant === 'primary') {
      return { backgroundColor: colors.actionPressed };
    }
    return { backgroundColor: colors.actionSecondaryPressed };
  };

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
        getVariantStyle(),
        pressed && !isDisabled && getPressedStyle(),
        disabled && variant !== 'primary' && styles.disabled,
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
