import { Search } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { sizes } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';

type Props = {
  placeholder: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Static (non-editable) search pill that opens search. RTL section:
 * search icon on the right, placeholder right-aligned.
 */
export function SearchPill({ placeholder, onPress, style }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="search"
      accessibilityLabel={placeholder}
      android_ripple={{ color: colors.ripple }}
      style={[styles.pill, { backgroundColor: colors.searchFill }, style]}
    >
      <Search size={22} color={colors.textSecondary} strokeWidth={2} />
      <Text style={[arText(16), styles.text, { color: colors.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {placeholder}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    direction: 'rtl',
    height: sizes.searchPill,
    borderRadius: sizes.searchPill / 2,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
    overflow: 'hidden',
  },
  text: { flexShrink: 1 },
});
