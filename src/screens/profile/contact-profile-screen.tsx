import { router } from 'expo-router';
import { ArrowLeft, Bell, BellOff, EllipsisVertical, FileText, Image as ImageIcon, Link2, MessageCircle, UserX } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { GroupedCard } from '@/components/grouped-card';
import { HeaderButton } from '@/components/header-button';
import { InfoRow } from '@/components/info-row';
import { ListRow } from '@/components/list-row';
import { PopupMenu, type PopupMenuItem } from '@/components/popup-menu';
import { ProfileHero, type ProfileAction } from '@/components/profile-hero';
import { ar } from '@/i18n/ar';
import { findPrivateChat } from '@/store/chat-selectors';
import { useChatStore } from '@/store/chat-store';
import { selectChatMedia } from '@/store/media-selectors';
import { useTheme } from '@/theme/use-theme';
import type { ID } from '@/types/models';
import { openChat, openSharedMedia } from '@/utils/open-chat';
import { buildContactProfile, type MediaShortcut } from './contact-profile-model';

const MEDIA_ROWS: Record<MediaShortcut['tab'], { label: string; icon: typeof ImageIcon }> = {
  media: { label: ar.media.tabMedia, icon: ImageIcon },
  files: { label: ar.media.tabFiles, icon: FileText },
  links: { label: ar.media.tabLinks, icon: Link2 },
};

/**
 * Screen 9: Contact Profile (same action tiles as Group Information). Photo,
 * name, status, phone, username, bio, the notification setting (persisted on the private chat), and
 * shortcuts to the conversation and its shared media. Opened from the private chat header.
 *
 * @param fromChat opened from the conversation: "مراسلة" goes back instead of stacking a second copy.
 */
export function ContactProfileScreen({ userId, fromChat }: { userId: ID; fromChat: boolean }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useChatStore((s) => s.users[userId]);
  const chat = useChatStore((s) => findPrivateChat(s.chats, userId));
  const messagesByChat = useChatStore((s) => s.messagesByChat);
  const toggleMute = useChatStore((s) => s.toggleMute);
  const getOrCreatePrivateChat = useChatStore((s) => s.getOrCreatePrivateChat);
  const [menuOpen, setMenuOpen] = useState(false);

  const chatId = chat?.id;
  const media = useMemo(() => (chatId ? selectChatMedia(messagesByChat, chatId) : undefined), [chatId, messagesByChat]);
  const model = useMemo(
    () => (user ? buildContactProfile(user, chat, media, { mobile: ar.profile.mobile, username: ar.profile.username, bio: ar.profile.bio }) : undefined),
    [user, chat, media],
  );

  const header = (
    <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
      <HeaderButton icon={ArrowLeft} onPress={() => router.back()} accessibilityLabel={ar.common.back} />
      {model ? <HeaderButton icon={EllipsisVertical} onPress={() => setMenuOpen(true)} accessibilityLabel={ar.common.more} /> : null}
    </View>
  );

  if (!user || !model) {
    return (
      <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
        {header}
        <EmptyState icon={UserX} title={ar.profile.notFound} style={styles.flex} />
      </View>
    );
  }

  /** The private chat, created on first use (stays hidden from the chat list while empty). */
  const ensureChat = (): ID | undefined => chatId ?? getOrCreatePrivateChat(userId) ?? undefined;

  const onMessage = () => {
    if (fromChat) router.back();
    else {
      const id = ensureChat();
      if (id) openChat(id);
    }
  };
  const onToggleMute = () => {
    const id = ensureChat();
    if (id) toggleMute(id);
  };
  const onMedia = (tab: MediaShortcut['tab']) => {
    const id = ensureChat();
    if (id) openSharedMedia(id, tab);
  };

  const actions: ProfileAction[] = [
    { key: 'message', label: ar.profile.message, icon: MessageCircle, onPress: onMessage },
    model.muted
      ? { key: 'mute', label: ar.profile.unmute, icon: Bell, onPress: onToggleMute }
      : { key: 'mute', label: ar.profile.mute, icon: BellOff, onPress: onToggleMute },
    { key: 'media', label: ar.profile.media, icon: ImageIcon, onPress: () => onMedia('media') },
  ];

  const menuGroups: PopupMenuItem[][] = [
    [
      model.muted
        ? { key: 'mute', label: ar.chat.unmute, icon: Bell, onPress: onToggleMute }
        : { key: 'mute', label: ar.chat.mute, icon: BellOff, onPress: onToggleMute },
      { key: 'media', label: ar.profile.sharedMedia, icon: ImageIcon, onPress: () => onMedia('media') },
    ],
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
      {header}
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
        <ProfileHero
          avatarId={user.id}
          avatarUri={model.avatarUri}
          title={model.title}
          plainTitle={model.plainTitle}
          subtitle={model.status}
          subtitleHighlighted={model.online}
          actions={actions}
        />

        <GroupedCard style={styles.card}>
          {model.rows.map((row) => (
            <InfoRow key={row.key} value={row.value} label={row.label} multiline={row.key === 'bio'} />
          ))}
        </GroupedCard>

        <GroupedCard style={styles.card}>
          <InfoRow
            value={ar.profile.notifications}
            label={model.muted ? ar.profile.notificationsOff : ar.profile.notificationsOn}
            onPress={onToggleMute}
            trailing={
              <Switch
                value={!model.muted}
                onValueChange={onToggleMute}
                trackColor={{ false: colors.outline, true: colors.accent }}
                thumbColor="#FFFFFF"
                accessibilityLabel={ar.profile.notifications}
              />
            }
          />
        </GroupedCard>

        <GroupedCard style={styles.card}>
          {model.media.map((m) => (
            <ListRow key={m.tab} label={MEDIA_ROWS[m.tab].label} icon={MEDIA_ROWS[m.tab].icon} value={String(m.count)} onPress={() => onMedia(m.tab)} />
          ))}
        </GroupedCard>
      </ScrollView>
      <PopupMenu visible={menuOpen} onClose={() => setMenuOpen(false)} groups={menuGroups} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  flex: { flex: 1 },
  header: { direction: 'ltr', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8, paddingBottom: 4 },
  content: { gap: 0 },
  card: { marginTop: 14 },
});
