/**
 * Pure builders for chats the user creates (screens 14–15 New Group, 18 New Channel) and for channel
 * reactions (16). The store calls these and only adds persistence; tests/groups.test.ts checks them in Node.
 */
import { ME_ID, SYSTEM_SENDER_ID, type ChannelChat, type ChannelInfo, type ChatData, type GroupChat, type GroupInfo, type ID, type Reaction, type ServiceMessage } from '@/types/models';

/** Telegram's limits: group/channel titles up to 128 characters, channel descriptions up to 255. */
export const TITLE_MAX = 128;
export const DESCRIPTION_MAX = 255;

/** Trimmed name with inner whitespace collapsed; '' when unusable. */
export function cleanTitle(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, TITLE_MAX);
}

export type NewGroupResult = { chat: GroupChat; group: GroupInfo; message: ServiceMessage };

/**
 * A new group with me as owner and only admin, the picked contacts as members (unknown or duplicate
 * ids dropped, order kept) and a "group created" service message. Null when the title is empty or
 * no valid member remains.
 */
export function buildNewGroup(title: string, memberIds: readonly ID[], users: ChatData['users'], id: ID, messageId: ID, now: Date): NewGroupResult | null {
  const name = cleanTitle(title);
  const members = [...new Set(memberIds)].filter((m) => m !== ME_ID && users[m] !== undefined);
  if (!name || members.length === 0) return null;
  const at = now.toISOString();
  return {
    chat: { id, type: 'group', title: name, updatedAt: at, unreadCount: 0, isPinned: false, isMuted: false, isArchived: false },
    group: { chatId: id, ownerId: ME_ID, adminIds: [ME_ID], memberIds: [ME_ID, ...members] },
    message: { id: messageId, chatId: id, senderId: SYSTEM_SENDER_ID, type: 'service', text: `أنشأتِ المجموعة «${name}»`, createdAt: at, status: 'read', isOutgoing: false },
  };
}

export type NewChannelResult = { chat: ChannelChat; channel: ChannelInfo; message: ServiceMessage };

/** Public link name for a new channel: Latin letters/digits from the title, else a short id-based one. */
export function channelUsername(title: string, id: ID): string {
  const latin = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  const suffix = id.replace(/[^a-z0-9]/gi, '').slice(-4).toLowerCase();
  return latin.length >= 3 ? `${latin.slice(0, 24)}_${suffix}` : `channel_${suffix}`;
}

/** A new channel owned by me: entered name and description, 1 subscriber (me), a "created" service message. */
export function buildNewChannel(title: string, description: string, id: ID, messageId: ID, now: Date): NewChannelResult | null {
  const name = cleanTitle(title);
  if (!name) return null;
  const about = description.trim().slice(0, DESCRIPTION_MAX);
  const at = now.toISOString();
  return {
    chat: { id, type: 'channel', title: name, updatedAt: at, unreadCount: 0, isPinned: false, isMuted: false, isArchived: false },
    channel: { chatId: id, ...(about ? { description: about } : {}), username: channelUsername(name, id), subscriberCount: 1, ownerId: ME_ID, adminIds: [ME_ID] },
    message: { id: messageId, chatId: id, senderId: SYSTEM_SENDER_ID, type: 'service', text: `تم إنشاء القناة «${name}»`, createdAt: at, status: 'read', isOutgoing: false },
  };
}

/** One reaction per user, as in Telegram: tapping mine removes it, tapping another moves it there. */
export function toggleReaction(reactions: readonly Reaction[] | undefined, emoji: string): Reaction[] {
  const list = reactions ?? [];
  const current = list.find((r) => r.mine);
  let next = list.map((r) => (r.mine ? { ...r, count: r.count - 1, mine: false } : r));
  if (current?.emoji !== emoji) {
    const target = next.find((r) => r.emoji === emoji);
    next = target ? next.map((r) => (r.emoji === emoji ? { ...r, count: r.count + 1, mine: true } : r)) : [...next, { emoji, count: 1, mine: true }];
  }
  return next.filter((r) => r.count > 0);
}
