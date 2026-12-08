import { Image } from 'expo-image';
import { Check, CheckCheck, Clock3, Eye, FileText } from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { resolveImage } from '@/data/assets';
import { ar } from '@/i18n/ar';
import { photoSize, type MessageItem } from '@/screens/chat/message-list-model';
import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { Avatar } from './avatar';
import { SPACER_IN, SPACER_OUT, SPACER_VIEWS } from './meta-spacer';

const TAIL = 8;
const SENDER_AVATAR = 36;
/** Reaction chips wrap inside the photo width. */
const PHOTO_W_FOR_REACTIONS = 260;

const META_SIZE = 12;

/**
 * Message bubble. LTR conversation: incoming on the left,
 * outgoing on the right; the tail is on the last bubble of a sender run. Arabic text is a right-aligned
 * RTL paragraph with the time at the bottom left (as in the reference); Latin text is left-aligned
 * with the time at the bottom right. Text size and corner radius follow Chat Appearance (screen 20).
 */
export const MessageBubble = memo(function MessageBubble({
  item,
  onOpenImage,
  onReact,
}: {
  item: MessageItem;
  onOpenImage?: (messageId: string) => void;
  onReact?: (messageId: string, emoji: string) => void;
}) {
  const { colors, messageTextSize, bubbleRadius } = useTheme();
  const out = item.isOutgoing;
  const bg = out ? colors.bubbleOut : colors.bubbleIn;
  const meta = out ? colors.bubbleOutMeta : colors.bubbleInMeta;
  const rtl = item.body?.rtl ?? false;
  const small = Math.min(bubbleRadius, 6);
  const image = item.image;
  const imageSource = image ? resolveImage(image.uri) : undefined;
  const photo = image ? photoSize(image.width, image.height) : undefined;
  /** Photo without caption: the time sits on the photo in a dark pill. */
  const overlayMeta = photo !== undefined && !item.body;

  const corners = item.isRunEnd
    ? out
      ? { borderBottomRightRadius: small }
      : { borderBottomLeftRadius: small }
    : {};

  const statusLabel =
    item.ticks === 'sending' ? ar.chat.statusSending : item.ticks === 'double' ? ar.chat.statusRead : item.ticks === 'single' ? ar.chat.statusSent : '';

  return (
    <View
      style={[styles.row, out ? styles.rowOut : styles.rowIn, { marginTop: item.isRunStart ? 8 : 2 }]}
      accessible={!image}
      accessibilityLabel={[item.sender?.name, image ? ar.media.photo : undefined, item.file?.name, item.body?.text, item.time, statusLabel].filter(Boolean).join('، ')}
    >
      {item.sender ? (
        <View style={styles.avatarColumn}>
          {item.showAvatar ? <Avatar id={item.sender.id} uri={item.sender.avatarUri} name={item.sender.name} size={SENDER_AVATAR} /> : null}
        </View>
      ) : null}
      <View style={[styles.bubble, image && styles.photoBubble, image && !item.body && styles.photoOnly, { backgroundColor: bg, borderRadius: bubbleRadius }, corners]}>
        {item.showSenderName && item.sender ? (
          <Text style={[styles.senderName, image && styles.senderOnPhoto, { color: item.sender.color }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
            {item.sender.name}
          </Text>
        ) : null}
        {photo ? (
          <Pressable
            onPress={onOpenImage ? () => onOpenImage(item.id) : undefined}
            accessibilityRole="imagebutton"
            accessibilityLabel={[ar.media.photo, item.body?.text, item.time].filter(Boolean).join('، ')}
            style={[styles.photo, { width: photo.width, height: photo.height, borderRadius: Math.max(bubbleRadius - 3, 4), backgroundColor: colors.searchFill }, item.body ? styles.photoWithCaption : null]}
          >
            {imageSource ? <Image source={imageSource} style={StyleSheet.absoluteFill} contentFit="cover" recyclingKey={item.id} transition={120} /> : null}
          </Pressable>
        ) : null}

        {item.file ? (
          <View style={[styles.file, item.body ? styles.fileWithCaption : null]}>
            <View style={[styles.fileIcon, { backgroundColor: colors.accent }]}>
              <FileText size={22} color="#FFFFFF" strokeWidth={2} />
            </View>
            <View style={styles.fileText}>
              <Text style={[styles.fileName, { color: colors.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                {item.file.name}
              </Text>
              <Text style={[styles.fileSize, { color: meta }]} maxFontSizeMultiplier={1.3}>
                {item.file.size || ar.chat.file}
              </Text>
            </View>
          </View>
        ) : null}

        {item.body ? (
          <Text
            style={{
              ...(image ? { paddingHorizontal: 8, maxWidth: photo?.width } : null),
              color: colors.textPrimary,
              fontSize: messageTextSize,
              lineHeight: Math.round(messageTextSize * 1.35),
              fontWeight: weight.regular,
              // LTR parent: 'right' is a real right edge here (arTextInLtr).
              textAlign: rtl ? 'right' : 'left',
            }}
            maxFontSizeMultiplier={1.5}
            selectable
          >
            {item.body.text}
            <Text style={styles.spacer}>{item.views ? SPACER_VIEWS : out && item.ticks ? SPACER_OUT : SPACER_IN}</Text>
          </Text>
        ) : overlayMeta ? null : (
          <View style={styles.metaLine} />
        )}

        {item.reactions ? (
          <View style={[styles.reactions, image && styles.reactionsOnPhoto]}>
            {item.reactions.map((r) => (
              <Pressable
                key={r.emoji}
                onPress={onReact ? () => onReact(item.id, r.emoji) : undefined}
                accessibilityRole="button"
                accessibilityState={{ selected: r.mine }}
                accessibilityLabel={r.count > 0 ? `${r.emoji} ${r.count}` : r.emoji}
                style={[styles.reaction, { backgroundColor: r.mine ? colors.accent : colors.accentSoft }]}
              >
                <Text style={styles.reactionEmoji} maxFontSizeMultiplier={1.2}>
                  {r.emoji}
                </Text>
                {r.count > 0 ? (
                  <Text style={[styles.reactionCount, { color: r.mine ? '#FFFFFF' : colors.accent }]} maxFontSizeMultiplier={1.2}>
                    {r.count}
                  </Text>
                ) : null}
              </Pressable>
            ))}
          </View>
        ) : null}
        {/* The time sits on its own line under the reaction buttons. */}
        {item.reactions ? <View style={styles.reactionMetaLine} /> : null}

        <View style={[styles.meta, rtl ? styles.metaLeft : styles.metaRight, overlayMeta && styles.metaOverlay]} pointerEvents="none">
          {item.views ? (
            <>
              <Eye size={13} color={overlayMeta ? '#FFFFFF' : meta} strokeWidth={2.2} />
              <Text style={[styles.time, styles.views, { color: overlayMeta ? '#FFFFFF' : meta }]} maxFontSizeMultiplier={1.2}>
                {item.views}
              </Text>
            </>
          ) : null}
          <Text style={[styles.time, { color: overlayMeta ? '#FFFFFF' : meta }]} maxFontSizeMultiplier={1.2}>
            {item.time}
          </Text>
          {item.ticks === 'sending' ? (
            <Clock3 size={13} color={overlayMeta ? '#FFFFFF' : meta} strokeWidth={2.2} />
          ) : item.ticks === 'double' ? (
            <CheckCheck size={16} color={overlayMeta ? '#FFFFFF' : meta} strokeWidth={2.2} />
          ) : item.ticks === 'single' ? (
            <Check size={16} color={overlayMeta ? '#FFFFFF' : meta} strokeWidth={2.2} />
          ) : null}
        </View>

        {item.isRunEnd ? (
          <Svg width={TAIL} height={TAIL + 4} style={[styles.tail, out ? styles.tailOut : styles.tailIn]}>
            <Path d={out ? 'M0 0 V12 H8 C4 11 1 7 0 0 Z' : 'M8 0 V12 H0 C4 11 7 7 8 0 Z'} fill={bg} />
          </Svg>
        ) : null}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', paddingHorizontal: 10 },
  avatarColumn: { width: SENDER_AVATAR, marginRight: 8, justifyContent: 'flex-end' },
  senderName: { fontSize: 14, lineHeight: 19, fontWeight: weight.bold, textAlign: 'left', marginBottom: 1 },
  senderOnPhoto: { paddingHorizontal: 8, paddingTop: 3, paddingBottom: 3 },
  views: { marginRight: 4 },
  reactions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6, maxWidth: PHOTO_W_FOR_REACTIONS },
  reactionsOnPhoto: { paddingHorizontal: 6 },
  reactionMetaLine: { height: 18 },
  reaction: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 30, minWidth: 40, paddingHorizontal: 9, borderRadius: 15, justifyContent: 'center' },
  reactionEmoji: { fontSize: 15, lineHeight: 19 },
  reactionCount: { fontSize: 13, fontWeight: weight.bold },
  rowIn: { justifyContent: 'flex-start', paddingRight: 56 },
  rowOut: { justifyContent: 'flex-end', paddingLeft: 56 },
  bubble: { maxWidth: '100%', paddingHorizontal: 11, paddingTop: 6, paddingBottom: 7, minWidth: 64 },
  spacer: { fontSize: META_SIZE, color: 'transparent' },
  meta: { position: 'absolute', bottom: 5, flexDirection: 'row', alignItems: 'center', gap: 3 },
  metaLeft: { left: 10 },
  metaRight: { right: 9 },
  metaLine: { height: 14 },
  metaOverlay: { bottom: 9, right: 9, left: undefined, backgroundColor: 'rgba(0,0,0,0.42)', borderRadius: 10, paddingHorizontal: 6, paddingVertical: 1 },
  photoBubble: { paddingHorizontal: 3, paddingTop: 3 },
  photoOnly: { paddingBottom: 3 },
  photo: { overflow: 'hidden' },
  photoWithCaption: { marginBottom: 5 },
  time: { fontSize: META_SIZE, lineHeight: 15 },
  tail: { position: 'absolute', bottom: 0 },
  tailIn: { left: -TAIL + 1 },
  tailOut: { right: -TAIL + 1 },
  file: { direction: 'rtl', flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 2, minWidth: 180 },
  fileWithCaption: { marginBottom: 6 },
  fileIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  fileText: { flexShrink: 1 },
  fileName: { fontSize: 15, fontWeight: weight.bold },
  fileSize: { fontSize: 13 },
});
