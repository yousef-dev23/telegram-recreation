/**
 * Local chat store: users, chats, messages, group and channel metadata.
 * Persisted to AsyncStorage under the key `chats`; seeded with fictional data on first launch.
 *
 * Hydration safety: zustand's `persist` writes the whole state on every `set`, even before the saved
 * data has been read. Every mutating action is therefore ignored until hydration has finished, so
 * the in-memory seed can never overwrite saved data. The splash screen waits for hydration
 * (`useStoresHydrated`), so screens never see the pre-hydration seed as if it were saved state.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createSeedData } from '@/data/seed';
import {
  ME_ID,
  type ChannelChat,
  type ChannelInfo,
  type Chat,
  type ChatData,
  type ChatPatch,
  type GroupChat,
  type GroupInfo,
  type ID,
  type Message,
  type PrivateChat,
  type TextMessage,
} from '@/types/models';
import {
  EMPTY_MESSAGES,
  findPrivateChat,
  fullName,
  isUnread,
  searchChatData,
  type ChatSearchResults,
} from './chat-selectors';
import { buildNewChannel, buildNewGroup, toggleReaction } from './chat-factory';
import { createSafeJsonStorage } from './storage';

export type NewChat =
  | { chat: PrivateChat }
  | { chat: GroupChat; group: GroupInfo }
  | { chat: ChannelChat; channel: ChannelInfo };

interface ChatActions {
  /** Appends my text message, updates the chat's preview time, clears its draft and unread count. Returns the new id, or null. */
  sendMessage: (chatId: ID, text: string) => ID | null;
  /** Adds a chat (and its group/channel metadata). Refuses duplicates. Returns true when added. */
  addChat: (input: NewChat) => boolean;
  /** Returns the private chat with `userId`, creating an empty one if needed. `ME_ID` → Saved Messages. */
  getOrCreatePrivateChat: (userId: ID) => ID | null;
  /** Changes title, avatar or draft. */
  updateChat: (chatId: ID, patch: ChatPatch) => void;
  /** Removes the chat, its messages and its metadata. */
  deleteChat: (chatId: ID) => void;
  /** Unread count → 0 and every unread incoming message → `read`. */
  markAsRead: (chatId: ID) => void;
  togglePin: (chatId: ID) => void;
  toggleMute: (chatId: ID) => void;
  /** Moves the chat to or from the Archived folder. Messages are kept. */
  setArchived: (chatId: ID, isArchived: boolean) => void;
  /** Case-insensitive Arabic/English search over chats, contacts and messages. */
  search: (query: string) => ChatSearchResults;
  /** The chat's messages, oldest first (a stable empty list when there are none). */
  getMessages: (chatId: ID) => readonly Message[];
  /** Replaces everything with fresh seed data (timestamps relative to now). */
  resetToSeed: () => void;
  /** New group (screens 14–15): me as owner + the picked contacts. Returns the chat id, or null (empty name / no members). */
  createGroup: (title: string, memberIds: readonly ID[]) => ID | null;
  /** New channel (screen 18) owned by me. Returns the chat id, or null (empty name). */
  createChannel: (title: string, description: string) => ID | null;
  /** Channel post reaction (screen 16): one per user, tap again to remove. */
  toggleReaction: (chatId: ID, messageId: ID, emoji: string) => void;
}

export type ChatState = ChatData & ChatActions;

/** The self-chat (seed id), recreated with the same id if it was deleted. */
export const SAVED_MESSAGES_ID = 'c_saved';
const SAVED_MESSAGES_TITLE = 'الرسائل المحفوظة'; // SavedMessages

