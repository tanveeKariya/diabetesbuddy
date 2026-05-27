import { Colors, DarkColors } from './colors';
import { Typography, TextStyles } from './typography';
import { Spacing, BorderRadius, Shadow, Animation } from './spacing';

export const lightTheme = {
  colors: Colors,
  typography: Typography,
  textStyles: TextStyles,
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadow: Shadow,
  animation: Animation,
  isDark: false,
};

export const darkTheme = {
  colors: DarkColors,
  typography: Typography,
  textStyles: TextStyles,
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadow: Shadow,
  animation: Animation,
  isDark: true,
};

export type AppTheme = typeof lightTheme;

export { Colors, DarkColors, Typography, TextStyles, Spacing, BorderRadius, Shadow, Animation };
