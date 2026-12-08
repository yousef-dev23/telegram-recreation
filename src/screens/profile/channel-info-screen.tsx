import { router } from 'expo-router';
import { ArrowLeft, BadgeCheck, Bell, BellOff, FileText, Image as ImageIcon, Link2, Megaphone, Newspaper } from 'lucide-react-native';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { GroupedCard } from '@/components/grouped-card';
import { HeaderButton } from '@/components/header-button';
import { InfoRow } from '@/components/info-row';
import { ListRow } from '@/components/list-row';
import { ProfileHero, type ProfileAction } from '@/components/profile-hero';
import { ar } from '@/i18n/ar';
import { useChatStore } from '@/store/chat-store';
import { selectChatMedia } from '@/store/media-selectors';
import { useTheme } from '@/theme/use-theme';
import type { ID } from '@/types/models';
import { openChat, openSharedMedia } from '@/utils/open-chat';
import { buildChannelInfo } from './channel-info-model';

/**
 * Screen 17: Channel Information (low-confidence visual: built from the profile layout, plan §10 #8).
 * Channel photo, name (verified badge), subscriber count, description, sample public link, a
 * notification switch (persisted as the chat's mute flag) and a way back to the feed.
 */
export function ChannelInfoScreen({ chatId, fromChat }: { chatId: ID; fromChat: boolean }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const chat = useChatStore((s) => s.chats[chatId]);
  const channel = useChatStore((s) => s.channels[chatId]);
  const messagesByChat = useChatStore((s) => s.messagesByChat);
  const toggleMute = useChatStore((s) => s.toggleMute);

  const model = useMemo(() => (chat?.type === 'channel' && channel ? buildChannelInfo(chat, channel) : undefined), [chat, channel]);
  const media = useMemo(() => selectChatMedia(messagesByChat, chatId), [messagesByChat, chatId]);

  const header = (
    <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
      <HeaderButton icon={ArrowLeft} onPress={() => router.back()} accessibilityLabel={ar.common.back} />
    </View>
  );

  if (!chat || !model) {
    return (
      <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
        {header}
        <EmptyState icon={Megaphone} title={ar.channel.notFound} style={styles.flex} />
      </View>
    );
  }

  const onFeed = () => (fromChat ? router.back() : openChat(chatId));
  const onToggleMute = () => toggleMute(chatId);

  const actions: ProfileAction[] = [
    { key: 'feed', label: ar.channel.viewFeed, icon: Newspaper, onPress: onFeed },
    model.muted
      ? { key: 'mute', label: ar.profile.unmute, icon: Bell, onPress: onToggleMute }
      : { key: 'mute', label: ar.profile.mute, icon: BellOff, onPress: onToggleMute },
    { key: 'media', label: ar.profile.media, icon: ImageIcon, onPress: () => openSharedMedia(chatId, 'media') },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
      {header}
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
        <ProfileHero
          avatarId={chat.id}
          avatarUri={chat.avatar}
          title={model.title}
          plainTitle={model.plainTitle}
          subtitle={model.subtitle}
          badge={model.verified ? <BadgeCheck size={22} color={colors.accent} fill={colors.accentSoft} strokeWidth={2} accessibilityLabel="verified" /> : undefined}
          actions={actions}
        />

        <GroupedCard style={styles.card}>
          {model.description ? <InfoRow value={model.description} label={ar.channel.description} multiline /> : null}
          <InfoRow value={model.link} label={ar.channel.link} />
        </GroupedCard>

        <GroupedCard style={styles.card}>
          <InfoRow
            value={ar.channel.notifications}
            label={model.muted ? ar.profile.notificationsOff : ar.profile.notificationsOn}
            onPress={onToggleMute}
            trailing={
              <Switch
                value={!model.muted}
                onValueChange={onToggleMute}
                trackColor={{ false: colors.outline, true: colors.accent }}
                thumbColor="#FFFFFF"
                accessibilityLabel={ar.channel.notifications}
              />
            }
          />
        </GroupedCard>

        <GroupedCard style={styles.card}>
          <ListRow label={ar.media.tabMedia} icon={ImageIcon} value={String(media.photos.length)} onPress={() => openSharedMedia(chatId, 'media')} />
          <ListRow label={ar.media.tabFiles} icon={FileText} value={String(media.files.length)} onPress={() => openSharedMedia(chatId, 'files')} />
          <ListRow label={ar.media.tabLinks} icon={Link2} value={String(media.links.length)} onPress={() => openSharedMedia(chatId, 'links')} />
        </GroupedCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  flex: { flex: 1 },
  header: { direction: 'ltr', flexDirection: 'row', paddingHorizontal: 8, paddingBottom: 4 },
  card: { marginTop: 14 },
});
