/**
 * Pure model for Global Search (screen 5): runs the local search over the
 * store data and shapes two sections: chats (including contacts that have no visible chat yet) and
 * messages, with a highlighted snippet. No React, so tests/search.test.ts checks it in Node.
 */
import { ar } from '@/i18n/ar';
import { chatAvatarUri, findPrivateChat, fullName, isHiddenEmptyChat, isSavedMessages, searchChatData } from '@/store/chat-selectors';
import { ME_ID, type Chat, type ChatData, type Message } from '@/types/models';
import { formatChatListTime, formatLastSeen } from '@/utils/format-time';
import { MEMBERS, pluralAr, SUBSCRIBERS } from '@/utils/plural-ar';
import { isolateNumberGroups, isRtlText, LRI, PDI, RLM } from '@/utils/rtl';
import { findMatchRange, normalizeForSearch } from '@/utils/search';

export type PeerResult = {
  kind: 'peer';
  key: string;
  /** Open this chat… */
  chatId?: string;
  /** …or create/open the private chat with this contact. */
  userId?: string;
  title: string;
  plainTitle: string;
  subtitle: string;
  subtitleHighlighted: boolean;
  avatarKey: string;
  avatarUri?: string;
  saved: boolean;
  online: boolean;
};

export type Snippet = { paragraphMark: string; before: string; match: string; after: string };

export type MessageResult = {
  kind: 'message';
  key: string;
  chatId: string;
  messageId: string;
  title: string;
  plainTitle: string;
  avatarKey: string;
  avatarUri?: string;
  saved: boolean;
  time: string;
  /** "أنت: " or a group sender's first name. */
  prefix: string | null;
  snippet: Snippet;
};

export type SearchItem = { kind: 'section'; key: string; title: string } | PeerResult | MessageResult;

export type SearchResults = { items: SearchItem[]; peerCount: number; messageCount: number };

/** A lead longer than this is trimmed (with …) to about LEAD_KEEP characters before the match. */
const LEAD_MAX = 30;
const LEAD_KEEP = 20;

function chatSubtitle(chat: Chat, data: ChatData, now: Date): { text: string; highlighted: boolean } {
  if (chat.type === 'group') return { text: pluralAr(data.groups[chat.id]?.memberIds.length ?? 0, MEMBERS), highlighted: false };
  if (chat.type === 'channel') return { text: pluralAr(data.channels[chat.id]?.subscriberCount ?? 0, SUBSCRIBERS), highlighted: false };
  if (chat.peerId === ME_ID) return { text: '', highlighted: false };
  const peer = data.users[chat.peerId];
  return peer ? { text: formatLastSeen(peer, now), highlighted: peer.isOnline } : { text: '', highlighted: false };
}

/**
 * One-line snippet around the match: RTL paragraph mark when Arabic, number groups isolated per part.
 * A line without Arabic is wrapped in an LTR isolate (LRI … PDI across before/match/after): after the
 * Arabic «أنت: » prefix the row's paragraph is RTL, and without the isolate the bidi algorithm moved
 * the sentence's trailing punctuation to the far left ("?Can you share the agenda :أنت", device QA
 * 2026-12-05). Without a prefix the isolate changes nothing (isolates are skipped for paragraph direction).
 */
export function buildSnippet(raw: string, normalizedQuery: string): Snippet {
  const line = raw.replace(/\s+/g, ' ').trim();
  const range = findMatchRange(line, normalizedQuery);
  const paragraphMark = isRtlText(line) ? RLM : '';
  const [open, close] = paragraphMark ? ['', ''] : [LRI, PDI];
  if (!range) return { paragraphMark, before: `${open}${isolateNumberGroups(line)}${close}`, match: '', after: '' };
  const [start, end] = range;
  let before = line.slice(0, start);
  if (before.length > LEAD_MAX) {
    const cut = before.lastIndexOf(' ', before.length - LEAD_KEEP);
    before = `…${before.slice(cut >= 0 ? cut + 1 : before.length - LEAD_KEEP)}`;
  }
  return {
    paragraphMark,
    before: `${open}${isolateNumberGroups(before)}`,
    match: isolateNumberGroups(line.slice(start, end)),
    after: `${isolateNumberGroups(line.slice(end))}${close}`,
  };
}

