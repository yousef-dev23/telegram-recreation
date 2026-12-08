import { router, useLocalSearchParams } from 'expo-router';
import { Camera, Check } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ContactRow } from '@/components/contact-row';
import { buildContactRowModel } from '@/components/contact-row-model';
import { Fab } from '@/components/fab';
import { GroupedCard, SectionHeader } from '@/components/grouped-card';
import { ScreenHeader } from '@/components/screen-header';
import { ar } from '@/i18n/ar';
import { TITLE_MAX } from '@/store/chat-factory';
import { useChatStore } from '@/store/chat-store';
import { useTheme } from '@/theme/use-theme';
import { openChat } from '@/utils/open-chat';
import { showPending } from '@/utils/pending';
import { MEMBERS, pluralAr } from '@/utils/plural-ar';
import { containsArabic } from '@/utils/rtl';
import { canCreate, parseMembers } from './new-group-model';

/**
 * Screen 15: New Group — Group Details. Group photo placeholder (camera circle), name field and a
 * summary of the picked members. Create (✓ FAB, shown once a name is typed) adds the group to the store
 * and opens its chat with the entered name; back returns to the selection.
 */
export function GroupDetailsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { members: param } = useLocalSearchParams<{ members?: string }>();
  const users = useChatStore((s) => s.users);
  const createGroup = useChatStore((s) => s.createGroup);
  const [name, setName] = useState('');

  const members = useMemo(() => parseMembers(param, users), [param, users]);
  const rows = useMemo(() => {
    const now = new Date();
    return members.map((id) => buildContactRowModel(users[id], now));
  }, [members, users]);
  const ready = canCreate(name, members);

  const onCreate = () => {
    const id = createGroup(name, members);
    if (!id) {
      showPending(ar.group.nameRequired);
      return;
    }
    // Back to the chat list, then into the new group (back from the chat returns to the list).
    router.dismissTo('/');
    openChat(id);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
      <ScreenHeader title={ar.group.newGroup} onBack={() => router.back()} />
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 96 }} keyboardShouldPersistTaps="handled">
          <GroupedCard style={styles.nameCard}>
            <View style={styles.nameRow}>
              <Pressable
                onPress={() => showPending(ar.group.photoPending)}
                accessibilityRole="button"
                accessibilityLabel={ar.group.setPhoto}
                style={[styles.photo, { backgroundColor: colors.accent }]}
              >
                <Camera size={28} color="#FFFFFF" strokeWidth={2} />
              </Pressable>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder={ar.group.namePlaceholder}
                placeholderTextColor={colors.textTertiary}
                maxLength={TITLE_MAX}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={ready ? onCreate : undefined}
                accessibilityLabel={ar.group.namePlaceholder}
                // RTL section: Arabic right-aligned (RTL test 4a); Latin names left-aligned as typed.
                style={[styles.input, { color: colors.textPrimary, borderBottomColor: colors.accent, textAlign: name && !containsArabic(name) ? 'left' : 'right' }]}
              />
            </View>
          </GroupedCard>

          <View style={styles.sectionGap} />
          <GroupedCard>
            <SectionHeader title={pluralAr(members.length, MEMBERS)} />
            {rows.map((m) => (
              <ContactRow key={m.id} model={m} surfaceColor={colors.surface} />
            ))}
          </GroupedCard>
        </ScrollView>
      </KeyboardAvoidingView>
      <Fab icon={Check} visible={ready} onPress={onCreate} accessibilityLabel={ar.group.create} style={[styles.fab, { bottom: insets.bottom + 20 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  flex: { flex: 1 },
  nameCard: { paddingVertical: 14 },
  nameRow: { direction: 'rtl', flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 16 },
  photo: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, fontSize: 17, paddingVertical: 8, borderBottomWidth: 2 },
  sectionGap: { height: 14 },
  fab: { position: 'absolute', right: 16 },
});
