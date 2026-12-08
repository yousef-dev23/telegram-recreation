import { router } from 'expo-router';
import { Camera } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GroupedCard } from '@/components/grouped-card';
import { PrimaryButton } from '@/components/primary-button';
import { ScreenHeader } from '@/components/screen-header';
import { ar } from '@/i18n/ar';
import { DESCRIPTION_MAX, TITLE_MAX } from '@/store/chat-factory';
import { useChatStore } from '@/store/chat-store';
import { useTheme } from '@/theme/use-theme';
import { openChat } from '@/utils/open-chat';
import { showPending } from '@/utils/pending';
import { arText, containsArabic } from '@/utils/rtl';

/** Arabic (or empty) input right-aligned in the RTL card (RTL test 4a); Latin text left-aligned as typed. */
const align = (text: string) => (text && !containsArabic(text) ? 'left' : 'right');

/**
 * Screen 18: New Channel (low-confidence visual, plan §10 #8; Telegram's "New Channel" form).
 * Photo placeholder, name and optional description, and a Create Channel button enabled once a name
 * is typed. The channel opens with the entered name; its info screen shows the entered description.
 */
export function NewChannelScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const createChannel = useChatStore((s) => s.createChannel);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const ready = name.trim().length > 0;

  const onCreate = () => {
    const id = createChannel(name, description);
    if (!id) {
      showPending(ar.channel.nameRequired);
      return;
    }
    router.dismissTo('/');
    openChat(id);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
      <ScreenHeader title={ar.channel.newChannel} onBack={() => router.back()} />
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} keyboardShouldPersistTaps="handled">
          <GroupedCard style={styles.card}>
            <View style={styles.nameRow}>
              <Pressable
                onPress={() => showPending(ar.channel.photoPending)}
                accessibilityRole="button"
                accessibilityLabel={ar.group.setPhoto}
                style={[styles.photo, { backgroundColor: colors.accent }]}
              >
                <Camera size={28} color="#FFFFFF" strokeWidth={2} />
              </Pressable>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder={ar.channel.namePlaceholder}
                placeholderTextColor={colors.textTertiary}
                maxLength={TITLE_MAX}
                autoFocus
                accessibilityLabel={ar.channel.namePlaceholder}
                style={[styles.input, { color: colors.textPrimary, borderBottomColor: colors.accent, textAlign: align(name) }]}
              />
            </View>
          </GroupedCard>

          <GroupedCard style={styles.card}>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder={ar.channel.descriptionPlaceholder}
              placeholderTextColor={colors.textTertiary}
              maxLength={DESCRIPTION_MAX}
              multiline
              accessibilityLabel={ar.channel.descriptionPlaceholder}
              style={[styles.description, { color: colors.textPrimary, textAlign: align(description) }]}
            />
          </GroupedCard>
          <View style={styles.hint}>
            <Text style={[arText(14), { color: colors.textSecondary }]}>{ar.channel.descriptionHint}</Text>
          </View>

          <PrimaryButton label={ar.channel.create} onPress={onCreate} disabled={!ready} style={styles.button} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  flex: { flex: 1 },
  card: { marginTop: 14, paddingVertical: 12 },
  nameRow: { direction: 'rtl', flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 16 },
  photo: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, fontSize: 17, paddingVertical: 8, borderBottomWidth: 2 },
  description: { direction: 'rtl', fontSize: 16, minHeight: 80, maxHeight: 160, paddingHorizontal: 18, paddingVertical: 6, textAlignVertical: 'top' },
  hint: { direction: 'rtl', paddingHorizontal: 24, paddingTop: 8 },
  button: { marginHorizontal: 16, marginTop: 24 },
});
