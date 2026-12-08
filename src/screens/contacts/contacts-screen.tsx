import { ArrowDownAZ, Clock3, Phone, Search, SearchX, UserPlus, UserRoundPlus } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionRow } from '@/components/action-row';
import type { ContactRowModel } from '@/components/contact-row';
import { EmptyState } from '@/components/empty-state';
import { Fab } from '@/components/fab';
import { tabBarSpace } from '@/components/floating-tab-bar';
import { GroupedCard } from '@/components/grouped-card';
import { ScreenHeader } from '@/components/screen-header';
import { SearchField } from '@/components/search-field';
import { useSearchMode } from '@/hooks/use-search-mode';
import { ar } from '@/i18n/ar';
import { searchContacts, type ContactSort } from '@/store/chat-selectors';
import { useChatStore } from '@/store/chat-store';
import { useTheme } from '@/theme/use-theme';
import { openPrivateChatWith } from '@/utils/open-chat';
import { showPending } from '@/utils/pending';
import { ContactListItemView } from './contact-list-item';
import { buildContactListItems, type ContactListItem } from './contacts-list-model';

/**
 * Screen 6: Contacts. Grouped background, a card with
 * Invite Friends / Recent calls, and one card with every contact. Sorted by name by default,
 * with the reference's last-seen order one tap away. Tapping a contact opens the private chat.
 */
export function ContactsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const users = useChatStore((s) => s.users);
  const [sort, setSort] = useState<ContactSort>('name');
  const { searching, query, setQuery, open, close, activeQuery } = useSearchMode();

  const items = useMemo(() => {
    const now = new Date();
    if (activeQuery) {
      return buildContactListItems(searchContacts(users, activeQuery), { sort: 'name', letters: false, now });
    }
    return buildContactListItems(searchContacts(users, ''), {
      sort,
      header: sort === 'name' ? ar.contacts.sortedByName : ar.contacts.sortedByLastSeen,
      letters: sort === 'name',
      now,
    });
  }, [users, sort, activeQuery]);

  const onContactPress = useCallback((model: ContactRowModel) => openPrivateChatWith(model.id), []);
  const renderItem = useCallback(
    ({ item }: { item: ContactListItem }) => <ContactListItemView item={item} onContactPress={onContactPress} />,
    [onContactPress],
  );

  const bottomSpace = tabBarSpace(insets.bottom);
  const showActions = activeQuery === '';

  return (
    <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
      <ScreenHeader
        title={ar.contacts.title}
        actions={[
          { key: 'search', icon: Search, label: ar.contacts.search, onPress: open },
          sort === 'name'
            ? { key: 'sort', icon: Clock3, label: ar.contacts.sortByLastSeen, onPress: () => setSort('lastSeen') }
            : { key: 'sort', icon: ArrowDownAZ, label: ar.contacts.sortByName, onPress: () => setSort('name') },
        ]}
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
          showActions ? (
            <GroupedCard style={styles.actions}>
              <ActionRow label={ar.contacts.invite} icon={UserRoundPlus} tileColor={colors.tileBlue} onPress={() => showPending(ar.pending.inviteFriends)} />
              <ActionRow label={ar.contacts.recentCalls} icon={Phone} tileColor={colors.tileGreen} onPress={() => showPending(ar.pending.calls)} />
            </GroupedCard>
          ) : undefined
        }
        ListEmptyComponent={
          searching ? <EmptyState icon={SearchX} title={ar.common.noResults} /> : <EmptyState icon={UserPlus} title={ar.contacts.emptyTitle} />
        }
        contentContainerStyle={{ paddingTop: 4, paddingBottom: bottomSpace + 88 }}
        showsVerticalScrollIndicator={false}
        initialNumToRender={16}
      />

      {searching ? null : (
        <Fab
          icon={UserPlus}
          onPress={() => showPending(ar.pending.addContact)}
          accessibilityLabel={ar.contacts.add}
          style={[styles.fab, { bottom: bottomSpace + 16 }]}
        />
      )}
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
  fab: { position: 'absolute', left: 16 },
});