function messageText(m: Message): string {
  if (m.type === 'text' || m.type === 'service') return m.text;
  return m.text?.trim() ? m.text : (m.media.fileName ?? '');
}

export function buildSearchResults(data: ChatData, rawQuery: string, now: Date = new Date()): SearchResults {
  const query = normalizeForSearch(rawQuery);
  if (!query) return { items: [], peerCount: 0, messageCount: 0 };
  const found = searchChatData(data, rawQuery);

  const peers: PeerResult[] = found.chats
    .filter((chat) => !isHiddenEmptyChat(chat, data.messagesByChat))
    .map((chat) => {
      const sub = chatSubtitle(chat, data, now);
      const title = chat.type === 'private' && chat.peerId !== ME_ID && data.users[chat.peerId] ? fullName(data.users[chat.peerId]) : chat.title;
      return {
        kind: 'peer',
        key: `chat-${chat.id}`,
        chatId: chat.id,
        title: isolateNumberGroups(title),
        plainTitle: title,
        subtitle: sub.text,
        subtitleHighlighted: sub.highlighted,
        avatarKey: chat.type === 'private' && chat.peerId !== ME_ID ? chat.peerId : chat.id,
        avatarUri: chatAvatarUri(chat, data.users),
        saved: isSavedMessages(chat),
        online: chat.type === 'private' && chat.peerId !== ME_ID && (data.users[chat.peerId]?.isOnline ?? false),
      };
    });
  const listedPeers = new Set(peers.map((p) => p.avatarKey));
  for (const user of found.contacts) {
    if (listedPeers.has(user.id)) continue;
    const existing = findPrivateChat(data.chats, user.id);
    const name = fullName(user);
    peers.push({
      kind: 'peer',
      key: `user-${user.id}`,
      // A hidden empty chat is reused through getOrCreatePrivateChat.
      userId: user.id,
      chatId: existing && !isHiddenEmptyChat(existing, data.messagesByChat) ? existing.id : undefined,
      title: isolateNumberGroups(name),
      plainTitle: name,
      subtitle: formatLastSeen(user, now),
      subtitleHighlighted: user.isOnline,
      avatarKey: user.id,
      avatarUri: user.avatar,
      saved: false,
      online: user.isOnline,
    });
  }

  const messages: MessageResult[] = found.messages.flatMap((m) => {
    const chat = data.chats[m.chatId];
    if (!chat) return [];
    const saved = isSavedMessages(chat);
    const title = chat.type === 'private' && !saved && data.users[chat.peerId] ? fullName(data.users[chat.peerId]) : chat.title;
    const sender = data.users[m.senderId];
    const prefix = saved
      ? null
      : m.senderId === ME_ID
        ? `${ar.chatList.you}: `
        : chat.type === 'group' && sender
          ? `${sender.firstName}: `
          : null;
    return [
      {
        kind: 'message' as const,
        key: `msg-${m.id}`,
        chatId: chat.id,
        messageId: m.id,
        title: isolateNumberGroups(title),
        plainTitle: title,
        avatarKey: chat.type === 'private' && !saved ? chat.peerId : chat.id,
        avatarUri: chatAvatarUri(chat, data.users),
        saved,
        time: formatChatListTime(m.createdAt, now),
        prefix,
        snippet: buildSnippet(messageText(m), query),
      },
    ];
  });

  const items: SearchItem[] = [];
  if (peers.length) items.push({ kind: 'section', key: 'section-chats', title: ar.search.chats }, ...peers);
  if (messages.length) items.push({ kind: 'section', key: 'section-messages', title: ar.search.messages }, ...messages);
  return { items, peerCount: peers.length, messageCount: messages.length };
}
