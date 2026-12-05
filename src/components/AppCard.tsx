import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import {
  radius,
  shadows,
  spacing,
  useAppTheme,
  type RadiusName,
  type ShadowName,
  type SpacingName,
} from '../theme';

export interface AppCardProps {
  children: ReactNode;
  padding?: SpacingName;
  borderRadius?: RadiusName;
  shadow?: ShadowName;
  bordered?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function AppCard({
  children,
  padding = 16,
  borderRadius = 'sm',
  shadow = 'sm',
  bordered = true,
  onPress,
  style,
  accessibilityLabel,
}: AppCardProps) {
  const { colors } = useAppTheme();

  const cardStyle: StyleProp<ViewStyle> = [
    shadows[shadow],
    {
      backgroundColor: colors.surfaceCard,
      padding: spacing[padding],
      borderRadius: radius[borderRadius],
    },
    bordered && {
      borderWidth: 1,
      borderColor: colors.borderDefault,
    },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.92,
  },
});
