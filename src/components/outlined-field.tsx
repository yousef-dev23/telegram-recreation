import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { radii, sizes } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';

type Props = {
  label: string;
  focused?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  children: ReactNode;
};

/**
 * Material outlined field with a notched floating label (Phone Number screen).
 * The shell is LTR like the reference: the label sits top-left and content is laid out by the caller.
 */
export function OutlinedField({ label, focused = false, onPress, accessibilityLabel, children }: Props) {
  const { colors } = useTheme();
  const borderColor = focused ? colors.accent : colors.outline;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.field, { borderColor, borderWidth: focused ? 2 : 1 }]}
    >
      {/* LTR parent, label must sit on the left like the reference: plain arText (start = left). */}
      <View style={[styles.labelWrap, { backgroundColor: colors.bg }]} pointerEvents="none">
        <Text style={[arText(13), { color: focused ? colors.accent : colors.textSecondary }]}>{label}</Text>
      </View>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    direction: 'ltr',
    height: sizes.field,
    borderRadius: radii.field,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  labelWrap: {
    position: 'absolute',
    top: -11,
    left: 12,
    paddingHorizontal: 4,
  },
});
