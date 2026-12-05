import { colors as lightPalette } from './colors';
import { radius } from './radius';
import { shadows } from './shadows';
import { layout, spacing } from './spacing';
import { fontFamilies, typography } from './typography';

export type ThemeMode = 'light' | 'dark';

export interface SemanticColors {
  backgroundPrimary: string;
  backgroundSecondary: string;
  surfaceElevated: string;
  surfaceCard: string;
  inputBackground: string;
  textPrimary: string;
  textHeading: string;
  textSecondary: string;
  textMuted: string;
  textDisabled: string;
  actionPrimary: string;
  actionPressed: string;
  actionOnPrimary: string;
  actionDisabled: string;
  actionSecondaryBackground: string;
  actionSecondaryText: string;
  actionSecondaryPressed: string;
  borderDefault: string;
  borderFocus: string;
  statusError: string;
  statusErrorSurface: string;
  statusSuccess: string;
  statusSuccessSurface: string;
  skeletonBase: string;
  imageOnImage: string;
  imageScrim: string;
  iconPrimary: string;
  iconAccent: string;
  tabBarBackground: string;
  tabBarActive: string;
  tabBarInactive: string;
  statsCardBackground: string;
  statsCardText: string;
  statsCardLabel: string;
  heroCircleBackground: string;
  heroCircleIcon: string;
  heroHeartIcon: string;
  badgeBackground: string;
  badgeText: string;
}

export interface AppTheme {
  mode: ThemeMode;
  isDark: boolean;
  statusBarStyle: 'dark' | 'light';
  colors: SemanticColors;
  fontFamilies: typeof fontFamilies;
  typography: typeof typography;
  spacing: typeof spacing;
  layout: typeof layout;
  radius: typeof radius;
  shadows: typeof shadows;
}

export const lightSemanticColors: SemanticColors = {
  backgroundPrimary: lightPalette.ivory,
  backgroundSecondary: lightPalette.sage,
  surfaceElevated: lightPalette.card,
  surfaceCard: lightPalette.card,
  inputBackground: lightPalette.card,
  textPrimary: lightPalette.text,
  textHeading: lightPalette.primary,
  textSecondary: lightPalette.textSecondary,
  textMuted: lightPalette.textSecondary,
  textDisabled: lightPalette.textSecondary,
  actionPrimary: lightPalette.primary,
  actionPressed: lightPalette.deep,
  actionOnPrimary: lightPalette.card,
  actionDisabled: lightPalette.sage,
  actionSecondaryBackground: lightPalette.ivory,
  actionSecondaryText: lightPalette.primary,
  actionSecondaryPressed: lightPalette.sage,
  borderDefault: lightPalette.border,
  borderFocus: lightPalette.primary,
  statusError: lightPalette.error,
  statusErrorSurface: '#F3E4E0',
  statusSuccess: lightPalette.primary,
  statusSuccessSurface: lightPalette.sage,
  skeletonBase: lightPalette.border,
  imageOnImage: lightPalette.card,
  imageScrim: 'rgba(16, 47, 41, 0.16)',
  iconPrimary: lightPalette.primary,
  iconAccent: lightPalette.primary,
  tabBarBackground: lightPalette.ivory,
  tabBarActive: lightPalette.primary,
  tabBarInactive: lightPalette.textSecondary,
  statsCardBackground: lightPalette.sage,
  statsCardText: lightPalette.primary,
  statsCardLabel: lightPalette.primary,
  heroCircleBackground: lightPalette.card,
  heroCircleIcon: lightPalette.primary,
  heroHeartIcon: lightPalette.primary,
  badgeBackground: lightPalette.ivory,
  badgeText: lightPalette.primary,
};

// Exact Figma Dark Theme Design System tokens (node 26:747 — "Forest after dusk")
export const darkSemanticColors: SemanticColors = {
  backgroundPrimary: '#102F29',
  backgroundSecondary: '#173F35',
  surfaceElevated: '#1C3932',
  surfaceCard: '#173F35',
  inputBackground: '#1C3932',
  textPrimary: '#F8F6F0',
  textHeading: '#F8F6F0',
  textSecondary: '#C1CCC4',
  textMuted: '#91A49A',
  textDisabled: '#91A49A',
  actionPrimary: '#C49A55',
  actionPressed: '#D4AE72',
  actionOnPrimary: '#102F29',
  actionDisabled: '#355248',
  actionSecondaryBackground: '#102F29',
  actionSecondaryText: '#F8F6F0',
  actionSecondaryPressed: '#1C3932',
  borderDefault: '#355248',
  borderFocus: '#C49A55',
  statusError: '#E07870',
  statusErrorSurface: '#452F2B',
  statusSuccess: '#8CC5A0',
  statusSuccessSurface: '#1C3932',
  skeletonBase: '#355248',
  imageOnImage: '#F8F6F0',
  imageScrim: 'rgba(16, 47, 41, 0.35)',
  iconPrimary: '#C1CCC4',
  iconAccent: '#C49A55',
  tabBarBackground: '#102F29',
  tabBarActive: '#C49A55',
  tabBarInactive: '#91A49A',
  statsCardBackground: '#173F35',
  statsCardText: '#F8F6F0',
  statsCardLabel: '#C1CCC4',
  heroCircleBackground: '#1C3932',
  heroCircleIcon: '#F8F6F0',
  heroHeartIcon: '#C49A55',
  badgeBackground: '#102F29',
  badgeText: '#F8F6F0',
};

export const lightTheme: AppTheme = {
  mode: 'light',
  isDark: false,
  statusBarStyle: 'dark',
  colors: lightSemanticColors,
  fontFamilies,
  typography,
  spacing,
  layout,
  radius,
  shadows,
};

export const darkTheme: AppTheme = {
  mode: 'dark',
  isDark: true,
  statusBarStyle: 'light',
  colors: darkSemanticColors,
  fontFamilies,
  typography,
  spacing,
  layout,
  radius,
  shadows,
};

export function getThemeByMode(mode: ThemeMode): AppTheme {
  return mode === 'dark' ? darkTheme : lightTheme;
}