let idCounter = 0;
/** Unique, sortable-enough local id: prefix + time + counter + random suffix. */
function newId(prefix: string): ID {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}${idCounter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Same array when nothing is unread, so unchanged chats do not trigger re-renders or writes. */
function readAll(messages: Message[]): Message[] {
  if (!messages.some(isUnread)) return messages;
  return messages.map((m) => (isUnread(m) ? { ...m, status: 'read' } : m));
}

function canPost(data: ChatData, chat: Chat): boolean {
  if (chat.type === 'group') return data.groups[chat.id]?.memberIds.includes(ME_ID) ?? false;
  if (chat.type === 'channel') return data.channels[chat.id]?.adminIds.includes(ME_ID) ?? false;
  return true;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const CHAT_TYPES = ['private', 'group', 'channel'];

/** Structural check of persisted data. Anything that fails is replaced by seed data. */
export function isChatData(value: unknown): value is ChatData {
  if (!isRecord(value)) return false;
  const { users, chats, messagesByChat, groups, channels } = value;
  if (!isRecord(users) || !isRecord(chats) || !isRecord(messagesByChat) || !isRecord(groups) || !isRecord(channels)) {
    return false;
  }
  for (const user of Object.values(users)) {
    if (!isRecord(user) || typeof user.id !== 'string' || typeof user.firstName !== 'string') return false;
  }
  for (const chat of Object.values(chats)) {
    if (
      !isRecord(chat) ||
      typeof chat.id !== 'string' ||
      typeof chat.title !== 'string' ||
      typeof chat.updatedAt !== 'string' ||
      typeof chat.type !== 'string' ||
      !CHAT_TYPES.includes(chat.type)
    ) {
      return false;
    }
  }
  for (const list of Object.values(messagesByChat)) {
    if (!Array.isArray(list)) return false;
    for (const m of list) {
      if (!isRecord(m) || typeof m.id !== 'string' || typeof m.chatId !== 'string' || typeof m.createdAt !== 'string' || typeof m.type !== 'string') {
        return false;
      }
    }
  }
  return true;
}

/** Seed message ids look like `m_<chatId>_01`; ids made by `newId('m')` have a single underscore. */
const SEED_MESSAGE_ID = /^m_.+_\d{2}$/;

/**
 * Seed chats introduced after schema v1, with the version that added them. A seed chat that is missing
 * from saved data of an OLDER version is new and gets added; otherwise its absence means the user
 * deleted or left it, and it stays gone. Every chat in the current seed has existed since v1.
 */
const SEED_CHAT_ADDED_IN: Record<ID, number> = {};

/**
 * Seed upgrade to the current schema (2026-12-05: v2 added sample photos, links and avatars; v3 channel reactions
 * and a weather photo post; v4 replaced the black-dog photo). Rebuilds from the current
 * seed, then puts back everything the user made: chats that are not in the seed (with their messages and
 * metadata), messages they sent in seed chats, and pin / mute / archive / title / draft choices. Read state
 * of seed messages restarts from the seed, except in chats where the user has sent messages (sending reads).
 */
export function migrateChatData(old: ChatData, seed: ChatData = createSeedData(), fromVersion = 1): ChatData {
  const next: ChatData = {
    users: { ...old.users, ...seed.users },
    chats: { ...seed.chats },
    messagesByChat: { ...seed.messagesByChat },
    groups: { ...seed.groups },
    channels: { ...seed.channels },
  };
  // Seed chats the user deleted or left (Group Information → Leave) stay deleted.
  for (const id of Object.keys(seed.chats)) {
    if (old.chats[id] || (SEED_CHAT_ADDED_IN[id] ?? 1) > fromVersion) continue;
    delete next.chats[id];
    delete next.messagesByChat[id];
    delete next.groups[id];
    delete next.channels[id];
  }
  for (const [id, chat] of Object.entries(old.chats)) {
    const own = (old.messagesByChat[id] ?? []).filter((m) => !SEED_MESSAGE_ID.test(m.id));
    const seedChat = seed.chats[id];
    if (!seedChat) {
      next.chats[id] = chat;
      next.messagesByChat[id] = old.messagesByChat[id] ?? [];
      if (old.groups[id]) next.groups[id] = old.groups[id];
      if (old.channels[id]) next.channels[id] = old.channels[id];
      continue;
    }
    const merged = own.length === 0 ? seed.messagesByChat[id] : [...readAll(seed.messagesByChat[id] ?? []), ...own].sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));
    const last = merged[merged.length - 1];
    next.messagesByChat[id] = merged;
    next.chats[id] = {
      ...seedChat,
      title: chat.title,
      isPinned: chat.isPinned,
      isMuted: chat.isMuted,
      isArchived: chat.isArchived,
      draftMessage: chat.draftMessage,
      updatedAt: last && last.createdAt > seedChat.updatedAt ? last.createdAt : seedChat.updatedAt,
      unreadCount: own.length === 0 ? seedChat.unreadCount : 0,
    } as Chat;
  }
  return next;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get, api) => {
      /** False until the saved state has been loaded; mutating actions are ignored before that. */
      const ready = (action: string): boolean => {
        if (api.persist.hasHydrated()) return true;
        console.warn(`[chat-store] ${action} ignored: saved chats are still loading`);
        return false;
      };

      /** Applies `update` to an existing chat; no-op (and no write) when the chat does not exist. */
      const patchChat = (action: string, chatId: ID, update: (chat: Chat) => Chat) => {
        if (!ready(action)) return;
        const chat = get().chats[chatId];
        if (!chat) return;
        set((s) => ({ chats: { ...s.chats, [chatId]: update(chat) } }));
      };

      return {
        ...createSeedData(),

        sendMessage: (chatId, text) => {
          if (!ready('sendMessage')) return null;
          const body = text.trim();
          const state = get();
          const chat = state.chats[chatId];
          if (!body || !chat || !canPost(state, chat)) return null;

          const now = new Date().toISOString();
          const isSelf = chat.type === 'private' && chat.peerId === ME_ID;
          const message: TextMessage = {
            id: newId('m'),
            chatId,
            senderId: ME_ID,
            type: 'text',
            text: body,
            createdAt: now,
            // Saved Messages has no recipient, so it is read at once. Others start at one tick.
            status: isSelf ? 'read' : 'sent',
            isOutgoing: true,
            // A channel post is seen by its author at once (screen 16 shows views on every post).
            ...(chat.type === 'channel' ? { views: 1 } : {}),
          };
          // Sending happens from the open chat, so everything in it counts as read.
          const previous = state.messagesByChat[chatId] ?? [];
          set((s) => ({
            messagesByChat: { ...s.messagesByChat, [chatId]: [...readAll(previous), message] },
            chats: { ...s.chats, [chatId]: { ...chat, updatedAt: now, unreadCount: 0, draftMessage: undefined } },
          }));
          return message.id;
        },

        addChat: (input) => {
          if (!ready('addChat')) return false;
          const state = get();
          const { chat } = input;
          if (state.chats[chat.id]) return false;
          if (chat.type === 'private') {
            if (chat.peerId !== ME_ID && !state.users[chat.peerId]) return false;
            if (findPrivateChat(state.chats, chat.peerId)) return false;
          }
          if ('group' in input) {
            const { group } = input;
            const knownIds = (ids: ID[]) => ids.every((id) => id === ME_ID || state.users[id] !== undefined);
            if (group.chatId !== chat.id || !knownIds(group.memberIds) || !group.adminIds.every((id) => group.memberIds.includes(id))) {
              return false;
            }
          }
          if ('channel' in input && input.channel.chatId !== chat.id) return false;

          set((s) => ({
            chats: { ...s.chats, [chat.id]: chat },
            messagesByChat: { ...s.messagesByChat, [chat.id]: s.messagesByChat[chat.id] ?? [] },
            ...('group' in input ? { groups: { ...s.groups, [chat.id]: input.group } } : {}),
            ...('channel' in input ? { channels: { ...s.channels, [chat.id]: input.channel } } : {}),
          }));
          return true;
        },

        getOrCreatePrivateChat: (userId) => {
          const state = get();
          const existing = findPrivateChat(state.chats, userId);
          if (existing) return existing.id;
          if (!ready('getOrCreatePrivateChat')) return null;
          const user = state.users[userId];
          if (!user && userId !== ME_ID) return null;
          const chat: PrivateChat = {
            id: userId === ME_ID ? SAVED_MESSAGES_ID : newId('c'),
            type: 'private',
            peerId: userId,
            title: user ? fullName(user) : SAVED_MESSAGES_TITLE,
            updatedAt: new Date().toISOString(),
            unreadCount: 0,
            isPinned: false,
            isMuted: false,
            isArchived: false,
          };
          return get().addChat({ chat }) ? chat.id : null;
        },

        updateChat: (chatId, patch) => patchChat('updateChat', chatId, (chat) => ({ ...chat, ...patch })),

        deleteChat: (chatId) => {
          if (!ready('deleteChat') || !get().chats[chatId]) return;
          set((s) => {
            const { [chatId]: _chat, ...chats } = s.chats;
            const { [chatId]: _messages, ...messagesByChat } = s.messagesByChat;
            const { [chatId]: _group, ...groups } = s.groups;
            const { [chatId]: _channel, ...channels } = s.channels;
            return { chats, messagesByChat, groups, channels };
          });
        },

        markAsRead: (chatId) => {
          if (!ready('markAsRead')) return;
          const state = get();
          const chat = state.chats[chatId];
          const messages = state.messagesByChat[chatId] ?? [];
          if (!chat) return;
          const updated = readAll(messages);
          if (chat.unreadCount === 0 && updated === messages) return; // nothing to do, no write
          set((s) => ({
            chats: { ...s.chats, [chatId]: { ...chat, unreadCount: 0 } },
            messagesByChat: { ...s.messagesByChat, [chatId]: updated },
          }));
        },

        togglePin: (chatId) => patchChat('togglePin', chatId, (chat) => ({ ...chat, isPinned: !chat.isPinned })),

        toggleMute: (chatId) => patchChat('toggleMute', chatId, (chat) => ({ ...chat, isMuted: !chat.isMuted })),

        setArchived: (chatId, isArchived) => {
          if (get().chats[chatId]?.isArchived === isArchived) return;
          patchChat('setArchived', chatId, (chat) => ({ ...chat, isArchived }));
        },

        search: (query) => searchChatData(get(), query),

        getMessages: (chatId) => get().messagesByChat[chatId] ?? EMPTY_MESSAGES,

        resetToSeed: () => {
          if (!ready('resetToSeed')) return;
          set(createSeedData(new Date()));
        },

        createGroup: (title, memberIds) => {
          if (!ready('createGroup')) return null;
          const built = buildNewGroup(title, memberIds, get().users, newId('g'), newId('m'), new Date());
          if (!built) return null;
          set((s) => ({
            chats: { ...s.chats, [built.chat.id]: built.chat },
            groups: { ...s.groups, [built.chat.id]: built.group },
            messagesByChat: { ...s.messagesByChat, [built.chat.id]: [built.message] },
          }));
          return built.chat.id;
        },

        createChannel: (title, description) => {
          if (!ready('createChannel')) return null;
          const built = buildNewChannel(title, description, newId('ch'), newId('m'), new Date());
          if (!built) return null;
          set((s) => ({
            chats: { ...s.chats, [built.chat.id]: built.chat },
            channels: { ...s.channels, [built.chat.id]: built.channel },
            messagesByChat: { ...s.messagesByChat, [built.chat.id]: [built.message] },
          }));
          return built.chat.id;
        },

        toggleReaction: (chatId, messageId, emoji) => {
          if (!ready('toggleReaction')) return;
          const list = get().messagesByChat[chatId];
          if (!list?.some((m) => m.id === messageId && m.type !== 'service')) return;
          set((s) => ({
            messagesByChat: {
              ...s.messagesByChat,
              [chatId]: list.map((m) => (m.id === messageId ? { ...m, reactions: toggleReaction(m.reactions, emoji) } : m)),
            },
          }));
        },
      };
    },
    {
      name: 'chats',
      version: 4,
      storage: createSafeJsonStorage<ChatData>('chat-store'),
      partialize: ({ users, chats, messagesByChat, groups, channels }): ChatData => ({
        users,
        chats,
        messagesByChat,
        groups,
        channels,
      }),
      // v3 → v4: seed photo `black-dog` replaced by `puppies-grass` (re-seeding refreshes the stale key).
      // Future schema changes: transform old data here. Unknown shapes are rejected by `merge`.
      migrate: (persisted, version) => (version < 4 && isChatData(persisted) ? migrateChatData(persisted, createSeedData(), version) : (persisted as ChatData)),
      merge: (persisted, current) => {
        if (persisted === undefined || persisted === null) return current; // first launch → seed
        if (!isChatData(persisted)) {
          console.warn('[chat-store] saved chats have an unexpected shape; using seed data');
          return current;
        }
        return { ...current, ...persisted };
      },
    },
  ),
);
