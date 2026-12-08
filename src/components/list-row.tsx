import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { sizes } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';

type Props = {
  label: string;
  /** Second line under the label (Settings: "الرقم، اسم المستخدم، النبذة"). */
  subtitle?: string;
  icon?: LucideIcon;
  /** Colored square tile behind a white icon (settings style); plain grey icon when omitted. */
  tileColor?: string;
  /** Secondary text at the row's end (count, current value). */
  value?: string;
  /** Replaces `value` (e.g. a Switch). */
  trailing?: ReactNode;
  /** Red label (destructive). */
  danger?: boolean;
  /** Accent label ("إضافة أعضاء"). */
  accent?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
};

/**
 * Generic one-line card row: icon, label and optional value/control. Used by profiles (shared media
 * shortcuts), Group Information ("إضافة أعضاء") and Settings. RTL section: icon on the right.
 */
export const ListRow = memo(function ListRow({ label, subtitle, icon: Icon, tileColor, value, trailing, danger, accent, onPress, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const labelColor = danger ? colors.danger : accent ? colors.accent : colors.textPrimary;
  const content = (
    <>
      {Icon ? (
        tileColor ? (
          <View style={[styles.tile, { backgroundColor: tileColor }]}>
            <Icon size={19} color="#FFFFFF" strokeWidth={2.2} />
          </View>
        ) : (
          <View style={styles.iconBox}>
            <Icon size={24} color={danger ? colors.danger : accent ? colors.accent : colors.textSecondary} strokeWidth={1.9} />
          </View>
        )
      ) : null}
      {subtitle ? (
        <View style={styles.label}>
          <Text style={[arText(16, '400', 1.35), { color: labelColor }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
            {label}
          </Text>
          <Text style={[arText(14, '400', 1.35), { color: colors.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
            {subtitle}
          </Text>
        </View>
      ) : (
        <Text style={[arText(16), styles.label, { color: labelColor }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {label}
        </Text>
      )}
      {trailing ??
        (value ? (
          <Text style={[arText(15), { color: colors.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
            {value}
          </Text>
        ) : null)}
    </>
  );
  const a11y = accessibilityLabel ?? [label, subtitle, value].filter(Boolean).join('، ');
  if (!onPress) {
    return (
      <View style={styles.row} accessible accessibilityLabel={a11y}>
        {content}
      </View>
    );
  }
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y} android_ripple={{ color: colors.ripple }} style={styles.row}>
      {content}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { direction: 'rtl', flexDirection: 'row', alignItems: 'center', minHeight: 54, paddingHorizontal: 20, paddingVertical: 6, gap: 20 },
  tile: { width: sizes.actionTile, height: sizes.actionTile, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  iconBox: { width: sizes.actionTile, alignItems: 'center' },
  label: { flex: 1 },
});
