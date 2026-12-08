/** Pure view model for contact rows (no React Native imports, so the Node suite can use it). */
import { fullName } from '@/store/chat-selectors';
import type { User } from '@/types/models';
import { formatLastSeen } from '@/utils/format-time';
import { isolateNumberGroups } from '@/utils/rtl';

/** What a contact row shows, derived once per list build (not per render). */
export type ContactRowModel = {
  id: string;
  /** Display name (number groups isolated for RTL rows). */
  name: string;
  /** Unmodified name for avatar initials and accessibility. */
  plainName: string;
  status: string;
  isOnline: boolean;
  avatarUri?: string;
};

export function buildContactRowModel(user: User, now: Date): ContactRowModel {
  const name = fullName(user);
  return { id: user.id, name: isolateNumberGroups(name), plainName: name, status: formatLastSeen(user, now), isOnline: user.isOnline, avatarUri: user.avatar };
}
