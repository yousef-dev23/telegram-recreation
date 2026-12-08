import { router } from 'expo-router';
import { ArrowLeft, Bell, BellOff, EllipsisVertical, LogOut, MessageCircle, UserPlus, UsersRound } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { ContactRow, type ContactRowModel } from '@/components/contact-row';
import { EmptyState } from '@/components/empty-state';
import { GroupedCard } from '@/components/grouped-card';
import { HeaderButton } from '@/components/header-button';
import { InfoRow } from '@/components/info-row';
import { ListRow } from '@/components/list-row';
import { PillTabs, type PillTab } from '@/components/pill-tabs';
import { PopupMenu, type PopupMenuItem } from '@/components/popup-menu';
import { ProfileHero, type ProfileAction } from '@/components/profile-hero';
import { meFullName } from '@/data/me';
import { ar } from '@/i18n/ar';
import { useChatStore } from '@/store/chat-store';
import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import type { ID } from '@/types/models';
import { openChat, openContactProfile, openSharedMedia, type SharedMediaTab } from '@/utils/open-chat';
import { showPending } from '@/utils/pending';
import { arText } from '@/utils/rtl';
import { buildGroupInfo, type MemberRow } from './group-info-model';

type InfoTab = 'members' | SharedMediaTab;

const TABS: readonly PillTab<InfoTab>[] = [
  { key: 'members', label: ar.group.members },
  { key: 'media', label: ar.media.tabMedia },
  { key: 'files', label: ar.media.tabFiles },
  { key: 'links', label: ar.media.tabLinks },
];

/**
 * Screen 13: Group Information. Group photo, name, member count, tiles
 * (مراسلة / كتم / Leave), add members, description, and the reference's tab pill: Members lists every
 * member with owner/admin labels; وسائط / ملفات / روابط open the group's Shared Media on that tab.
 */
export function GroupInfoScreen({ chatId, fromChat }: { chatId: ID; fromChat: boolean }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const chat = useChatStore((s) => s.chats[chatId]);
  const group = useChatStore((s) => s.groups[chatId]);
  const users = useChatStore((s) => s.users);
  const toggleMute = useChatStore((s) => s.toggleMute);
  const deleteChat = useChatStore((s) => s.deleteChat);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);

  const model = useMemo(
    () => (chat?.type === 'group' && group ? buildGroupInfo(chat, group, users, { name: meFullName }, { you: ar.group.you }) : undefined),
    [chat, group, users],
  );

  const header = (
    <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
      <HeaderButton icon={ArrowLeft} onPress={() => router.back()} accessibilityLabel={ar.common.back} />
      {model ? <HeaderButton icon={EllipsisVertical} onPress={() => setMenuOpen(true)} accessibilityLabel={ar.common.more} /> : null}
    </View>
  );

  if (!chat || !model) {
    return (
      <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
        {header}
        <EmptyState icon={UsersRound} title={ar.group.notFound} style={styles.flex} />
      </View>
    );
  }

  const onMessage = () => (fromChat ? router.back() : openChat(chatId));
  const onToggleMute = () => toggleMute(chatId);
  const onLeave = () => {
    setConfirmLeave(false);
    deleteChat(chatId);
    router.dismissTo('/');
  };
  const onTab = (tab: InfoTab) => {
    if (tab !== 'members') openSharedMedia(chatId, tab);
  };
  const onMember = (m: ContactRowModel) => {
    if (m.id !== 'me') openContactProfile(m.id);
  };

  const actions: ProfileAction[] = [
    { key: 'message', label: ar.profile.message, icon: MessageCircle, onPress: onMessage },
    chat.isMuted
      ? { key: 'mute', label: ar.profile.unmute, icon: Bell, onPress: onToggleMute }
      : { key: 'mute', label: ar.profile.mute, icon: BellOff, onPress: onToggleMute },
    { key: 'leave', label: ar.group.leave, icon: LogOut, onPress: () => setConfirmLeave(true) },
  ];

  const menuGroups: PopupMenuItem[][] = [
    [
      chat.isMuted
        ? { key: 'mute', label: ar.chat.unmute, icon: Bell, onPress: onToggleMute }
        : { key: 'mute', label: ar.chat.mute, icon: BellOff, onPress: onToggleMute },
      { key: 'leave', label: ar.group.leaveTitle, icon: LogOut, onPress: () => setConfirmLeave(true) },
    ],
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
          actions={actions}
        />

        <GroupedCard style={styles.card}>
          <ListRow label={ar.group.addMembers} icon={UserPlus} accent onPress={() => showPending(ar.group.addMembersPending)} />
        </GroupedCard>

        {model.description ? (
          <GroupedCard style={styles.card}>
            <InfoRow value={model.description} label={ar.group.description} multiline />
          </GroupedCard>
        ) : null}

        <View style={styles.tabs}>
          <PillTabs tabs={TABS} value="members" onChange={onTab} />
        </View>

        <GroupedCard>
          {model.members.map((m) => (
            <MemberItem key={m.id} member={m} surface={colors.surface} onPress={onMember} />
          ))}
        </GroupedCard>
      </ScrollView>

      <PopupMenu visible={menuOpen} onClose={() => setMenuOpen(false)} groups={menuGroups} />
      <ConfirmDialog
        visible={confirmLeave}
        onDismiss={() => setConfirmLeave(false)}
        actions={[
          { label: ar.common.cancel, onPress: () => setConfirmLeave(false) },
          { label: ar.group.leave, onPress: onLeave },
        ]}
      >
        <Text style={[arText(18, weight.bold), { color: colors.textPrimary }]}>{ar.group.leaveTitle}</Text>
        <Text style={[arText(15), { color: colors.textSecondary }]}>{ar.group.leaveText(model.plainTitle)}</Text>
      </ConfirmDialog>
    </View>
  );
}

function MemberItem({ member: m, surface, onPress }: { member: MemberRow; surface: string; onPress: (m: ContactRowModel) => void }) {
  const { colors } = useTheme();
  const role = m.role === 'owner' ? ar.group.owner : m.role === 'admin' ? ar.group.admin : undefined;
  return (
    <ContactRow
      model={{ id: m.id, name: m.name, plainName: m.plainName, status: m.status, isOnline: m.online && !m.isMe, avatarUri: m.avatarUri }}
      onPress={onPress}
      surfaceColor={surface}
      trailing={
        role ? (
          <Text style={[arText(14), { color: colors.accent }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
            {role}
          </Text>
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  flex: { flex: 1 },
  header: { direction: 'ltr', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8, paddingBottom: 4 },
  card: { marginTop: 14 },
  tabs: { paddingHorizontal: 12, paddingTop: 14, paddingBottom: 10 },
});
