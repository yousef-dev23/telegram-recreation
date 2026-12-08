import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { ACCENTS, DEFAULT_ACCENT } from '@/theme/tokens';
import { createSafeJsonStorage } from './storage';

export type ThemeMode = 'light' | 'dark' | 'system';

type AppearanceState = {
  themeMode: ThemeMode;
  accent: string;
  /** Message text size, 12–30 (default 16). */
  messageTextSize: number;
  /** Bubble corner radius, 0–17 (default 17). */
  bubbleRadius: number;
  setThemeMode: (mode: ThemeMode) => void;
  setAccent: (accent: string) => void;
  setMessageTextSize: (size: number) => void;
  setBubbleRadius: (radius: number) => void;
  /** Back to the defaults (light, blue, 16, 17). */
  reset: () => void;
};

export const APPEARANCE_DEFAULTS = { themeMode: 'light' as ThemeMode, accent: DEFAULT_ACCENT as string, messageTextSize: 16, bubbleRadius: 17 };

export const useAppearanceStore = create<AppearanceState>()(
  persist(
    (set) => ({
      ...APPEARANCE_DEFAULTS,
      setThemeMode: (themeMode) => set({ themeMode }),
      // Only palette colors: bubbles and contrast are designed for these (tokens.ts).
      setAccent: (accent) => {
        if ((ACCENTS as readonly string[]).includes(accent)) set({ accent });
      },
      setMessageTextSize: (size) => set({ messageTextSize: Math.min(30, Math.max(12, Math.round(size))) }),
      setBubbleRadius: (radius) => set({ bubbleRadius: Math.min(17, Math.max(0, Math.round(radius))) }),
      reset: () => set({ ...APPEARANCE_DEFAULTS }),
    }),
    {
      name: 'appearance',
      version: 1,
      storage: createSafeJsonStorage<Pick<AppearanceState, 'themeMode' | 'accent' | 'messageTextSize' | 'bubbleRadius'>>('appearance-store'),
      partialize: ({ themeMode, accent, messageTextSize, bubbleRadius }) => ({
        themeMode,
        accent,
        messageTextSize,
        bubbleRadius,
      }),
    },
  ),
);
