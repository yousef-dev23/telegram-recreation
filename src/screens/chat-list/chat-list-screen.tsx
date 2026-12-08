import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Bookmark, EllipsisVertical, MessageCirclePlus, MoonStar, Phone, Sun, User, Users } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fab } from '@/components/fab';
import { tabBarSpace } from '@/components/floating-tab-bar';
import { HeaderButton } from '@/components/header-button';
import { PopupMenu, type PopupMenuItem } from '@/components/popup-menu';
import { SearchPill } from '@/components/search-pill';
import { ar } from '@/i18n/ar';
import { useAppearanceStore } from '@/store/appearance-store';
import { selectChatList } from '@/store/chat-selectors';
import { SAVED_MESSAGES_ID, useChatStore } from '@/store/chat-store';
import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { openChat } from '@/utils/open-chat';
import { showPending } from '@/utils/pending';
import { ChatRow } from './chat-row';
import { buildChatRowModel, type ChatRowModel } from './chat-row-model';

const LOGO = require('@/assets/images/logo.png');

/**
 * Screen 4: Chat List.
 * Reads the hydrated chat store; ordering comes from selectChatList (pinned first, then recent;
 * archived chats excluded). The root stays LTR; rows, search pill and menu rows are RTL sections.
 */
export function ChatListScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const setThemeMode = useAppearanceStore((s) => s.setThemeMode);
  const chats = useChatStore((s) => s.chats);
  const messagesByChat = useChatStore((s) => s.messagesByChat);
  const users = useChatStore((s) => s.users);
  const [menuOpen, setMenuOpen] = useState(false);

  // Derived once per store change, not per row render (select inputs, derive with useMemo).
  const rows = useMemo(() => {
    const now = new Date();
    return selectChatList(chats, false, messagesByChat).map((chat) => buildChatRowModel(chat, { users, messagesByChat }, now));
  }, [chats, messagesByChat, users]);

  const onRowPress = useCallback((model: ChatRowModel) => openChat(model.id), []);
  const renderItem = useCallback(({ item }: { item: ChatRowModel }) => <ChatRow model={item} onPress={onRowPress} />, [onRowPress]);

  const menuGroups: PopupMenuItem[][] = [
    [
      {
        key: 'night',
        label: ar.chatList.menu.nightMode,
        icon: isDark ? Sun : MoonStar,
        onPress: () => setThemeMode(isDark ? 'light' : 'dark'),
      },
    ],
    [
      { key: 'contacts', label: ar.chatList.menu.contacts, icon: User, onPress: () => router.navigate('/contacts') },
      { key: 'calls', label: ar.chatList.menu.calls, icon: Phone, onPress: () => showPending(ar.pending.calls) },
    ],
    [
      { key: 'group', label: ar.chatList.menu.newGroup, icon: Users, onPress: () => router.push('/new-group') },
      { key: 'saved', label: ar.chatList.menu.savedMessages, icon: Bookmark, onPress: () => openChat(SAVED_MESSAGES_ID) },
    ],
  ];

  const bottomSpace = tabBarSpace(insets.bottom);

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View style={styles.headerRow}>
          <Image source={LOGO} style={styles.logo} contentFit="contain" accessibilityIgnoresInvertColors />
          <Text style={[styles.brand, { color: colors.accentText }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
            {ar.chatList.brand}
          </Text>
          <HeaderButton
            variant="plain"
            icon={EllipsisVertical}
            onPress={() => setMenuOpen(true)}
            accessibilityLabel={ar.common.more}
          />
        </View>
      </View>

      <FlatList
        data={rows}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={
          <SearchPill placeholder={ar.chatList.search} onPress={() => router.push('/search')} style={styles.search} />
        }
        contentContainerStyle={{ paddingBottom: bottomSpace + 88 }}
        showsVerticalScrollIndicator={false}
        initialNumToRender={12}
      />

      <Fab
        icon={MessageCirclePlus}
        onPress={() => router.push('/new-message')}
        accessibilityLabel={ar.chatList.compose}
        style={[styles.fab, { bottom: bottomSpace + 16 }]}
      />

      <PopupMenu visible={menuOpen} onClose={() => setMenuOpen(false)} groups={menuGroups} />
    </View>
  );
}

function keyExtractor(item: ChatRowModel) {
  return item.id;
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  header: { direction: 'ltr' },
  headerRow: { height: 64, flexDirection: 'row', alignItems: 'center', paddingStart: 14, paddingEnd: 4 },
  logo: { width: 40, height: 40, borderRadius: 20 },
  brand: { flex: 1, marginStart: 10, fontSize: 26, fontWeight: weight.bold, letterSpacing: -0.3 },
  search: { marginHorizontal: 12, marginTop: 2, marginBottom: 8 },
  fab: { position: 'absolute', left: 16 },
});
