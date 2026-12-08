import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { ToolbarHeader } from '@/components/toolbar-header';
import { ar } from '@/i18n/ar';
import { isSavedMessages } from '@/store/chat-selectors';
import { useChatStore } from '@/store/chat-store';
import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText, isolateNumberGroups, ltrIsolate } from '@/utils/rtl';

/**
 * The chat route's fallback for an id that is not in the store (a stale deep link, or a chat that was
 * deleted / left while its screen was still in the stack). Shows the id so the cause can be traced.
 */
export function ChatPlaceholderScreen({ chatId }: { chatId: string }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const chat = useChatStore((s) => s.chats[chatId]);

  const message = ar.pending.chatNotFound;

  return (
    <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
      <ToolbarHeader title={chat ? isolateNumberGroups(chat.title) : ''} onBack={() => router.back()} />
      <View style={[styles.body, { paddingBottom: insets.bottom + 48 }]}>
        {chat ? (
          <Avatar
            id={chat.type === 'private' ? chat.peerId : chat.id}
            name={chat.title}
            size={88}
            saved={isSavedMessages(chat)}
          />
        ) : null}
        <Text style={[arText(16), styles.center, { color: colors.textSecondary }]}>{message}</Text>
        <Text style={[arText(13, weight.regular), styles.center, { color: colors.textTertiary }]}>
          {`${ar.pending.chatIdLabel}: ${ltrIsolate(chatId)}`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 32 },
  center: { textAlign: 'center' },
});
