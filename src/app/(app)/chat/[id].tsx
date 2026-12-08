import { useLocalSearchParams } from 'expo-router';

import { ChatPlaceholderScreen } from '@/screens/chat/chat-placeholder-screen';
import { ConversationScreen } from '@/screens/chat/conversation-screen';
import { useChatStore } from '@/store/chat-store';

// Screens 8 / 12 / 16 share this route; ConversationScreen adapts to the chat
// type. An unknown id shows the "chat not found" screen.
export default function ChatRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const chat = useChatStore((s) => (id ? s.chats[id] : undefined));
  if (chat) return <ConversationScreen key={chat.id} chat={chat} />;
  return <ChatPlaceholderScreen chatId={id ?? ''} />;
}
