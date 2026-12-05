import { useAppSelector } from '../app/hooks';
import { selectTheme } from '../features/theme/themeSlice';
import type { AppTheme } from './themes';

export function useAppTheme(): AppTheme {
  return useAppSelector(selectTheme);
}
