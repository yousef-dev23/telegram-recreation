import { Image } from 'expo-image';
import { FileText, Play } from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { resolveImage } from '@/data/assets';
import { ar } from '@/i18n/ar';
import type { FileEntry, LinkEntry, PhotoEntry } from '@/store/media-selectors';
import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';

/** Square grid cell (Telegram's 3-column media grid, 2dp gaps). */
export const MediaThumb = memo(function MediaThumb({
  item,
  size,
  isVideo,
  onPress,
}: {
  item: PhotoEntry;
  size: number;
  isVideo?: boolean;
  onPress: (item: PhotoEntry) => void;
}) {
  const { colors } = useTheme();
  const source = resolveImage(item.uri);
  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="imagebutton"
      accessibilityLabel={item.caption ?? ar.media.photo}
      style={[styles.thumb, { width: size, height: size, backgroundColor: colors.searchFill }]}
    >
      {source ? <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" recyclingKey={item.messageId} transition={120} /> : null}
      {isVideo ? (
        <View style={styles.play}>
          <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
        </View>
      ) : null}
    </Pressable>
  );
});

/** File row: accent document tile, name, "size · date". RTL section. */
export const FileRow = memo(function FileRow({ item, size, date }: { item: FileEntry; size: string; date: string }) {
  const { colors } = useTheme();
  const meta = [size, date].filter(Boolean).join(' · ');
  return (
    <View style={styles.row} accessible accessibilityLabel={`${item.name}، ${meta}`}>
      <View style={[styles.fileTile, { backgroundColor: colors.accent }]}>
        <FileText size={24} color="#FFFFFF" strokeWidth={2} />
      </View>
      <View style={styles.body}>
        <Text style={[arText(16, weight.bold, 1.35), { color: colors.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {item.name}
        </Text>
        <Text style={[arText(14, '400', 1.35), { color: colors.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {meta}
        </Text>
      </View>
    </View>
  );
});

/**
 * Link preview row: a letter tile for the domain, the domain in bold, the URL in accent and the
 * message text. There is no network in this prototype, so the preview is built from the message only.
 */
export const LinkRow = memo(function LinkRow({ item, text, onPress }: { item: LinkEntry; text: string; onPress: (item: LinkEntry) => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="link"
      accessibilityLabel={`${item.domain}، ${item.url}`}
      android_ripple={{ color: colors.ripple }}
      style={[styles.row, styles.linkRow]}
    >
      <View style={[styles.linkTile, { backgroundColor: colors.accentSoft }]}>
        <Text style={[styles.linkLetter, { color: colors.accent }]} maxFontSizeMultiplier={1}>
          {item.domain.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={styles.body}>
        <Text style={[arText(16, weight.bold, 1.35), { color: colors.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {item.domain}
        </Text>
        <Text style={[arText(14, '400', 1.35), { color: colors.textSecondary }]} numberOfLines={2} maxFontSizeMultiplier={1.3}>
          {text}
        </Text>
        <Text style={[arText(14, '400', 1.35), { color: colors.accent }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {item.url}
        </Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  thumb: { overflow: 'hidden' },
  play: { position: 'absolute', left: 6, bottom: 6, width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' },
  row: { direction: 'rtl', flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 10, minHeight: 68 },
  linkRow: { alignItems: 'flex-start' },
  body: { flex: 1, minWidth: 0, gap: 1 },
  fileTile: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  linkTile: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  linkLetter: { fontSize: 22, fontWeight: weight.bold },
});
