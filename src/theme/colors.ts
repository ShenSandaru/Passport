export const colors = {
  primary: '#173F35',
  deep: '#102F29',
  ivory: '#F8F6F0',
  card: '#FFFFFF',
  sage: '#DCE6DD',
  gold: '#C49A55',
  text: '#202923',
  textSecondary: '#7B827C',
  border: '#E8E6DF',
  error: '#C65B50',
} as const;

export type ColorName = keyof typeof colors;
