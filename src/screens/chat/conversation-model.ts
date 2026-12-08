/**
 * Pure per-chat-type decisions for the conversation screen (screens 8, 12, 16): header line, group
 * sender lookup and what sits at the bottom (composer or channel mute bar). Node-tested
 * (tests/groups.test.ts, tests/channels.test.ts).
 */
import { chatAvatarUri, fullName, isSavedMessages } from '@/store/chat-selectors';
import { ME_ID, type Chat, type ChatData, type ID } from '@/types/models';
import { formatLastSeen } from '@/utils/format-time';
import { peerColor } from '@/utils/peer-color';
import { MEMBERS, pluralAr, SUBSCRIBERS } from '@/utils/plural-ar';
import { isolateNumberGroups } from '@/utils/rtl';
import type { SenderInfo } from './message-list-model';

type Data = Pick<ChatData, 'users' | 'groups' | 'channels'>;

export type ConversationHeader = {
  title: string;
  plainTitle: string;
  subtitle?: string;
  subtitleHighlighted: boolean;
  avatarId: string;
  avatarUri?: string;
  saved: boolean;
};

/** Online members other than me ("8 أعضاء، 3 متصلون" style line). */
export function onlineMemberCount(memberIds: readonly ID[], users: ChatData['users']): number {
  return memberIds.filter((id) => id !== ME_ID && users[id]?.isOnline).length;
}

export function buildConversationHeader(chat: Chat, data: Data, now: Date = new Date()): ConversationHeader {
  const saved = isSavedMessages(chat);
  const base = { avatarUri: chatAvatarUri(chat, data.users), saved };
  if (chat.type === 'private') {
    const peer = data.users[chat.peerId];
    const plainTitle = saved || !peer ? chat.title : fullName(peer);
    return {
      ...base,
      title: isolateNumberGroups(plainTitle),
      plainTitle,
      subtitle: saved || !peer ? undefined : formatLastSeen(peer, now),
      subtitleHighlighted: !saved && (peer?.isOnline ?? false),
      avatarId: saved ? chat.id : chat.peerId,
    };
  }
  const title = isolateNumberGroups(chat.title);
  if (chat.type === 'group') {
    const members = data.groups[chat.id]?.memberIds ?? [];
    const online = onlineMemberCount(members, data.users);
    const count = pluralAr(members.length, MEMBERS);
    return { ...base, title, plainTitle: chat.title, subtitle: online > 0 ? `${count}، ${online} متصل` : count, subtitleHighlighted: false, avatarId: chat.id };
  }
  const subscribers = data.channels[chat.id]?.subscriberCount ?? 0;
  return { ...base, title, plainTitle: chat.title, subtitle: pluralAr(subscribers, SUBSCRIBERS), subtitleHighlighted: false, avatarId: chat.id };
}

/** Sender info for incoming group messages; undefined for other chat types. */
export function groupSenderLookup(chat: Chat, users: ChatData['users']): ((senderId: ID) => SenderInfo | undefined) | undefined {
  if (chat.type !== 'group') return undefined;
  return (senderId) => {
    const user = users[senderId];
    if (!user) return undefined;
    return { id: user.id, name: fullName(user), color: peerColor(user.id).name, avatarUri: user.avatar };
  };
}

/**
 * Bottom of the conversation: the composer where I can post; a channel I only read gets Telegram's
 * mute/unmute bar; a group I am no longer in gets a notice.
 */
export type BottomMode = 'composer' | 'channel-mute' | 'not-member';

export function bottomMode(chat: Chat, data: Data): BottomMode {
  if (chat.type === 'group') return data.groups[chat.id]?.memberIds.includes(ME_ID) ? 'composer' : 'not-member';
  if (chat.type === 'channel') return data.channels[chat.id]?.adminIds.includes(ME_ID) ? 'composer' : 'channel-mute';
  return 'composer';
}
