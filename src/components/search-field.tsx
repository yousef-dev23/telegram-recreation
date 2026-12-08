import { Search, X } from 'lucide-react-native';
import { Pressable, StyleSheet, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';

import { ar } from '@/i18n/ar';
import { sizes } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  /** The X button. Defaults to clearing the text. */
  onClose?: () => void;
  autoFocus?: boolean;
  /** `filled` = grey pill on a white list; `floating` = white pill with a soft shadow. */
  variant?: 'filled' | 'floating';
  style?: StyleProp<ViewStyle>;
};

/**
 * Editable search pill. RTL section: search icon on the right, X on the left. The input is right-aligned
 * (`textAlign: 'right'` on a TextInput inside an RTL section was verified on device: RTL test 4a).
 */
export function SearchField({ value, onChangeText, placeholder, onClose, autoFocus = false, variant = 'filled', style }: Props) {
  const { colors, isDark } = useTheme();
  const showX = onClose !== undefined || value.length > 0;
  return (
    <View
      style={[
        styles.pill,
        variant === 'filled'
          ? { backgroundColor: colors.searchFill }
          : {
              backgroundColor: colors.surfaceElevated,
              boxShadow: isDark ? undefined : '0px 2px 8px rgba(0,0,0,0.08)',
              borderWidth: isDark ? 1 : 0,
              borderColor: 'rgba(255,255,255,0.04)',
            },
        style,
      ]}
    >
      <Search size={22} color={colors.textSecondary} strokeWidth={2} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        selectionColor={colors.accent}
        cursorColor={colors.accent}
        autoFocus={autoFocus}
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={placeholder}
        maxFontSizeMultiplier={1.3}
        style={[styles.input, { color: colors.textPrimary }]}
      />
      {showX ? (
        <Pressable
          onPress={() => (onClose ? onClose() : onChangeText(''))}
          accessibilityRole="button"
          accessibilityLabel={onClose ? ar.common.close : ar.common.clear}
          hitSlop={8}
          android_ripple={{ color: colors.ripple, borderless: true, radius: 20 }}
          style={styles.x}
        >
          <X size={22} color={colors.textSecondary} strokeWidth={2} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    direction: 'rtl',
    height: sizes.headerButton,
    borderRadius: sizes.headerButton / 2,
    flexDirection: 'row',
    alignItems: 'center',
    paddingStart: 16,
    paddingEnd: 8,
    gap: 10,
  },
  input: { flex: 1, fontSize: 16, paddingVertical: 0, textAlign: 'right', writingDirection: 'rtl' },
  x: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
});
