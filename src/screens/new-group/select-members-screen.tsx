import { router } from 'expo-router';
import { ArrowRight, SearchX, X } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { ContactRow, type ContactRowModel } from '@/components/contact-row';
import { buildContactRowModel } from '@/components/contact-row-model';
import { EmptyState } from '@/components/empty-state';
import { Fab } from '@/components/fab';
import { useCardItemStyle, type CardPosition, cardPosition } from '@/components/grouped-card';
import { ScreenHeader } from '@/components/screen-header';
import { SearchField } from '@/components/search-field';
import { ar } from '@/i18n/ar';
import { fullName, searchContacts, sortContacts } from '@/store/chat-selectors';
import { useChatStore } from '@/store/chat-store';
import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import type { ID } from '@/types/models';
import { arText } from '@/utils/rtl';
import { canContinue, serializeMembers, toggleSelected } from './new-group-model';

type Item = { model: ContactRowModel; position: CardPosition };

/**
 * Screen 14: New Group — Select Members. Searchable contact list (name order) with selection badges,
 * removable chips for the picked contacts, a live "n من 200000" count, and a Next FAB that appears once
 * at least one contact is picked. Visual: Telegram's "Add Members" (low-confidence, plan §10 #8).
 */
export function SelectMembersScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const users = useChatStore((s) => s.users);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ID[]>([]);

  const items = useMemo((): Item[] => {
    const now = new Date();
    const list = query.trim()
      ? searchContacts(users, query)
      : sortContacts(Object.values(users).filter((u) => u.isContact), 'name', now);
    return list.map((u, i) => ({ model: buildContactRowModel(u, now), position: cardPosition(i, list.length) }));
  }, [users, query]);

  const toggle = useCallback((m: ContactRowModel) => setSelected((s) => toggleSelected(s, m.id)), []);
  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const renderItem = useCallback(
    ({ item }: { item: Item }) => <SelectRow item={item} selected={selectedSet.has(item.model.id)} onPress={toggle} />,
    [selectedSet, toggle],
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
      <ScreenHeader title={ar.group.newGroup} onBack={() => router.back()} />
      <Text style={[arText(14), styles.count, { color: colors.textSecondary }]} accessibilityLiveRegion="polite">
        {ar.group.selectedCount(selected.length)}
      </Text>

      {selected.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.chipsScroll} contentContainerStyle={styles.chips}>
          {selected.map((id) => {
            const user = users[id];
            if (!user) return null;
            const name = fullName(user);
            return (
              <Pressable
                key={id}
                onPress={() => setSelected((s) => toggleSelected(s, id))}
                accessibilityRole="button"
                accessibilityLabel={ar.group.remove(name)}
                style={[styles.chip, { backgroundColor: colors.accentSoft }]}
              >
                <Avatar id={id} uri={user.avatar} name={name} size={28} />
                <Text style={[arText(14, weight.bold, 1.3), { color: colors.accent, maxWidth: 120 }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                  {user.firstName}
                </Text>
                <X size={16} color={colors.accent} strokeWidth={2.4} />
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <SearchField value={query} onChangeText={setQuery} placeholder={ar.group.searchMembers} style={styles.search} />

      {items.length === 0 ? (
        <EmptyState icon={SearchX} title={ar.group.noContacts} style={styles.flex} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.model.id}
          renderItem={renderItem}
          extraData={selectedSet}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: 4, paddingBottom: insets.bottom + 96 }}
        />
      )}

      <Fab
        icon={ArrowRight}
        visible={canContinue(selected)}
        accessibilityLabel={ar.group.next}
        onPress={() => router.push({ pathname: '/new-group/details', params: { members: serializeMembers(selected) } })}
        style={[styles.fab, { bottom: insets.bottom + 20 }]}
      />
    </View>
  );
}

function SelectRow({ item, selected, onPress }: { item: Item; selected: boolean; onPress: (m: ContactRowModel) => void }) {
  const { colors } = useTheme();
  const card = useCardItemStyle(item.position);
  return (
    <View style={card}>
      <ContactRow model={item.model} onPress={onPress} surfaceColor={colors.surface} selected={selected} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  flex: { flex: 1 },
  count: { direction: 'rtl', textAlign: 'center', marginTop: -4, marginBottom: 8 },
  chipsScroll: { flexGrow: 0, direction: 'rtl' },
  chips: { gap: 8, paddingHorizontal: 12, paddingBottom: 10 },
  chip: { direction: 'rtl', flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, borderRadius: 18, paddingStart: 4, paddingEnd: 10 },
  search: { marginHorizontal: 12, marginBottom: 8 },
  fab: { position: 'absolute', right: 16 },
});
