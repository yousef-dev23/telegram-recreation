import type { LucideIcon } from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { sizes } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';

type Props = {
  label: string;
  icon: LucideIcon;
  /** Tile color. */
  tileColor: string;
  onPress: () => void;
};

/**
 * Grouped-card row with a colored icon tile: "دعوة الأصدقاء", "مجموعة جديدة", "New Channel"
 *. RTL section: tile on the right.
 */
export const ActionRow = memo(function ActionRow({ label, icon: Icon, tileColor, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{ color: colors.ripple }}
      style={styles.row}
    >
      <View style={[styles.tile, { backgroundColor: tileColor }]}>
        <Icon size={19} color="#FFFFFF" strokeWidth={2.2} />
      </View>
      <Text style={[arText(16), styles.label, { color: colors.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { direction: 'rtl', flexDirection: 'row', alignItems: 'center', minHeight: 54, paddingHorizontal: 20, gap: 20 },
  tile: { width: sizes.actionTile, height: sizes.actionTile, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1 },
});
