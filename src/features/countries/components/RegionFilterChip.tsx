import { Pressable, StyleSheet, Text } from 'react-native';

import {
  fontFamilies,
  layout,
  radius,
  spacing,
  useAppTheme,
} from '../../../theme';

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
  const { colors } = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        selected
          ? { backgroundColor: colors.actionPrimary }
          : {
              backgroundColor: colors.backgroundPrimary,
              borderWidth: 1,
              borderColor: colors.borderDefault,
            },
        pressed && styles.chipPressed,
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: selected ? colors.actionOnPrimary : colors.textSecondary,
          },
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
  chipPressed: {
    opacity: 0.85,
  },
  label: {
    fontFamily: fontFamilies.body,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
  },
});
