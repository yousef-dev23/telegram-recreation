/**
 * Pure view model for Group Information (screen 13): header line, member rows with roles, description.
 * Node-tested (tests/groups.test.ts).
 */
import { fullName, lastSeenRank } from '@/store/chat-selectors';
import { ME_ID, type ChatData, type GroupChat, type GroupInfo, type ID } from '@/types/models';
import { formatLastSeen } from '@/utils/format-time';
import { MEMBERS, pluralAr } from '@/utils/plural-ar';
import { isolateNumberGroups, isRtlText, RLM } from '@/utils/rtl';

export type MemberRole = 'owner' | 'admin' | 'member';

export type MemberRow = {
  id: ID;
  name: string;
  plainName: string;
  status: string;
  online: boolean;
  avatarUri?: string;
  role: MemberRole;
  isMe: boolean;
};

export type GroupInfoModel = {
  title: string;
  plainTitle: string;
  /** "8 أعضاء". */
  subtitle: string;
  description?: string;
  members: MemberRow[];
  amAdmin: boolean;
};

export type GroupLabels = { you: string };

export function roleOf(group: GroupInfo, id: ID): MemberRole {
  if (group.ownerId === id) return 'owner';
  return group.adminIds.includes(id) ? 'admin' : 'member';
}

/** Me first (as in Telegram), then online members, then by last seen (newest first). */
export function buildGroupInfo(chat: GroupChat, group: GroupInfo, users: ChatData['users'], me: { name: string; avatarUri?: string }, labels: GroupLabels, now: Date = new Date()): GroupInfoModel {
  const t = now.getTime();
  const members: MemberRow[] = [];
  for (const id of group.memberIds) {
    if (id === ME_ID) {
      members.push({ id, name: isolateNumberGroups(me.name), plainName: me.name, status: labels.you, online: true, avatarUri: me.avatarUri, role: roleOf(group, id), isMe: true });
      continue;
    }
    const user = users[id];
    if (!user) continue;
    const name = fullName(user);
    members.push({ id, name: isolateNumberGroups(name), plainName: name, status: formatLastSeen(user, now), online: user.isOnline, avatarUri: user.avatar, role: roleOf(group, id), isMe: false });
  }
  // Online members also rank +Infinity, so "me first" is its own key, not a rank value.
  const rank = (m: MemberRow) => lastSeenRank(users[m.id], t);
  members.sort((a, b) => Number(b.isMe) - Number(a.isMe) || (a.isMe ? 0 : rank(b) - rank(a)) || a.plainName.localeCompare(b.plainName));
  const description = group.description?.trim();
  return {
    title: isolateNumberGroups(chat.title),
    plainTitle: chat.title,
    subtitle: pluralAr(group.memberIds.length, MEMBERS),
    ...(description ? { description: isRtlText(description) ? RLM + isolateNumberGroups(description) : description } : {}),
    members,
    amAdmin: group.adminIds.includes(ME_ID),
  };
}
