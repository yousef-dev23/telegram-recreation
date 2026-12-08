import { router } from 'expo-router';

import { ar } from '@/i18n/ar';
import { useChatStore } from '@/store/chat-store';
import type { ID } from '@/types/models';
import { showPending } from './pending';

/** Opens a conversation through the single chat route (chat/[id]). */
export function openChat(chatId: ID, options: { replace?: boolean } = {}): void {
  const target = { pathname: '/chat/[id]', params: { id: chatId } } as const;
  if (options.replace) router.replace(target);
  else router.push(target);
}

/**
 * Opens the private chat with a contact, creating an empty one the first time (Contacts, New Message,
 * search). An empty private chat stays out of the chat list until it has a message (chat-selectors
 * `isHiddenEmptyChat`), as in Telegram.
 */
export function openPrivateChatWith(userId: ID, options: { replace?: boolean } = {}): void {
  const chatId = useChatStore.getState().getOrCreatePrivateChat(userId);
  if (chatId) openChat(chatId, options);
  else showPending(ar.pending.chatNotFound);
}

export type SharedMediaTab = 'media' | 'files' | 'links';

/** Shared Media (screen 10) of a conversation, opened on one tab. */
export function openSharedMedia(chatId: ID, tab: SharedMediaTab = 'media'): void {
  router.push({ pathname: '/media/[chatId]', params: { chatId, tab } });
}

/** Contact Profile (screen 9). `fromChat`: opened from that contact's conversation header. */
export function openContactProfile(userId: ID, options: { fromChat?: boolean } = {}): void {
  router.push({ pathname: '/user/[id]', params: { id: userId, ...(options.fromChat ? { fromChat: '1' } : {}) } });
}

/** Media Viewer (screen 11) on one photo message of a conversation. */
export function openMediaViewer(chatId: ID, messageId: ID): void {
  router.push({ pathname: '/viewer/[chatId]', params: { chatId, messageId } });
}

/** Group Information (screen 13). `fromChat`: opened from the group's own header. */
export function openGroupInfo(chatId: ID, options: { fromChat?: boolean } = {}): void {
  router.push({ pathname: '/group/[id]', params: { id: chatId, ...(options.fromChat ? { fromChat: '1' } : {}) } });
}

/** Channel Information (screen 17). `fromChat`: opened from the channel feed header. */
export function openChannelInfo(chatId: ID, options: { fromChat?: boolean } = {}): void {
  router.push({ pathname: '/channel/[id]', params: { id: chatId, ...(options.fromChat ? { fromChat: '1' } : {}) } });
}
