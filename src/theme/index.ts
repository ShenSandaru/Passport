import { colors } from './colors';
import { radius } from './radius';
import { shadows } from './shadows';
import { layout, spacing } from './spacing';
import { fontFamilies, typography } from './typography';

export { colors } from './colors';
export type { ColorName } from './colors';
export { radius } from './radius';
export type { RadiusName } from './radius';
export { shadows } from './shadows';
export type { ShadowName } from './shadows';
export { layout, spacing } from './spacing';
export type { SpacingName } from './spacing';
export { fontFamilies, typography } from './typography';
export type { TypographyName } from './typography';
export {
  darkSemanticColors,
  darkTheme,
  getThemeByMode,
  lightSemanticColors,
  lightTheme,
} from './themes';
export type { AppTheme, SemanticColors, ThemeMode } from './themes';
export { useAppTheme } from './useAppTheme';

export const theme = {
  colors,
  fontFamilies,
  typography,
  spacing,
  layout,
  radius,
  shadows,
} as const;

export type Theme = typeof theme;
