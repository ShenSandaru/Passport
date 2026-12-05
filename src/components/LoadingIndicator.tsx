import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, spacing, typography } from '../theme';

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
  color = colors.primary,
  message,
  layout = 'vertical',
  fullScreen = false,
  style,
}: LoadingIndicatorProps) {
  return (
    <View
      style={[
        styles.container,
        layout === 'horizontal' && styles.horizontal,
        fullScreen && styles.fullScreen,
        style,
      ]}
      accessibilityRole="progressbar"
      accessibilityLabel={message ?? 'Loading'}
    >
      <ActivityIndicator size={size} color={color} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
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
    backgroundColor: colors.ivory,
  },
  message: {
    ...typography.label,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
