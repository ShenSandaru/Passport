import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppButton } from '../../../components';
import { colors, fontFamilies, spacing } from '../../../theme';

export interface EmptyStateProps {
  title: string;
  subtitle: string;
  actionLabel: string;
  onAction: () => void;
}

export function EmptyState({
  title,
  subtitle,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Ionicons name="globe-outline" size={64} color={colors.primary} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      <AppButton title={actionLabel} variant="secondary" onPress={onAction} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing[32],
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[16],
  },
  title: {
    fontFamily: fontFamilies.heading,
    fontSize: 24,
    fontWeight: '400',
    lineHeight: 34,
    color: colors.primary,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fontFamilies.body,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
