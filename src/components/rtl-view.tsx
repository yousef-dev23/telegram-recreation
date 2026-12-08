import { StyleSheet, View, type ViewProps } from 'react-native';

/**
 * A `direction: 'rtl'` section. Inside it, `flexDirection: 'row'` lays out
 * right-to-left and start/end flip. Arabic text inside uses arText() (no textAlign).
 */
export function RtlView({ style, ...props }: ViewProps) {
  return <View {...props} style={[styles.rtl, style]} />;
}

const styles = StyleSheet.create({
  rtl: { direction: 'rtl' },
});
