export const spacing = {
  4: 4,
  8: 8,
  12: 12,
  16: 16,
  24: 24,
  32: 32,
} as const;

export const layout = {
  screenHorizontal: spacing[24],
  screenTop: spacing[32],
  touchTarget: 48,
  cardWidth: 342,
} as const;

export type SpacingName = keyof typeof spacing;
