import { useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';

import { useTheme } from '@/theme/use-theme';
import { fractionOf, valueFromPosition } from './slider-math';

type Props = {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  accessibilityLabel: string;
};

const THUMB = 22;

/**
 * Telegram-style slider ("حجم خط الرسائل", "زوايا الرسالة"): thin track,
 * accent fill and a round thumb. Built on the View responder system (no new dependency). LTR like the reference:
 * smaller values on the left. Accessible as an adjustable control (volume keys / swipe up-down in TalkBack).
 */
export function Slider({ value, min, max, step = 1, onChange, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  // View responder props (not PanResponder): the closures see the current props, no refs needed.
  const update = (x: number) => {
    const next = valueFromPosition(x - THUMB / 2, width - THUMB, min, max, step);
    if (next !== value) onChange(next);
  };

  const fill = fractionOf(value, min, max) * Math.max(0, width - THUMB);

  return (
    <View
      style={styles.touch}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min, max, now: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        const delta = e.nativeEvent.actionName === 'increment' ? step : -step;
        onChange(Math.min(max, Math.max(min, value + delta)));
      }}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      // Keep the drag while inside a ScrollView.
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e: GestureResponderEvent) => update(e.nativeEvent.locationX)}
      onResponderMove={(e: GestureResponderEvent) => update(e.nativeEvent.locationX)}
    >
      <View pointerEvents="none" style={[styles.track, { backgroundColor: colors.divider }]}>
        <View style={[styles.fill, { width: fill + THUMB / 2, backgroundColor: colors.accent }]} />
      </View>
      <View pointerEvents="none" style={[styles.thumb, { left: fill, backgroundColor: colors.accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { direction: 'ltr', height: 40, justifyContent: 'center' },
  track: { height: 4, borderRadius: 2, marginHorizontal: THUMB / 2, overflow: 'hidden' },
  fill: { position: 'absolute', left: -THUMB / 2, top: 0, bottom: 0, borderRadius: 2 },
  thumb: { position: 'absolute', width: THUMB, height: THUMB, borderRadius: THUMB / 2 },
});
