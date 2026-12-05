import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fontFamilies, layout, radius, spacing } from '../../../theme';

export interface RegionFilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function RegionFilterChip({
  label,
  selected,
  onPress,
}: RegionFilterChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        selected ? styles.chipSelected : styles.chipUnselected,
        pressed && styles.chipPressed,
      ]}
    >
      <Text
        style={[
          styles.label,
          selected ? styles.labelSelected : styles.labelUnselected,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: layout.touchTarget,
    paddingHorizontal: spacing[16],
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.primary,
  },
  chipUnselected: {
    backgroundColor: colors.ivory,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipPressed: {
    opacity: 0.85,
  },
  label: {
    fontFamily: fontFamilies.body,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
  },
  labelSelected: {
    color: colors.card,
  },
  labelUnselected: {
    color: colors.textSecondary,
  },
});
