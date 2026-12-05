import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppButton } from '../../../components';
import { fontFamilies, spacing, useAppTheme } from '../../../theme';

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
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      <Ionicons name="globe-outline" size={64} color={colors.iconAccent} />
      <Text style={[styles.title, { color: colors.textHeading }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {subtitle}
      </Text>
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
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fontFamilies.body,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
    textAlign: 'center',
  },
});
