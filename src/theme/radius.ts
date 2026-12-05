export const radius = {
  sm: 16,
  md: 20,
  lg: 24,
  pill: 999,
} as const;

export type RadiusName = keyof typeof radius;
