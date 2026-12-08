import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/theme/use-theme';

export type CodeStatus = 'idle' | 'error' | 'success';

type Props = {
  value: string;
  length: number;
  status: CodeStatus;
};

/**
 * Verification code boxes. Sizes from Telegram's CodeFieldContainer.java:
 * 34×42dp, 7dp gap, 1.5dp border, 4dp radius, 20sp bold digit. Always LTR.
 */
export function CodeInput({ value, length, status }: Props) {
  const { colors } = useTheme();
  const shake = useSharedValue(0);
  const pop = useSharedValue(1);

  useEffect(() => {
    if (status === 'error') {
      shake.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 70 }),
        withTiming(-8, { duration: 70 }),
        withTiming(8, { duration: 70 }),
        withTiming(0, { duration: 50 }),
      );
    } else if (status === 'success') {
      pop.value = withSequence(withTiming(1.12, { duration: 120 }), withSpring(1));
    }
  }, [status, shake, pop]);

  const animated = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }, { scale: pop.value }] }));

  const borderFor = (i: number) => {
    if (status === 'error') return colors.danger;
    if (status === 'success') return colors.success;
    if (i === Math.min(value.length, length - 1)) return colors.accent;
    return colors.outline;
  };

  return (
    <Animated.View style={[styles.row, animated]} accessibilityLabel={`${value.length} / ${length}`}>
      {Array.from({ length }, (_, i) => (
        <View key={i} style={[styles.box, { borderColor: borderFor(i) }]}>
          <Text style={[styles.digit, { color: status === 'error' ? colors.danger : colors.textPrimary }]} maxFontSizeMultiplier={1.2}>
            {value[i] ?? ''}
          </Text>
        </View>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { direction: 'ltr', flexDirection: 'row', gap: 7, justifyContent: 'center' },
  box: {
    width: 34,
    height: 42,
    borderWidth: 1.5,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { fontSize: 20, fontWeight: '700' },
});
