import { router } from 'expo-router';
import { Search, SearchX } from 'lucide-react-native';
import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { SearchField } from '@/components/search-field';
import { ar } from '@/i18n/ar';
import { useChatStore } from '@/store/chat-store';
import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { openChat, openPrivateChatWith } from '@/utils/open-chat';
import { arText } from '@/utils/rtl';
import { buildSearchResults, type MessageResult, type PeerResult, type SearchItem } from './search-model';
import { MessageResultRow, PeerResultRow } from './search-result-rows';

/**
 * Screen 5: Global Search. Pushed from the
 * chat-list search pill. Filters the local store live as the user types (Arabic/English normalization
 * from Step 2.0) and groups results into chats & contacts and messages; a result opens its conversation.
 * The reference's media/channels/apps/posts chips are not built: they would filter data this prototype
 * does not have.
 */
export function GlobalSearchScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const users = useChatStore((s) => s.users);
  const chats = useChatStore((s) => s.chats);
  const messagesByChat = useChatStore((s) => s.messagesByChat);
  const groups = useChatStore((s) => s.groups);
  const channels = useChatStore((s) => s.channels);
  const [query, setQuery] = useState('');
  // Typing stays responsive; results follow at the next idle render.
  const deferredQuery = useDeferredValue(query);

  const results = useMemo(
    () => buildSearchResults({ users, chats, messagesByChat, groups, channels }, deferredQuery),
    [users, chats, messagesByChat, groups, channels, deferredQuery],
  );

  const onPeerPress = useCallback((item: PeerResult) => {
    if (item.chatId) openChat(item.chatId);
    else if (item.userId) openPrivateChatWith(item.userId);
  }, []);
  const onMessagePress = useCallback((item: MessageResult) => openChat(item.chatId), []);

  const renderItem = useCallback(
    ({ item }: { item: SearchItem }) => {
      if (item.kind === 'section') return <SectionTitle title={item.title} />;
      if (item.kind === 'peer') return <PeerResultRow item={item} onPress={onPeerPress} />;
      return <MessageResultRow item={item} onPress={onMessagePress} />;
    },
    [onPeerPress, onMessagePress],
  );

  const hasQuery = deferredQuery.trim().length > 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.bg, paddingTop: insets.top + 8 }]}>
      <SearchField
        value={query}
        onChangeText={setQuery}
        placeholder={ar.search.placeholder}
        onClose={() => router.back()}
        autoFocus
        variant="floating"
        style={styles.field}
      />
      <FlatList
        data={results.items}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListEmptyComponent={
          hasQuery ? (
            <EmptyState icon={SearchX} title={ar.common.noResults} style={styles.empty} />
          ) : (
            <EmptyState icon={Search} title={ar.search.hintTitle} subtitle={ar.search.hintText} style={styles.empty} />
          )
        }
        contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 24 }}
        initialNumToRender={14}
      />
    </View>
  );
}

function SectionTitle({ title }: { title: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.section, { backgroundColor: colors.bgGrouped }]}>
      <Text style={[arText(14, weight.bold), { color: colors.textSecondary }]} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
        {title}
      </Text>
    </View>
  );
}

function keyExtractor(item: SearchItem) {
  return item.key;
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  field: { marginHorizontal: 12 },
  section: { direction: 'rtl', paddingHorizontal: 16, paddingVertical: 6, marginTop: 4 },
  empty: { marginTop: 48 },
});
