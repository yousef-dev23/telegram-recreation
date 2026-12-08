import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Path, Pattern, Rect } from 'react-native-svg';

import { useTheme } from '@/theme/use-theme';

const TILE = 180;

/**
 * Conversation background: a vertical gradient with a light doodle pattern, in the spirit of
 * Telegram's default wallpaper. The doodles are original simple shapes drawn
 * here; Telegram's wallpaper artwork is not copied. One SVG pattern tile is
 * repeated by the renderer, so the cost does not grow with the screen size.
 */
export const ChatWallpaper = memo(function ChatWallpaper() {
  const { colors } = useTheme();
  const stroke = colors.wallpaperPattern;
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundImage: `linear-gradient(180deg, ${colors.wallpaperTop}, ${colors.wallpaperBottom})` }]}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id="doodles" patternUnits="userSpaceOnUse" width={TILE} height={TILE}>
            {/* speech bubble */}
            <Path d="M14 22 h34 a8 8 0 0 1 8 8 v14 a8 8 0 0 1 -8 8 h-20 l-10 8 v-8 h-4 a8 8 0 0 1 -8 -8 v-14 a8 8 0 0 1 8 -8 z" stroke={stroke} strokeWidth={2} fill="none" strokeLinejoin="round" />
            {/* star */}
            <Path d="M120 14 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1 z" stroke={stroke} strokeWidth={2} fill="none" strokeLinejoin="round" />
            {/* heart */}
            <Path d="M78 104 c-10 -10 -22 -2 -16 8 l16 16 16 -16 c6 -10 -6 -18 -16 -8 z" stroke={stroke} strokeWidth={2} fill="none" strokeLinejoin="round" />
            {/* paper plane */}
            <Path d="M140 92 l30 -12 -10 32 -8 -12 z M152 100 l18 -20" stroke={stroke} strokeWidth={2} fill="none" strokeLinejoin="round" />
            {/* rings and dots */}
            <Circle cx={30} cy={128} r={11} stroke={stroke} strokeWidth={2} fill="none" />
            <Circle cx={100} cy={60} r={3} fill={stroke} />
            <Circle cx={160} cy={160} r={4} stroke={stroke} strokeWidth={2} fill="none" />
            <Circle cx={56} cy={170} r={2.5} fill={stroke} />
            {/* squiggle */}
            <Path d="M96 158 q8 -10 16 0 t16 0 t16 0" stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round" />
            {/* plus */}
            <Path d="M10 84 h14 M17 77 v14" stroke={stroke} strokeWidth={2} strokeLinecap="round" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#doodles)" />
      </Svg>
    </View>
  );
});
