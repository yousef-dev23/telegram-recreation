import { Delete } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { radii, sizes } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onClear?: () => void;
  backspaceLabel: string;
};

const ROWS: [string, string][][] = [
  [['1', ''], ['2', 'ABC'], ['3', 'DEF']],
  [['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO']],
  [['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ']],
];

/** Telegram's custom numeric keypad (always LTR). The system keyboard never opens on auth screens. */
export function PhoneKeypad({ onDigit, onBackspace, onClear, backspaceLabel }: Props) {
  const { colors } = useTheme();

  // The clip view rounds the Android ripple (a ripple on the Pressable itself draws square).
  const keyShell = (k: string, label: string, onPress: () => void, content: ReactNode, onLongPress?: () => void) => (
    <View key={k} style={[styles.cell, { backgroundColor: colors.keypadKey }]}>
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        android_ripple={{ color: colors.ripple }}
        style={styles.press}
      >
        {content}
      </Pressable>
    </View>
  );

  const digitKey = (digit: string, letters: string) =>
    keyShell(
      digit,
      digit,
      () => onDigit(digit),
      <>
        <Text style={[styles.digit, { color: colors.textPrimary }]} maxFontSizeMultiplier={1.2}>
          {digit}
        </Text>
        {/* Letter hints do not scale with the system font: at 1.3, «PQRS»/«WXYZ» no longer fit beside the digit
            and were cut to «PQ…» (device QA 2026-12-05). The digits still scale. */}
        <Text style={[styles.letters, { color: colors.textTertiary }]} numberOfLines={1} maxFontSizeMultiplier={1}>
          {letters}
        </Text>
      </>,
    );

  return (
    <View style={styles.pad}>
      {ROWS.map((row, i) => (
        <View key={i} style={styles.row}>
          {row.map(([d, l]) => digitKey(d, l))}
        </View>
      ))}
      <View style={styles.row}>
        <View style={styles.cell} />
        {digitKey('0', '+')}
        {keyShell(
          'backspace',
          backspaceLabel,
          onBackspace,
          <View style={styles.center}>
            <Delete size={28} color={colors.textPrimary} strokeWidth={2} />
          </View>,
          onClear,
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { direction: 'ltr', paddingHorizontal: 11, gap: 7 },
  row: { flexDirection: 'row', gap: 7 },
  cell: { flex: 1, height: sizes.keypadKeyHeight, borderRadius: radii.key + 4, overflow: 'hidden' },
  press: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingStart: 26, paddingEnd: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', marginStart: -14 },
  digit: { fontSize: 28, width: 34 },
  letters: { flex: 1, fontSize: 15, textAlign: 'center', letterSpacing: 0.5 },
});
