import { BellOff, Check, CheckCheck, Clock3, Pin } from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { UnreadBadge } from '@/components/unread-badge';
import { ar } from '@/i18n/ar';
import { sizes, weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';
import type { ChatRowModel } from './chat-row-model';

type Props = {
  model: ChatRowModel;
  onPress: (model: ChatRowModel) => void;
};

/** Dense rows: 1.35× line height and a 1.3 font-scale cap. */
const TITLE = arText(16, weight.bold, 1.35);
const PREVIEW = arText(15, weight.regular, 1.35);
const TIME = arText(13, weight.regular, 1.35);
const MAX_SCALE = 1.3;

/**
 * One chat-list row. The whole row is an RTL section: avatar on the right,
 * title and preview right-aligned, time and badge on the left. Text inside uses arText() (no
 * textAlign). The model already carries the bidi marks.
 */
export const ChatRow = memo(function ChatRow({ model, onPress }: Props) {
  const { colors } = useTheme();
  const m = model;

  const a11y = [
    m.plainTitle,
    m.isPinned ? ar.chatList.pinned : null,
    m.isMuted ? ar.chatList.muted : null,
    m.unreadCount > 0 ? ar.chatList.unread(m.unreadCount) : null,
    `${m.prefix?.text ?? ''}${m.body}`,
    m.time,
  ]
    .filter(Boolean)
    .join('، ');

  return (
    <Pressable
      onPress={() => onPress(m)}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      android_ripple={{ color: colors.ripple }}
      style={styles.row}
    >
      <Avatar id={m.avatarKey} uri={m.avatarUri} name={m.plainTitle} size={sizes.chatRowAvatar} saved={m.isSavedMessages} />

      <View style={styles.body}>
        <View style={styles.line}>
          <View style={styles.titleWrap}>
            <Text style={[TITLE, styles.shrink, { color: colors.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={MAX_SCALE}>
              {m.title}
            </Text>
            {m.isVerified ? (
              <View style={[styles.verified, { backgroundColor: colors.accent }]} accessibilityLabel={ar.chatList.verified}>
                <Check size={10} color={colors.textOnAccent} strokeWidth={3.5} />
              </View>
            ) : null}
            {m.isMuted ? <BellOff size={15} color={colors.textTertiary} strokeWidth={2} /> : null}
          </View>

          <View style={[styles.meta, m.isPinned && [styles.pinChip, { backgroundColor: colors.searchFill }]]}>
            {m.outgoingStatus ? <StatusTicks status={m.outgoingStatus} color={colors.accent} /> : null}
            <Text
              style={[TIME, { color: m.timeHighlighted ? colors.accent : colors.textTertiary }]}
              numberOfLines={1}
              maxFontSizeMultiplier={MAX_SCALE}
            >
              {m.time}
            </Text>
            {m.isPinned ? <Pin size={14} color={colors.textTertiary} strokeWidth={2} style={styles.pinIcon} /> : null}
          </View>
        </View>

        <View style={styles.line}>
          <Text style={[PREVIEW, styles.preview, { color: colors.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={MAX_SCALE}>
            {m.paragraphMark}
            {m.prefix ? (
              <Text style={{ color: m.prefix.tone === 'draft' ? colors.danger : colors.accentText }}>{m.prefix.text}</Text>
            ) : null}
            {m.body}
          </Text>
          <UnreadBadge count={m.unreadCount} muted={m.isMuted} />
        </View>
      </View>
    </Pressable>
  );
});

function StatusTicks({ status, color }: { status: NonNullable<ChatRowModel['outgoingStatus']>; color: string }) {
  if (status === 'sending') return <Clock3 size={14} color={color} strokeWidth={2} />;
  // Telegram: one check = sent (delivered to the server), two checks = read.
  if (status === 'read') return <CheckCheck size={16} color={color} strokeWidth={2.2} />;
  return <Check size={16} color={color} strokeWidth={2.2} />;
}

const styles = StyleSheet.create({
  row: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 72,
    paddingVertical: 8,
    paddingStart: 12,
    paddingEnd: 14,
  },
  body: { flex: 1, marginStart: 12, gap: 2, minWidth: 0 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  titleWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4, minWidth: 0 },
  shrink: { flexShrink: 1 },
  verified: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  pinChip: { borderRadius: 10, paddingHorizontal: 8 },
  // The pin points down-left in the reference; Lucide's pin points down, so it is tilted.
  pinIcon: { transform: [{ rotate: '45deg' }] },
  preview: { flex: 1 },
});
