/**
 * Pure view model for the Media Viewer (screen 11): one page per photo, oldest → newest, with the
 * sender, date and caption shown over it. No React: tests/media.test.ts checks it in Node.
 */
import { fullName } from '@/store/chat-selectors';
import type { PhotoEntry } from '@/store/media-selectors';
import { ME_ID, type ChatData, type ID } from '@/types/models';
import { formatClock, formatDateSeparator } from '@/utils/format-time';
import { isolateNumberGroups, isRtlText, RLM } from '@/utils/rtl';

export type ViewerPage = {
  key: ID;
  uri: string;
  width: number;
  height: number;
  sender: string;
  /** "اليوم الساعة 3:00 م", "2 ديسمبر الساعة 3:00 م". */
  date: string;
  caption?: string;
};

export function buildViewerPages(photos: readonly PhotoEntry[], users: ChatData['users'], youLabel: string, now: Date = new Date()): ViewerPage[] {
  return photos.map((p) => {
    const user = users[p.senderId];
    const sender = p.senderId === ME_ID ? youLabel : user ? isolateNumberGroups(fullName(user)) : '';
    const caption = p.caption?.trim();
    return {
      key: p.messageId,
      uri: p.uri,
      width: p.width,
      height: p.height,
      sender,
      date: `${formatDateSeparator(p.createdAt, now)} ${formatClock(p.createdAt)}`,
      ...(caption ? { caption: isRtlText(caption) ? RLM + isolateNumberGroups(caption) : caption } : {}),
    };
  });
}

/** Index of the photo to open; the newest one when the id is missing or stale. */
export function initialViewerIndex(pages: readonly ViewerPage[], messageId: ID | undefined): number {
  const i = messageId ? pages.findIndex((p) => p.key === messageId) : -1;
  return i >= 0 ? i : Math.max(0, pages.length - 1);
}

/** Clamped page move (buttons and swipes never run past either end). */
export function stepViewerIndex(index: number, delta: number, count: number): number {
  return Math.min(Math.max(index + delta, 0), Math.max(0, count - 1));
}
