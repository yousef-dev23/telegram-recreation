import { StyleSheet, Text, View, type ColorValue } from 'react-native';
import Svg, { Defs, Mask, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/theme/use-theme';

/**
 * Original double-bubble "Chats" glyph (approved decision 2026-12-04; drawn for this project, not
 * copied from Telegram). 24×24 grid: a front bubble with its tail at the bottom-left, and a back
 * bubble at the top-right whose overlapped part is masked out, so the outline version stays clean.
 */
const FRONT = 'M3 20 L4.3 16.1 A7 6.3 0 1 1 7 18.2 Z';
const BACK = 'M21.3 16 L18 14 A6 5.2 0 1 1 19.9 12.5 Z';

type Props = {
  focused: boolean;
  color: ColorValue;
  size: number;
  /** Unread chats (muted excluded); 0 hides the badge. */
  badge: number;
};

export function ChatsTabIcon({ focused, color, size, badge }: Props) {
  const { colors } = useTheme();
  const stroke = focused ? 0 : 1.7;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Defs>
          {/* Everything except the front bubble plus a 2-unit gap around it. */}
          <Mask id="chats-tab-back" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
            <Rect x="0" y="0" width="24" height="24" fill="#FFFFFF" />
            <Path d={FRONT} fill="#000000" stroke="#000000" strokeWidth={focused ? 2.6 : 2.2} strokeLinejoin="round" />
          </Mask>
        </Defs>
        <Path
          d={BACK}
          mask="url(#chats-tab-back)"
          fill={focused ? color : 'none'}
          stroke={focused ? 'none' : color}
          strokeWidth={stroke}
          strokeLinejoin="round"
        />
        <Path d={FRONT} fill={focused ? color : 'none'} stroke={focused ? 'none' : color} strokeWidth={stroke} strokeLinejoin="round" />
      </Svg>
      {badge > 0 ? (
        <View
          style={[
            styles.badge,
            { backgroundColor: colors.accent, borderColor: focused ? colors.accentSoft : colors.surface },
          ]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Text style={[styles.badgeText, { color: colors.textOnAccent }]} maxFontSizeMultiplier={1}>
            {badge > 99 ? '99+' : badge}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -6,
    left: '62%',
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 11, fontWeight: '700', includeFontPadding: false },
});
