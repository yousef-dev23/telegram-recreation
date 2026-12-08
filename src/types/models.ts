/**
 * Data models for the local-only Telegram recreation.
 *
 * Conventions
 * - IDs are stable strings with a readable prefix: `u_` user, `c_` private chat, `g_` group,
 *   `ch_` channel, `m_` message, `media_` media.
 * - Timestamps are ISO 8601 strings in UTC (`new Date().toISOString()`).
 * - `undefined` (an omitted optional field) means "not set". `null` is used only where "explicitly
 *   unknown" is a real state (e.g. `lastSeenAt: null` = last seen recently / hidden).
 * - Everything in the store is JSON-serializable, so it can be persisted as-is. Images are referenced
 *   by a string key (`uri`), never by a `require()` number, because bundled asset numbers can change
 *   between builds.
 */

export type ID = string;
/** ISO 8601 timestamp, e.g. `2026-12-04T09:30:00.000Z`. */
export type ISODateString = string;

/** The signed-in user. Matches `ME.id` in `src/data/me.ts`. */
export const ME_ID = 'me';
/** Sender of service messages ("Group created"). Not a user. */
export const SYSTEM_SENDER_ID = 'system';

// ── Users ────────────────────────────────────────────────────────────────────

export interface User {
  id: ID;
  firstName: string;
  lastName?: string;
  /** Without the leading `@`. */
  username?: string;
  /** Fictional numbers only (+1 202 555 01XX range). Display format, e.g. `+1 202 555 0101`. */
  phoneNumber: string;
  bio?: string;
  /** Asset key or URI; omitted → initials avatar in the peer color. */
  avatar?: string;
  isOnline: boolean;
  /** When the user was last online. `null` = "last seen recently" (exact time hidden). Ignored while online. */
  lastSeenAt: ISODateString | null;
  /** In the user's contact list. Group members who are not contacts have `false`. */
  isContact: boolean;
}

// ── Media ────────────────────────────────────────────────────────────────────

export type MediaType = 'image' | 'video' | 'file';

export interface Media {
  id: ID;
  type: MediaType;
  /**
   * Logical reference. `asset:<key>` for bundled sample assets (resolved by a media registry in G3),
   * or a `file://` / `https://` URI. Seed files use `local://files/<name>` and are not openable.
   */
  uri: string;
  fileName?: string;
  /** Bytes. */
  fileSize?: number;
  width?: number;
  height?: number;
  /** Seconds (video). */
  duration?: number;
}

// ── Messages ─────────────────────────────────────────────────────────────────

/**
 * Outgoing: sending → sent (✓) → delivered → read (✓✓).
 * Incoming: `delivered` = not read by me yet (counts as unread), `read` = read by me.
 */
export interface Reaction {
  emoji: string;
  count: number;
  mine: boolean;
}

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

interface MessageBase {
  id: ID;
  chatId: ID;
  /** A user id, `ME_ID`, or `SYSTEM_SENDER_ID` (service messages only). */
  senderId: ID;
  createdAt: ISODateString;
  status: MessageStatus;
  /** Always `senderId === ME_ID`. Stored for cheap rendering; the seed integrity check enforces it. */
  isOutgoing: boolean;
  replyToMessageId?: ID;
  isEdited?: boolean;
  /** Channel posts only. */
  views?: number;
  /** Channel post reactions (screen 16). `mine`: I picked this one. */
  reactions?: Reaction[];
}

export interface TextMessage extends MessageBase {
  type: 'text';
  text: string;
}

export interface MediaMessage extends MessageBase {
  type: MediaType;
  media: Media;
  /** Optional caption. */
  text?: string;
}

/** "Layla created the group" etc. Rendered as a centered pill, never counted as unread. */
export interface ServiceMessage extends MessageBase {
  type: 'service';
  senderId: typeof SYSTEM_SENDER_ID;
  text: string;
}

export type Message = TextMessage | MediaMessage | ServiceMessage;
export type MessageType = Message['type'];

// ── Chats ────────────────────────────────────────────────────────────────────

export type ChatType = 'private' | 'group' | 'channel';

interface ChatBase {
  id: ID;
  type: ChatType;
  /** Private chats: the peer's full name at creation (kept in sync by the store). */
  title: string;
  avatar?: string;
  /** Created, or last message sent/received. Drives chat-list order. */
  updatedAt: ISODateString;
  /** Incoming messages with status `delivered`. Kept equal to that count by the store. */
  unreadCount: number;
  isPinned: boolean;
  isMuted: boolean;
  isArchived: boolean;
  draftMessage?: string;
}

export interface PrivateChat extends ChatBase {
  type: 'private';
  /** The other participant. `ME_ID` makes it Saved Messages (the self-chat). Participants = [ME_ID, peerId]. */
  peerId: ID;
}

/** Participants live in `GroupInfo.memberIds` (one source of truth). */
export interface GroupChat extends ChatBase {
  type: 'group';
}

export interface ChannelChat extends ChatBase {
  type: 'channel';
  isVerified?: boolean;
}

export type Chat = PrivateChat | GroupChat | ChannelChat;

/** Fields that `updateChat` may change. Pin/mute/archive/read have their own actions. */
export type ChatPatch = Partial<Pick<ChatBase, 'title' | 'avatar' | 'draftMessage'>>;

// ── Group / channel metadata (keyed by chat id) ──────────────────────────────

export interface GroupInfo {
  chatId: ID;
  description?: string;
  ownerId: ID;
  /** Includes the owner. Every admin is also a member. */
  adminIds: ID[];
  /** Includes `ME_ID` when the user is a member. Member count = `memberIds.length`. */
  memberIds: ID[];
}

export interface ChannelInfo {
  chatId: ID;
  description?: string;
  /** Public link: t.me/<username>. Fictional. */
  username: string;
  /** Subscribers are a count only: channels have thousands, and their list is not shown. */
  subscriberCount: number;
  ownerId: ID;
  adminIds: ID[];
}

/** The persisted part of the chat store. */
export interface ChatData {
  users: Record<ID, User>;
  chats: Record<ID, Chat>;
  /** Sorted by `createdAt` ascending; the last element is the chat's last message. */
  messagesByChat: Record<ID, Message[]>;
  groups: Record<ID, GroupInfo>;
  channels: Record<ID, ChannelInfo>;
}
