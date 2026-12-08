import { router } from 'expo-router';
import { FileText, ImageOff, Link2 } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { PillTabs, type PillTab } from '@/components/pill-tabs';
import { ScreenHeader } from '@/components/screen-header';
import { ar } from '@/i18n/ar';
import { useChatStore } from '@/store/chat-store';
import { selectChatMedia, type FileEntry, type LinkEntry, type PhotoEntry } from '@/store/media-selectors';
import { useTheme } from '@/theme/use-theme';
import type { ID } from '@/types/models';
import { formatChatListTime } from '@/utils/format-time';
import { openMediaViewer, type SharedMediaTab } from '@/utils/open-chat';
import { showPending } from '@/utils/pending';
import { isolateNumberGroups, isRtlText, RLM } from '@/utils/rtl';
import { formatFileSize } from '../chat/message-list-model';
import { FileRow, LinkRow, MediaThumb } from './shared-media-rows';

const COLUMNS = 3;
const GAP = 2;

const TABS: readonly PillTab<SharedMediaTab>[] = [
  { key: 'media', label: ar.media.tabMedia },
  { key: 'files', label: ar.media.tabFiles },
  { key: 'links', label: ar.media.tabLinks },
];

/**
 * Screen 10: Shared Media (tab pill as in Group Information). Three tabs derived from the conversation's
 * messages (media-selectors): a 3-column thumbnail grid, a file list and link previews. A thumbnail
 * opens the Media Viewer on that photo.
 */
export function SharedMediaScreen({ chatId, initialTab }: { chatId: ID; initialTab: SharedMediaTab }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const messagesByChat = useChatStore((s) => s.messagesByChat);
  const chatTitle = useChatStore((s) => s.chats[chatId]?.title);
  const [tab, setTab] = useState<SharedMediaTab>(initialTab);
  const media = useMemo(() => selectChatMedia(messagesByChat, chatId), [messagesByChat, chatId]);

  const cell = Math.floor((width - GAP * (COLUMNS - 1)) / COLUMNS);
  const onPhoto = useCallback((p: PhotoEntry) => openMediaViewer(chatId, p.messageId), [chatId]);
  const onLink = useCallback(() => showPending(ar.media.linkUnavailable), []);
  const bottom = insets.bottom + 16;

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <ScreenHeader title={chatTitle ? isolateNumberGroups(chatTitle) : ar.media.title} onBack={() => router.back()} />
      <View style={styles.tabs}>
        <PillTabs tabs={TABS} value={tab} onChange={setTab} />
      </View>

      {tab === 'media' ? (
        media.photos.length === 0 ? (
          <EmptyState icon={ImageOff} title={ar.media.emptyMedia} style={styles.flex} />
        ) : (
          <FlatList
            key="media"
            data={media.photos}
            numColumns={COLUMNS}
            keyExtractor={(p) => p.messageId}
            // RTL grid: newest photo top-right, as Telegram in Arabic.
            style={styles.rtl}
            columnWrapperStyle={styles.gridRow}
            contentContainerStyle={{ paddingBottom: bottom }}
            renderItem={({ item }) => <MediaThumb item={item} size={cell} onPress={onPhoto} />}
            initialNumToRender={18}
          />
        )
      ) : tab === 'files' ? (
        media.files.length === 0 ? (
          <EmptyState icon={FileText} title={ar.media.emptyFiles} style={styles.flex} />
        ) : (
          <FlatList
            key="files"
            data={media.files}
            keyExtractor={(f: FileEntry) => f.messageId}
            contentContainerStyle={{ paddingBottom: bottom }}
            renderItem={({ item }) => <FileRow item={item} size={formatFileSize(item.size)} date={formatChatListTime(item.createdAt)} />}
          />
        )
      ) : media.links.length === 0 ? (
        <EmptyState icon={Link2} title={ar.media.emptyLinks} style={styles.flex} />
      ) : (
        <FlatList
          key="links"
          data={media.links}
          keyExtractor={(l: LinkEntry) => l.key}
          contentContainerStyle={{ paddingBottom: bottom }}
          renderItem={({ item }) => <LinkRow item={item} text={isRtlText(item.text) ? RLM + item.text : item.text} onPress={onLink} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  flex: { flex: 1 },
  tabs: { paddingHorizontal: 12, paddingBottom: 10 },
  rtl: { direction: 'rtl' },
  gridRow: { gap: GAP, marginBottom: GAP },
});
