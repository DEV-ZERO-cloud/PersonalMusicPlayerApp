import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { colors, spacing, radius, typography, shadows, transitions, zIndex, layout } from '../constants/design';

export const theme = {
  colors,
  spacing,
  radius,
  typography,
  shadows,
  transitions,
  zIndex,
  layout,
} as const;

export type Theme = typeof theme;

export function useTheme() {
  return useMemo(() => theme, []);
}

export function useStyles<T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>>(
  styleFactory: (theme: Theme) => T
): T {
  return useMemo(() => StyleSheet.create(styleFactory(theme)), []);
}

export function createStyles<T extends StyleSheet.NamedStyles<T>>(
  styleFactory: (theme: Theme) => T
): (theme: Theme) => T {
  return styleFactory;
}

export function mergeStyles<T extends Record<string, any>>(
  base: T,
  ...overrides: Array<Partial<T> | undefined>
): T {
  let result = { ...base };
  for (const override of overrides) {
    if (!override) continue;
    for (const key of Object.keys(override)) {
      if (override[key] !== undefined) {
        result = { ...result, [key]: { ...result[key], ...override[key] } };
      }
    }
  }
  return result;
}

export function cx(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}