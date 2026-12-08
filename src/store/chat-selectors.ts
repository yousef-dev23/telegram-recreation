/**
 * Pure helpers over chat data. No React, no store: they work on plain
 * `ChatData`, so they can be used in selectors, `useMemo`, and the Node verification script.
 *
 * Selectors that build a new array (chat list, contacts, search) must not be passed straight to
 * `useChatStore(selector)`: zustand would see a new reference on every call. Select the inputs
 * (`s => s.chats`) and derive with `useMemo`, or wrap the selector with `useShallow`.
 */
import {
  ME_ID,
  type Chat,
  type ChatData,
  type ID,
  type Message,
  type User,
} from '@/types/models';
import { matchesQuery, normalizeForSearch } from '@/utils/search';

/** Shared empty list, so `s.messagesByChat[id] ?? EMPTY_MESSAGES` keeps a stable reference. */
export const EMPTY_MESSAGES: readonly Message[] = Object.freeze([]);

/** An incoming message I have not read yet. The single definition of "unread" (seed and store). */
export function isUnread(message: Message): boolean {
  return !message.isOutgoing && message.type !== 'service' && message.status === 'delivered';
}

export function isSavedMessages(chat: Chat): boolean {
  return chat.type === 'private' && chat.peerId === ME_ID;
}

/** The photo shown for a chat: the peer's for private chats (one face per person), else the chat's own. */
export function chatAvatarUri(chat: Chat, users: ChatData['users']): string | undefined {
  if (chat.type === 'private') return chat.peerId === ME_ID ? undefined : users[chat.peerId]?.avatar;
  return chat.avatar;
}

export function fullName(user: Pick<User, 'firstName' | 'lastName'>): string {
  return user.lastName ? `${user.firstName} ${user.lastName}` : user.firstName;
}

export function lastMessage(data: Pick<ChatData, 'messagesByChat'>, chatId: ID): Message | undefined {
  const list = data.messagesByChat[chatId];
  return list && list.length > 0 ? list[list.length - 1] : undefined;
}

/** Pinned first, then most recent activity. Ties broken by id so the order is stable. */
export function compareChats(a: Chat, b: Chat): number {
  if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
  if (a.updatedAt !== b.updatedAt) return a.updatedAt < b.updatedAt ? 1 : -1;
  return a.id < b.id ? -1 : 1;
}

/**
 * A private chat opened from Contacts / New Message but never used: no messages and no draft.
 * Telegram does not list such a chat until it has a message, and neither do the chat list and search.
 * Saved Messages is always listed.
 */
export function isHiddenEmptyChat(chat: Chat, messagesByChat: ChatData['messagesByChat']): boolean {
  return (
    chat.type === 'private' &&
    chat.peerId !== ME_ID &&
    !chat.draftMessage &&
    (messagesByChat[chat.id]?.length ?? 0) === 0
  );
}

/**
 * The main list (`archived: false`) or the Archived folder (`archived: true`). With `messagesByChat`,
 * unused empty private chats are left out (`isHiddenEmptyChat`).
 */
export function selectChatList(
  chats: ChatData['chats'],
  archived = false,
  messagesByChat?: ChatData['messagesByChat'],
): Chat[] {
  return Object.values(chats)
    .filter((chat) => chat.isArchived === archived && !(messagesByChat && isHiddenEmptyChat(chat, messagesByChat)))
    .sort(compareChats);
}

/** Users in the contact list (unsorted; screens choose name or last-seen order). */
export function selectContacts(users: ChatData['users']): User[] {
  return Object.values(users).filter((user) => user.isContact);
}

// ── Contacts ─────────────────────────────────────────────────────────────────

export type ContactSort = 'name' | 'lastSeen';

const ARABIC_START = /^[\u0600-\u06FF]/;

/** Arabic-script names first (the UI language), then the rest, each in locale-aware order. Explicit, so it does not depend on the device's collation tables. */
export function compareNames(a: string, b: string): number {
  const aArabic = ARABIC_START.test(a.trim());
  const bArabic = ARABIC_START.test(b.trim());
  if (aArabic !== bArabic) return aArabic ? -1 : 1;
  return a.localeCompare(b, aArabic ? 'ar' : 'en', { sensitivity: 'base' });
}

/** "Last seen recently" (exact time hidden) ranks as if seen this long ago: above older exact times. */
const RECENTLY_RANK_MS = 2 * 24 * 60 * 60 * 1000;

export function lastSeenRank(user: User, nowMs: number): number {
  if (user.isOnline) return Number.POSITIVE_INFINITY;
  if (user.lastSeenAt === null) return nowMs - RECENTLY_RANK_MS;
  return Date.parse(user.lastSeenAt);
}

