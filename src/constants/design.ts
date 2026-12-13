export const colors: Record<string, string> = {
  bg: '#0d0d11',
  surface: '#16161d',
  surfaceHigh: '#1f1f23',
  surfaceContainer: '#2a292e',
  border: '#24242a',
  borderSubtle: '#1e1e24',
  white: '#ffffff',
  muted: '#8e8e93',
  mutedLight: '#a8a8ae',
  primary: '#346cfa',
  primaryContainer: '#1e3ac8',
  primaryLight: '#5a8aff',
  onPrimary: '#ffffff',
  onSurface: '#ffffff',
  onSurfaceVariant: '#b8b8be',
  danger: '#ff453a',
  dangerContainer: '#4a1a18',
  success: '#30d158',
  warning: '#ff9f0a',
  focus: 'rgba(52, 108, 250, 0.3)',
  pressed: 'rgba(255, 255, 255, 0.08)',
  hover: 'rgba(255, 255, 255, 0.04)',
  overlay: 'rgba(13, 13, 17, 0.85)',
  overlayStrong: 'rgba(13, 13, 17, 0.92)',
  skeletonBase: '#1e1e24',
  skeletonHighlight: '#2a292e',
};

export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
};

export const radius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 9999,
};

export const typography = {
  displayLarge: { fontSize: 34, lineHeight: 42, fontWeight: '800' as const, letterSpacing: -1.2 },
  displayMedium: { fontSize: 28, lineHeight: 36, fontWeight: '700' as const, letterSpacing: -0.8 },
  displaySmall: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const, letterSpacing: -0.5 },
  headlineLarge: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const, letterSpacing: -0.4 },
  headlineMedium: { fontSize: 20, lineHeight: 26, fontWeight: '700' as const, letterSpacing: -0.3 },
  headlineSmall: { fontSize: 17, lineHeight: 24, fontWeight: '600' as const, letterSpacing: -0.2 },
  titleLarge: { fontSize: 15, lineHeight: 22, fontWeight: '600' as const },
  titleMedium: { fontSize: 13, lineHeight: 18, fontWeight: '600' as const },
  titleSmall: { fontSize: 11, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.5 },
  bodyLarge: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyMedium: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
  bodySmall: { fontSize: 11, lineHeight: 16, fontWeight: '400' as const },
  labelLarge: { fontSize: 13, lineHeight: 18, fontWeight: '600' as const, letterSpacing: 0.1 },
  labelMedium: { fontSize: 11, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.5 },
  labelSmall: { fontSize: 10, lineHeight: 14, fontWeight: '600' as const, letterSpacing: 0.8 },
  eyebrow: { fontSize: 9, lineHeight: 14, fontWeight: '800' as const, letterSpacing: 1.15, textTransform: 'uppercase' as const },
};

export const shadows = {
  none: { shadowOpacity: 0, elevation: 0 },
  xs: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.18, shadowRadius: 2, elevation: 2 },
  sm: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 },
  md: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.22, shadowRadius: 8, elevation: 5 },
  lg: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 16, elevation: 8 },
  xl: { shadowColor: '#000', shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.3, shadowRadius: 32, elevation: 12 },
  inner: { shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.15, shadowRadius: 4 },
};

export const transitions = {
  fast: 150,
  normal: 250,
  slow: 350,
  spring: { damping: 20, stiffness: 180 },
  springSnappy: { damping: 22, stiffness: 220 },
  springGentle: { damping: 18, stiffness: 120 },
};

export const zIndex = {
  base: 0,
  dropdown: 100,
  sticky: 200,
  fixed: 300,
  modalBackdrop: 400,
  modal: 500,
  popover: 600,
  tooltip: 700,
  toast: 800,
};

export const breakpoints = {
  sm: 375,
  md: 768,
  lg: 1024,
  xl: 1440,
};

export const layout = {
  screenPadding: 18,
  screenPaddingHorizontal: 18,
  contentMaxWidth: 428,
  headerHeight: 54,
  miniPlayerHeight: 72,
  bottomNavHeight: 84,
  tabBarHeight: 48,
};

export type ColorKey = keyof typeof colors;
export type SpacingKey = keyof typeof spacing;
export type RadiusKey = keyof typeof radius;
export type TypographyKey = keyof typeof typography;
export type ShadowKey = keyof typeof shadows;