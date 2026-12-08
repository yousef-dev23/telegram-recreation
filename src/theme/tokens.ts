/**
 * Design tokens (modeled on the Telegram Android v13 look).
 * Weights: '400' regular, '700' emphasis. '500' is never used for emphasis (it renders poorly in Arabic on Android).
 */
import type { TextStyle } from 'react-native';

export const ACCENTS = ['#229AF0', '#2FB8C6', '#4FAE4E', '#8E6CF0', '#F09A37', '#E5578E', '#E25454'] as const;
export const DEFAULT_ACCENT = ACCENTS[0];

export type ThemeColors = {
  accent: string;
  accentSoft: string;
  bg: string;
  bgGrouped: string;
  surface: string;
  surfaceElevated: string;
  keypadKey: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textOnAccent: string;
  divider: string;
  outline: string;
  danger: string;
  success: string;
  scrim: string;
  ripple: string;
  tabBar: string;
  shadow: string;
  /** Search pill fill (surfaceSearch). */
  searchFill: string;
  /** Unread badge of a muted chat. */
  badgeMuted: string;
  /** Text that is accent-colored in light and primary in dark: chat list brand title, preview sender names. */
  accentText: string;
  /** Light dim behind popup menus (the menu screenshot only slightly darkens the screen). */
  menuScrim: string;
  /** Online dot on avatars (Telegram's green online indicator). */
  online: string;
  /** Icon tiles in grouped cards. */
  tileBlue: string;
  tileGreen: string;
  // Conversation
  bubbleIn: string;
  bubbleOut: string;
  /** Time inside bubbles. */
  bubbleInMeta: string;
  bubbleOutMeta: string;
  /** Wallpaper gradient (top → bottom) and the doodle stroke drawn over it. */
  wallpaperTop: string;
  wallpaperBottom: string;
  wallpaperPattern: string;
  /** Date separator / service pill. */
  datePill: string;
  datePillText: string;
  composer: string;
};

/** Mixes `hex` over `base` with opacity `alpha` (0..1) and returns an opaque hex color. */
export function mix(hex: string, base: string, alpha: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r1, g1, b1] = p(hex);
  const [r2, g2, b2] = p(base);
  const c = (a: number, b: number) => Math.round(a * alpha + b * (1 - alpha)).toString(16).padStart(2, '0');
  return `#${c(r1, r2)}${c(g1, g2)}${c(b1, b2)}`;
}

/** Outgoing bubble: Telegram's green for the default (blue) and green accents, else an accent tint. */
function outgoingBubble(isDark: boolean, accent: string): string {
  const classic = accent === DEFAULT_ACCENT || accent === '#4FAE4E';
  if (isDark) return classic ? '#2B5278' : mix(accent, '#17212B', 0.45);
  return classic ? '#EFFEDD' : mix(accent, '#FFFFFF', 0.14);
}

export function buildColors(isDark: boolean, accent: string): ThemeColors {
  if (isDark) {
    return {
      accent,
      accentSoft: mix(accent, '#1D2733', 0.18),
      bg: '#1D2733',
      bgGrouped: '#151E27',
      surface: '#1D2733',
      surfaceElevated: '#2D3542',
      keypadKey: '#2D3542',
      textPrimary: '#FFFFFF',
      textSecondary: '#7D8B99',
      textTertiary: '#5E6B78',
      textOnAccent: '#FFFFFF',
      divider: '#26313D',
      outline: '#3A4654',
      danger: '#EF5350',
      success: '#5FBF5C',
      scrim: 'rgba(0,0,0,0.5)',
      ripple: 'rgba(255,255,255,0.08)',
      tabBar: 'rgba(27,37,47,0.94)',
      shadow: '#000000',
      searchFill: '#2D3542',
      badgeMuted: '#4A5868',
      accentText: '#FFFFFF',
      menuScrim: 'rgba(0,0,0,0.25)',
      online: '#4BCB1C',
      tileBlue: '#3E9BF2',
      tileGreen: '#4CC75C',
      bubbleIn: '#222E3A',
      bubbleOut: outgoingBubble(true, accent),
      bubbleInMeta: '#7D8B99',
      bubbleOutMeta: '#8CBCE6',
      wallpaperTop: '#1E2B3A',
      wallpaperBottom: '#16202B',
      wallpaperPattern: 'rgba(255,255,255,0.05)',
      datePill: 'rgba(44,58,71,0.9)',
      datePillText: '#FFFFFF',
      composer: '#212D3B',
    };
  }
  return {
    accent,
    accentSoft: mix(accent, '#FFFFFF', 0.12),
    bg: '#FFFFFF',
    bgGrouped: '#F1F1F3',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    keypadKey: '#F0F0F0',
    textPrimary: '#222222',
    textSecondary: '#707579',
    textTertiary: '#9D9EA0',
    textOnAccent: '#FFFFFF',
    divider: '#E9E9EB',
    outline: '#DADCE0',
    danger: '#E53935',
    success: '#4FAE4E',
    scrim: 'rgba(0,0,0,0.35)',
    ripple: 'rgba(0,0,0,0.08)',
    tabBar: 'rgba(255,255,255,0.94)',
    shadow: '#000000',
    searchFill: '#F1F1F3',
    badgeMuted: '#B9BEC3',
    accentText: accent,
    menuScrim: 'rgba(0,0,0,0.04)',
    online: '#4BCB1C',
    tileBlue: '#3E9BF2',
    tileGreen: '#4CC75C',
    bubbleIn: '#FFFFFF',
    bubbleOut: outgoingBubble(false, accent),
    bubbleInMeta: '#A1AAB3',
    bubbleOutMeta: accent === DEFAULT_ACCENT || accent === '#4FAE4E' ? '#5FAF5A' : mix(accent, '#000000', 0.8),
    wallpaperTop: '#B5D08E',
    wallpaperBottom: '#7FB089',
    wallpaperPattern: 'rgba(40,80,30,0.13)',
    datePill: 'rgba(60,90,60,0.38)',
    datePillText: '#FFFFFF',
    composer: '#FFFFFF',
  };
}

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;

export const radii = { field: 8, key: 14, card: 16, pill: 999 } as const;

export const sizes = {
  headerButton: 48,
  fab: 56,
  tabBarHeight: 64,
  tabBarSideMargin: 24,
  field: 56,
  keypadKeyHeight: 50,
  primaryButton: 52,
  hitTarget: 48,
  chatRowAvatar: 54,
  searchPill: 42,
  /** Contact / member rows. */
  contactRowAvatar: 46,
  /** Icon tile in grouped-card action rows. */
  actionTile: 30,
} as const;

export const weight = { regular: '400', bold: '700' } as const satisfies Record<string, TextStyle['fontWeight']>;

/** Font sizes (sp). Arabic line height is applied by arText()/arTextInLtr() in utils/rtl.ts. */
export const fontSize = {
  display: 24,
  title: 20,
  profileName: 22,
  headline: 17,
  body: 16,
  preview: 15,
  caption: 13,
  label: 12,
} as const;