/** Contacts sorted by name (default, screen 6) or by last seen (online first, as in Telegram). Ties by id. */
export function sortContacts(users: User[], sort: ContactSort, now: Date = new Date()): User[] {
  const nowMs = now.getTime();
  return [...users].sort((a, b) => {
    if (sort === 'lastSeen') {
      const diff = lastSeenRank(b, nowMs) - lastSeenRank(a, nowMs);
      if (diff !== 0 && !Number.isNaN(diff)) return diff > 0 ? 1 : -1;
    }
    return compareNames(fullName(a), fullName(b)) || (a.id < b.id ? -1 : 1);
  });
}

/** Section letter for the alphabetical list: first letter, Arabic hamza/alef forms folded (أ إ آ → ا), Latin upper-cased. */
export function contactInitial(user: Pick<User, 'firstName' | 'lastName'>): string {
  const first = Array.from(normalizeForSearch(fullName(user)))[0] ?? '#';
  return /[a-z]/.test(first) ? first.toUpperCase() : ARABIC_START.test(first) ? first : '#';
}

/** Contacts whose name, @username or phone digits (3+) match. Empty query → all contacts. */
export function searchContacts(users: ChatData['users'], rawQuery: string): User[] {
  const query = normalizeForSearch(rawQuery);
  const contacts = selectContacts(users);
  if (!query) return contacts;
  const queryDigits = /^[+\d\s()-]+$/.test(query) ? query.replace(/\D/g, '') : '';
  return contacts.filter((user) => userMatches(user, query, queryDigits));
}

/** Member count of a group, or subscriber count of a channel; `undefined` for private chats. */
export function participantCount(data: Pick<ChatData, 'groups' | 'channels'>, chat: Chat): number | undefined {
  if (chat.type === 'group') return data.groups[chat.id]?.memberIds.length;
  if (chat.type === 'channel') return data.channels[chat.id]?.subscriberCount;
  return undefined;
}

/** Badge on the Chats tab: chats in the main list with unread messages, muted ones excluded (Telegram default). */
export function unreadChatsCount(chats: ChatData['chats']): number {
  let count = 0;
  for (const chat of Object.values(chats)) {
    if (!chat.isArchived && !chat.isMuted && chat.unreadCount > 0) count++;
  }
  return count;
}

/** The existing private chat with a user, if any. */
export function findPrivateChat(chats: ChatData['chats'], userId: ID): Chat | undefined {
  return Object.values(chats).find((chat) => chat.type === 'private' && chat.peerId === userId);
}

// ── Search ───────────────────────────────────────────────────────────────────

export interface ChatSearchResults {
  /** Chats whose title (or private peer's name/username) matches. Archived chats included. */
  chats: Chat[];
  /** Contacts matching name, @username or phone digits. */
  contacts: User[];
  /** Text messages and captions/file names that match, newest first. Service messages excluded. */
  messages: Message[];
}

const EMPTY_RESULTS: ChatSearchResults = Object.freeze({ chats: [], contacts: [], messages: [] }) as ChatSearchResults;
const MESSAGE_RESULT_LIMIT = 50;

function digitsOnly(text: string): string {
  return normalizeForSearch(text).replace(/\D/g, '');
}

function userMatches(user: User, query: string, queryDigits: string): boolean {
  return (
    matchesQuery(fullName(user), query) ||
    matchesQuery(user.username, query.replace(/^@/, '')) ||
    (queryDigits.length >= 3 && digitsOnly(user.phoneNumber).includes(queryDigits))
  );
}

/** Case-insensitive Arabic/English search over chats, contacts and messages. */
export function searchChatData(data: ChatData, rawQuery: string): ChatSearchResults {
  const query = normalizeForSearch(rawQuery);
  if (!query) return EMPTY_RESULTS;

  const chats = Object.values(data.chats)
    .filter((chat) => {
      if (matchesQuery(chat.title, query)) return true;
      if (chat.type !== 'private' || chat.peerId === ME_ID) return false;
      const peer = data.users[chat.peerId];
      return peer !== undefined && userMatches(peer, query, '');
    })
    .sort(compareChats);

  const contacts = searchContacts(data.users, rawQuery);

  const messages: Message[] = [];
  for (const list of Object.values(data.messagesByChat)) {
    for (const message of list) {
      if (message.type === 'service') continue;
      const fileName = message.type === 'text' ? undefined : message.media.fileName;
      if (matchesQuery(message.text, query) || matchesQuery(fileName, query)) messages.push(message);
    }
  }
  messages.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));

  return { chats, contacts, messages: messages.slice(0, MESSAGE_RESULT_LIMIT) };
}
