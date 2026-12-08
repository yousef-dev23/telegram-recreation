/**
 * Pure view model for one chat-list row (no React): everything a row shows, derived from the store
 * data. Kept separate so the row component stays dumb and the bidi rules can be tested in Node.
 */
import { ar } from '@/i18n/ar';
import { chatAvatarUri, isSavedMessages, lastMessage } from '@/store/chat-selectors';
import type { Chat, ChatData, Message, MessageStatus } from '@/types/models';
import { formatChatListTime } from '@/utils/format-time';
import { containsArabic, containsLatin, isolateNumberGroups, isRtlText, ltrIsolate, RLM } from '@/utils/rtl';

export type PreviewPrefix = { text: string; tone: 'sender' | 'draft' };

export type ChatRowModel = {
  id: string;
  type: Chat['type'];
  /** Display-ready title (number groups isolated). */
  title: string;
  /** Plain title for the avatar initials and accessibility. */
  plainTitle: string;
  /** Peer id for private chats (avatar color matches the person everywhere), chat id otherwise. */
  avatarKey: string;
  avatarUri?: string;
  isSavedMessages: boolean;
  isVerified: boolean;
  isMuted: boolean;
  isPinned: boolean;
  unreadCount: number;
  time: string;
  /** Unread and not muted: time is drawn in the accent color. */
  timeHighlighted: boolean;
  /** Ticks for my last message; null when the last message is incoming, a draft, or in Saved Messages. */
  outgoingStatus: MessageStatus | null;
  /** RLM when the preview paragraph must be RTL (see buildPreview). Rendered first. */
  paragraphMark: string;
  prefix: PreviewPrefix | null;
  body: string;
};

type RowData = Pick<ChatData, 'users' | 'messagesByChat'>;

/** One-line text of a message, as Telegram shows it in the list. */
function messageText(message: Message): string {
  switch (message.type) {
    case 'text':
    case 'service':
      return message.text;
    case 'image':
      return message.text ?? ar.chatList.photo;
    case 'video':
      return message.text ?? ar.chatList.video;
    case 'file':
      return message.text ?? message.media.fileName ?? ar.chatList.file;
  }
}

function senderPrefix(chat: Chat, message: Message, data: RowData): string | null {
  if (chat.type !== 'group' || message.type === 'service') return null;
  if (message.isOutgoing) return ar.chatList.you;
  const sender = data.users[message.senderId];
  return sender ? sender.firstName : null;
}

/**
 * Bidi rules for the preview line:
 * - Number groups (ranges, phone numbers) are isolated so their digit groups keep LTR order.
 * - If the body contains Arabic, the paragraph is forced RTL with a leading RLM. Otherwise a Latin
 *   sender name (`Emma: موافقة…`) would make Android lay the whole line out LTR.
 * - If the body is Latin without Arabic, it is wrapped in an LTR isolate, so that after an Arabic
 *   prefix (`طارق: OK!`) its trailing punctuation stays with it. A Latin-only line is LTR anyway.
 */
export function buildPreview(prefixText: string | null, rawBody: string): Pick<ChatRowModel, 'paragraphMark' | 'body'> & { prefixText: string | null } {
  const oneLine = rawBody.replace(/\s+/g, ' ').trim();
  const isolated = isolateNumberGroups(oneLine);
  if (isRtlText(oneLine)) {
    return { paragraphMark: RLM, prefixText: prefixText && `${prefixText}: `, body: isolated };
  }
  const body = containsLatin(oneLine) && prefixText !== null && containsArabic(prefixText) ? ltrIsolate(isolated) : isolated;
  return { paragraphMark: '', prefixText: prefixText && `${prefixText}: `, body };
}

export function buildChatRowModel(chat: Chat, data: RowData, now: Date): ChatRowModel {
  const message = lastMessage(data, chat.id);
  const saved = isSavedMessages(chat);
  const draft = chat.draftMessage?.trim();

  let prefix: PreviewPrefix | null = null;
  let preview: Pick<ChatRowModel, 'paragraphMark' | 'body'>;
  if (draft) {
    const built = buildPreview(ar.chatList.draft, draft);
    prefix = { text: built.prefixText ?? '', tone: 'draft' };
    preview = built;
  } else if (message) {
    const built = buildPreview(senderPrefix(chat, message, data), messageText(message));
    prefix = built.prefixText ? { text: built.prefixText, tone: 'sender' } : null;
    preview = built;
  } else {
    preview = { paragraphMark: '', body: '' };
  }

  const outgoingStatus = !draft && message && message.isOutgoing && message.type !== 'service' && !saved ? message.status : null;

  return {
    id: chat.id,
    type: chat.type,
    title: isolateNumberGroups(chat.title),
    plainTitle: chat.title,
    avatarKey: chat.type === 'private' ? chat.peerId : chat.id,
    avatarUri: chatAvatarUri(chat, data.users),
    isSavedMessages: saved,
    isVerified: chat.type === 'channel' && chat.isVerified === true,
    isMuted: chat.isMuted,
    isPinned: chat.isPinned,
    unreadCount: chat.unreadCount,
    time: formatChatListTime(message?.createdAt ?? chat.updatedAt, now),
    timeHighlighted: chat.unreadCount > 0 && !chat.isMuted,
    outgoingStatus,
    paragraphMark: preview.paragraphMark,
    prefix,
    body: preview.body,
  };
}
