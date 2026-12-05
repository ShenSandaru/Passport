import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { fontFamilies, spacing, typography, useAppTheme } from '../../../theme';

export function PassportWordmark() {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container} accessibilityRole="header">
      <Ionicons name="globe-outline" size={24} color={colors.textHeading} />
      <Text style={[styles.wordmark, { color: colors.textHeading }]}>
        passport
      </Text>
      <Text style={[styles.registered, { color: colors.textHeading }]}>®</Text>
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
  },
  registered: {
    ...typography.caption,
  },
});
