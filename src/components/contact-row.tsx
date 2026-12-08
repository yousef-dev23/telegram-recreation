import { Check } from 'lucide-react-native';
import { memo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { sizes, weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';
import { Avatar } from './avatar';
import type { ContactRowModel } from './contact-row-model';

export type { ContactRowModel } from './contact-row-model';

const NAME = arText(16, weight.bold, 1.35);
const STATUS = arText(14, weight.regular, 1.35);

type Props = {
  model: ContactRowModel;
  /** Omitted → a static row (no ripple, not a button), e.g. the New Group member summary. */
  onPress?: (model: ContactRowModel) => void;
  /** Surface behind the row, so the online dot's ring matches the card. */
  surfaceColor: string;
  /** Row end: a role label ("المالك") etc. */
  trailing?: ReactNode;
  /** Selection mode (New Group): a check badge on the avatar when true, an empty ring when false. */
  selected?: boolean;
};

/**
 * Contact / member row: 46dp avatar on the right, bold name, status below
 * ("متصل" in accent, "آخر ظهور …" in grey). RTL section; text uses arText() (no textAlign).
 */
export const ContactRow = memo(function ContactRow({ model: m, onPress, surfaceColor, trailing, selected }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress ? () => onPress(m) : undefined}
      disabled={!onPress}
      accessibilityRole={!onPress ? undefined : selected === undefined ? 'button' : 'checkbox'}
      accessibilityState={selected === undefined ? undefined : { checked: selected }}
      accessibilityLabel={`${m.plainName}، ${m.status}`}
      android_ripple={onPress ? { color: colors.ripple } : undefined}
      style={styles.row}
    >
      <View>
        <Avatar id={m.id} uri={m.avatarUri} name={m.plainName} size={sizes.contactRowAvatar} online={m.isOnline && !selected} ringColor={surfaceColor} />
        {selected ? (
          <View style={[styles.check, { backgroundColor: colors.accent, borderColor: surfaceColor }]}>
            <Check size={12} color="#FFFFFF" strokeWidth={3.2} />
          </View>
        ) : null}
      </View>
      <View style={styles.body}>
        <Text style={[NAME, { color: colors.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {m.name}
        </Text>
        <Text
          style={[STATUS, { color: m.isOnline ? colors.accent : colors.textSecondary }]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
        >
          {m.status}
        </Text>
      </View>
      {trailing}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { direction: 'rtl', flexDirection: 'row', alignItems: 'center', minHeight: 62, paddingVertical: 7, paddingHorizontal: 16 },
  body: { flex: 1, marginStart: 14, minWidth: 0 },
  // Physical bottom-right like the online dot (avatar.tsx).
  check: { position: 'absolute', right: -2, bottom: -2, width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
