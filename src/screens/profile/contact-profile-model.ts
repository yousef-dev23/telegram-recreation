/**
 * Pure view model for Contact Profile (screen 9). No React: tests/media.test.ts
 * checks it in Node. Mixed-direction values are prepared here so the screen only renders strings.
 */
import { fullName } from '@/store/chat-selectors';
import type { ChatMedia } from '@/store/media-selectors';
import type { Chat, User } from '@/types/models';
import { formatLastSeen } from '@/utils/format-time';
import { isolateNumberGroups, isRtlText, ltrIsolate, RLM } from '@/utils/rtl';

export type InfoRow = {
  key: 'phone' | 'username' | 'bio';
  /** Display value (LTR runs isolated; Arabic text starts with RLM). */
  value: string;
  label: string;
  /** Value is an LTR run (phone, @username): right-aligned but laid out LTR. */
  ltr: boolean;
};

export type MediaShortcut = { tab: 'media' | 'files' | 'links'; count: number };

export type ContactProfileModel = {
  title: string;
  plainTitle: string;
  status: string;
  online: boolean;
  avatarUri?: string;
  rows: InfoRow[];
  muted: boolean;
  /** The three Shared Media tabs with their counts, in Telegram's order (shown even when 0). */
  media: MediaShortcut[];
  /** Total shared items (photos + files + links). */
  mediaTotal: number;
};

export type ProfileLabels = { mobile: string; username: string; bio: string };

export function buildContactProfile(
  user: User,
  chat: Chat | undefined,
  media: ChatMedia | undefined,
  labels: ProfileLabels,
  now: Date = new Date(),
): ContactProfileModel {
  const plainTitle = fullName(user);
  const rows: InfoRow[] = [{ key: 'phone', value: ltrIsolate(user.phoneNumber), label: labels.mobile, ltr: true }];
  if (user.username) rows.push({ key: 'username', value: ltrIsolate(`@${user.username}`), label: labels.username, ltr: true });
  if (user.bio?.trim()) {
    const bio = user.bio.trim();
    rows.push({ key: 'bio', value: isRtlText(bio) ? RLM + isolateNumberGroups(bio) : bio, label: labels.bio, ltr: false });
  }
  const counts: MediaShortcut[] = [
    { tab: 'media', count: media?.photos.length ?? 0 },
    { tab: 'files', count: media?.files.length ?? 0 },
    { tab: 'links', count: media?.links.length ?? 0 },
  ];
  return {
    title: isolateNumberGroups(plainTitle),
    plainTitle,
    status: formatLastSeen(user, now),
    online: user.isOnline,
    avatarUri: user.avatar,
    rows,
    muted: chat?.isMuted ?? false,
    media: counts,
    mediaTotal: counts.reduce((sum, m) => sum + m.count, 0),
  };
}
