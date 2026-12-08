import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

type Props = {
  count: number;
  /** Muted chats use a grey badge. */
  muted?: boolean;
};

/** Telegram unread counter: accent pill, white bold digits; grows from a circle for 2+ digits. */
export function UnreadBadge({ count, muted = false }: Props) {
  const { colors } = useTheme();
  if (count <= 0) return null;
  return (
    <View style={[styles.badge, { backgroundColor: muted ? colors.badgeMuted : colors.accent }]}>
      <Text style={[styles.text, { color: colors.textOnAccent }]} maxFontSizeMultiplier={1.3} numberOfLines={1}>
        {count > 999 ? '999+' : count}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontSize: 12, fontWeight: '700', textAlign: 'center', includeFontPadding: false },
});
