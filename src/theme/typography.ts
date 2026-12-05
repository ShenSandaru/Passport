import type { TextStyle } from 'react-native';

export const fontFamilies = {
  heading: 'Playfair Display',
  body: 'Inter',
} as const;

const headingFontStyle = (fontSize: number): TextStyle => ({
  fontFamily: fontFamilies.heading,
  fontSize,
  fontWeight: '400',
  lineHeight: fontSize * 1.45,
});

const bodyFontStyle = (fontSize: number): TextStyle => ({
  fontFamily: fontFamilies.body,
  fontSize,
  fontWeight: '400',
  lineHeight: fontSize * 1.45,
});

export const typography = {
  display: headingFontStyle(32),
  title: headingFontStyle(28),
  section: headingFontStyle(22),
  card: headingFontStyle(18),
  body: bodyFontStyle(14),
  label: bodyFontStyle(12),
  caption: bodyFontStyle(10),
} as const;

export type TypographyName = keyof typeof typography;
