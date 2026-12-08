import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { createContext, useEffect, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { useAppearanceStore } from '@/store/appearance-store';
import { buildColors, type ThemeColors } from './tokens';

export type Theme = {
  isDark: boolean;
  colors: ThemeColors;
  messageTextSize: number;
  bubbleRadius: number;
};

export const ThemeContext = createContext<Theme | null>(null);

/** Builds the theme from the persisted appearance store and applies it app-wide. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const themeMode = useAppearanceStore((s) => s.themeMode);
  const accent = useAppearanceStore((s) => s.accent);
  const messageTextSize = useAppearanceStore((s) => s.messageTextSize);
  const bubbleRadius = useAppearanceStore((s) => s.bubbleRadius);

  const isDark = themeMode === 'system' ? systemScheme === 'dark' : themeMode === 'dark';
  const colors = buildColors(isDark, accent);
  const theme: Theme = { isDark, colors, messageTextSize, bubbleRadius };

  const base = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      background: colors.bg,
      card: colors.surface,
      text: colors.textPrimary,
      border: colors.divider,
    },
  };

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.bg).catch(() => {});
  }, [colors.bg]);

  return (
    <ThemeContext.Provider value={theme}>
      <NavigationThemeProvider value={navigationTheme}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        {children}
      </NavigationThemeProvider>
    </ThemeContext.Provider>
  );
}
