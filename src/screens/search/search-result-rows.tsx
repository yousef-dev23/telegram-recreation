import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { sizes, weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';
import type { MessageResult, PeerResult } from './search-model';

const TITLE = arText(16, weight.bold, 1.35);
const SUB = arText(14, weight.regular, 1.35);
const TIME = arText(13, weight.regular, 1.35);

/** A chat, group, channel or contact result (contact-row layout). RTL section. */
export const PeerResultRow = memo(function PeerResultRow({ item, onPress }: { item: PeerResult; onPress: (item: PeerResult) => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={[item.plainTitle, item.subtitle].filter(Boolean).join('، ')}
      android_ripple={{ color: colors.ripple }}
      style={styles.row}
    >
      <Avatar id={item.avatarKey} uri={item.avatarUri} name={item.plainTitle} size={sizes.contactRowAvatar} saved={item.saved} online={item.online} />
      <View style={styles.body}>
        <Text style={[TITLE, { color: colors.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {item.title}
        </Text>
        {item.subtitle ? (
          <Text style={[SUB, { color: item.subtitleHighlighted ? colors.accent : colors.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
            {item.subtitle}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
});

/** A message result: avatar, chat title + date, one-line snippet with the match in accent bold. RTL section. */
export const MessageResultRow = memo(function MessageResultRow({ item, onPress }: { item: MessageResult; onPress: (item: MessageResult) => void }) {
  const { colors } = useTheme();
  const s = item.snippet;
  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`${item.plainTitle}، ${item.prefix ?? ''}${s.before}${s.match}${s.after}، ${item.time}`}
      android_ripple={{ color: colors.ripple }}
      style={styles.row}
    >
      <Avatar id={item.avatarKey} uri={item.avatarUri} name={item.plainTitle} size={sizes.contactRowAvatar} saved={item.saved} />
      <View style={styles.body}>
        <View style={styles.line}>
          <Text style={[TITLE, styles.flex, { color: colors.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
            {item.title}
          </Text>
          <Text style={[TIME, { color: colors.textTertiary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
            {item.time}
          </Text>
        </View>
        <Text style={[SUB, { color: colors.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {s.paragraphMark}
          {item.prefix ? <Text style={{ color: colors.accentText }}>{item.prefix}</Text> : null}
          {s.before}
          <Text style={{ color: colors.accent, fontWeight: weight.bold }}>{s.match}</Text>
          {s.after}
        </Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { direction: 'rtl', flexDirection: 'row', alignItems: 'center', minHeight: 64, paddingVertical: 8, paddingHorizontal: 16 },
  body: { flex: 1, marginStart: 14, minWidth: 0 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
});
