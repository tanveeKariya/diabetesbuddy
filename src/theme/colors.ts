export const Colors = {
  // Primary brand colors
  primary: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#3B82F6',
    600: '#2563EB',
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
  },
  // Teal/healthcare accent
  teal: {
    50: '#F0FDFA',
    100: '#CCFBF1',
    200: '#99F6E4',
    300: '#5EEAD4',
    400: '#2DD4BF',
    500: '#14B8A6',
    600: '#0D9488',
    700: '#0F766E',
    800: '#115E59',
    900: '#134E4A',
  },
  // Semantic glucose colors
  glucose: {
    low: '#EF4444',       // Red - Hypoglycemia
    lowBg: '#FEF2F2',
    lowBorder: '#FECACA',
    normal: '#22C55E',    // Green - Normal
    normalBg: '#F0FDF4',
    normalBorder: '#BBF7D0',
    high: '#F59E0B',      // Amber - Hyperglycemia
    highBg: '#FFFBEB',
    highBorder: '#FDE68A',
    veryHigh: '#DC2626',  // Dark red - Severely high
    veryHighBg: '#FEF2F2',
  },
  // Neutral grays
  neutral: {
    0: '#FFFFFF',
    50: '#F8FAFC',
    100: '#F1F5F9',
    200: '#E2E8F0',
    300: '#CBD5E1',
    400: '#94A3B8',
    500: '#64748B',
    600: '#475569',
    700: '#334155',
    800: '#1E293B',
    900: '#0F172A',
    950: '#020617',
  },
  // Status colors
  success: '#22C55E',
  successLight: '#F0FDF4',
  warning: '#F59E0B',
  warningLight: '#FFFBEB',
  error: '#EF4444',
  errorLight: '#FEF2F2',
  info: '#3B82F6',
  infoLight: '#EFF6FF',
  // Card / Surface
  surface: '#FFFFFF',
  surfaceVariant: '#F8FAFC',
  surfaceCard: '#FFFFFF',
  // Background
  background: '#F0F6FF',
  backgroundSecondary: '#EFF6FF',
  // Text
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textTertiary: '#94A3B8',
  textOnPrimary: '#FFFFFF',
  // Border
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  // Gradient stops
  gradientBlue: ['#3B82F6', '#1D4ED8'],
  gradientTeal: ['#14B8A6', '#0F766E'],
  gradientHealth: ['#3B82F6', '#14B8A6'],
  gradientSunrise: ['#F59E0B', '#EF4444'],
};

export const DarkColors = {
  primary: Colors.primary,
  teal: Colors.teal,
  glucose: Colors.glucose,
  neutral: Colors.neutral,
  surface: '#1E293B',
  surfaceVariant: '#0F172A',
  surfaceCard: '#1E293B',
  background: '#0F172A',
  backgroundSecondary: '#1E293B',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textTertiary: '#475569',
  textOnPrimary: '#FFFFFF',
  border: '#334155',
  borderLight: '#1E293B',
};
