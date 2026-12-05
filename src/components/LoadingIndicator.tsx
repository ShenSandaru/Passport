import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { spacing, typography, useAppTheme } from '../theme';

export interface LoadingIndicatorProps {
  size?: 'small' | 'large';
  color?: string;
  message?: string;
  layout?: 'vertical' | 'horizontal';
  fullScreen?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function LoadingIndicator({
  size = 'large',
  color,
  message,
  layout = 'vertical',
  fullScreen = false,
  style,
}: LoadingIndicatorProps) {
  const { colors } = useAppTheme();
  const spinnerColor = color ?? colors.actionPrimary;

  return (
    <View
      style={[
        styles.container,
        layout === 'horizontal' && styles.horizontal,
        fullScreen && [
          styles.fullScreen,
          { backgroundColor: colors.backgroundPrimary },
        ],
        style,
      ]}
      accessibilityRole="progressbar"
      accessibilityLabel={message ?? 'Loading'}
    >
      <ActivityIndicator size={size} color={spinnerColor} />
      {message ? (
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[16],
    gap: spacing[8],
  },
  horizontal: {
    flexDirection: 'row',
  },
  fullScreen: {
    flex: 1,
  },
  message: {
    ...typography.label,
    textAlign: 'center',
  },
});
