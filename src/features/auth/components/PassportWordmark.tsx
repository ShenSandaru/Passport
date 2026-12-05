import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, fontFamilies, spacing, typography } from '../../../theme';

export function PassportWordmark() {
  return (
    <View style={styles.container} accessibilityRole="header">
      <Ionicons name="globe-outline" size={24} color={colors.primary} />
      <Text style={styles.wordmark}>passport</Text>
      <Text style={styles.registered}>®</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    gap: spacing[8],
  },
  wordmark: {
    fontFamily: fontFamilies.heading,
    fontSize: 26,
    fontWeight: '400',
    lineHeight: 36,
    color: colors.primary,
  },
  registered: {
    ...typography.caption,
    color: colors.primary,
  },
});
