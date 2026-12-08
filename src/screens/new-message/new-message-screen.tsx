import { router } from 'expo-router';
import { Megaphone, Search, SearchX, UserPlus, Users } from 'lucide-react-native';
import { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionRow } from '@/components/action-row';
import type { ContactRowModel } from '@/components/contact-row';
import { EmptyState } from '@/components/empty-state';
import { GroupedCard } from '@/components/grouped-card';
import { ScreenHeader } from '@/components/screen-header';
import { SearchField } from '@/components/search-field';
import { useSearchMode } from '@/hooks/use-search-mode';
import { ar } from '@/i18n/ar';
import { searchContacts } from '@/store/chat-selectors';
import { useChatStore } from '@/store/chat-store';
import { useTheme } from '@/theme/use-theme';
import { openPrivateChatWith } from '@/utils/open-chat';
import { ContactListItemView } from '../contacts/contact-list-item';
import { buildContactListItems, type ContactListItem } from '../contacts/contacts-list-model';

/**
 * Screen 7: New Message. Pushed from the compose FAB. A card with
 * New Group / New Channel, then the contacts sorted by last seen (Telegram's order here). A contact
 * replaces this screen with the private chat, so back from the chat returns to the chat list.
 */
export function NewMessageScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const users = useChatStore((s) => s.users);
  const { searching, query, setQuery, open, close, activeQuery } = useSearchMode();

  const items = useMemo(() => {
    const now = new Date();
    if (activeQuery) {
      return buildContactListItems(searchContacts(users, activeQuery), { sort: 'name', letters: false, now });
    }
    return buildContactListItems(searchContacts(users, ''), { sort: 'lastSeen', header: ar.contacts.sortedByLastSeen, letters: false, now });
  }, [users, activeQuery]);

  const onContactPress = useCallback((model: ContactRowModel) => openPrivateChatWith(model.id, { replace: true }), []);
  const renderItem = useCallback(
    ({ item }: { item: ContactListItem }) => <ContactListItemView item={item} onContactPress={onContactPress} />,
    [onContactPress],
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
      <ScreenHeader
        title={ar.newMessage.title}
        onBack={() => router.back()}
        actions={[{ key: 'search', icon: Search, label: ar.contacts.search, onPress: open }]}
      >
        {searching ? (
          <SearchField
            value={query}
            onChangeText={setQuery}
            placeholder={ar.contacts.search}
            onClose={close}
            autoFocus
            variant="floating"
            style={styles.searchField}
          />
        ) : null}
      </ScreenHeader>

      <FlatList
        data={items}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          activeQuery ? undefined : (
            <GroupedCard style={styles.actions}>
              {/* Temporary responses until the creation flows exist. */}
              <ActionRow label={ar.newMessage.newGroup} icon={Users} tileColor={colors.tileBlue} onPress={() => router.push('/new-group')} />
              <ActionRow label={ar.newMessage.newChannel} icon={Megaphone} tileColor={colors.tileGreen} onPress={() => router.push('/new-channel')} />
            </GroupedCard>
          )
        }
        ListEmptyComponent={
          activeQuery ? (
            <EmptyState icon={SearchX} title={ar.common.noResults} />
          ) : (
            <EmptyState icon={UserPlus} title={ar.newMessage.emptyTitle} subtitle={ar.newMessage.emptyText} style={styles.empty} />
          )
        }
        contentContainerStyle={{ paddingTop: 4, paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
        initialNumToRender={16}
      />
    </View>
  );
}

function keyExtractor(item: ContactListItem) {
  return item.key;
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  searchField: { flex: 1, marginHorizontal: 4 },
  actions: { marginBottom: 12 },
  empty: { marginTop: 64 },
});
