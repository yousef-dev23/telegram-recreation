import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { mix, sizes, weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Full-width pill with Telegram's horizontal accent gradient (Welcome "Start Messaging"). */
export function PrimaryButton({ label, onPress, disabled = false, style }: Props) {
  const { colors } = useTheme();
  const gradient = `linear-gradient(90deg, ${colors.accent} 0%, ${mix(colors.accent, '#FFFFFF', 0.6)} 100%)`;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      android_ripple={{ color: 'rgba(255,255,255,0.25)' }}
      style={[styles.button, { backgroundImage: gradient, opacity: disabled ? 0.4 : 1 }, style]}
    >
      <Text style={[arText(16, weight.bold), styles.label, { color: colors.textOnAccent }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: sizes.primaryButton,
    borderRadius: sizes.primaryButton / 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 24,
  },
  label: { textAlign: 'center' },
});
