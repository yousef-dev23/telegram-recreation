/**
 * Pure view model for a conversation: date separators, sender runs (the tail
 * goes on the last bubble of a run), bidi marks for bubble text, times and ticks. Built once per
 * message-list change; no React, so tests/chat.test.ts checks it in Node.
 *
 * Items come out NEWEST FIRST, for an inverted FlatList (index 0 at the bottom of the screen).
 */
import { ME_ID, type Message, type MessageStatus, type Reaction } from '@/types/models';
import { calendarDaysBetween, formatClock, formatDateSeparator } from '@/utils/format-time';
import { isolateNumberGroups, isRtlText, RLM } from '@/utils/rtl';

/** Consecutive messages from one sender within this gap form a run (one tail, tight spacing). */
export const RUN_GAP_MS = 10 * 60 * 1000;

export type BubbleText = {
  /** Text with marks (RLM per paragraph, isolated number groups) when RTL; untouched when LTR. */
  text: string;
  /** Paragraph direction: Arabic text right-aligned with the time on the left, else the reverse. */
  rtl: boolean;
};

/**
 * Same rule as chat-list previews (V2, approved in Step 2.1): text that contains Arabic is an RTL
 * paragraph. RLM starts every paragraph (Android picks a paragraph's direction from its first strong
 * character, and each line break starts a new paragraph); number groups keep their LTR order.
 * Latin-only text is shown exactly as written.
 */
export function buildBubbleText(raw: string): BubbleText {
  if (!isRtlText(raw)) return { text: raw, rtl: false };
  const text = isolateNumberGroups(raw)
    .split('\n')
    .map((line) => (line.startsWith(RLM) ? line : RLM + line))
    .join('\n');
  return { text, rtl: true };
}

export type FileInfo = { name: string; size: string };
/** Who wrote an incoming group message: name (colored), avatar. */
export type SenderInfo = { id: string; name: string; color: string; avatarUri?: string };
/** A photo: `asset:` key or URI plus pixel size (bubble aspect ratio). */
export type ImageInfo = { uri: string; width: number; height: number };

export type MessageItem = {
  kind: 'message';
  key: string;
  id: string;
  isOutgoing: boolean;
  /** Absent for a file message without caption. */
  body?: BubbleText;
  file?: FileInfo;
  image?: ImageInfo;
  /** Groups: the sender of an incoming message (avatar column + colored name). */
  sender?: SenderInfo;
  /** Name on the first bubble of a run (groups). */
  showSenderName: boolean;
  /** Avatar beside the last bubble of a run (groups); other bubbles keep the column empty. */
  showAvatar: boolean;
  /** Channels: formatted view count ("1.7K"). */
  views?: string;
  /** Channels: reaction buttons (the post's reactions, then the quick set with count 0). */
  reactions?: Reaction[];
  time: string;
  /** Outgoing only (and never in Saved Messages): sending → clock, sent/delivered → ✓, read → ✓✓. */
  ticks: 'sending' | 'single' | 'double' | null;
  /** Bubble with the tail: the last (lowest) bubble of a sender run. */
  isRunEnd: boolean;
  /** First (highest) bubble of a run: more space above it. */
  isRunStart: boolean;
  /** For accessibility. */
  status: MessageStatus;
};

export type ListItem =
  | MessageItem
  | { kind: 'date'; key: string; label: string }
  | { kind: 'service'; key: string; text: string };

/** Photo bubble bounds (Telegram keeps the photo's aspect ratio inside these). */
const PHOTO_MAX_W = 260;
const PHOTO_MAX_H = 340;
const PHOTO_MIN_H = 140;

/** On-screen photo size in a bubble: aspect ratio kept, clamped to the bounds above. */
export function photoSize(width: number, height: number): { width: number; height: number } {
  const ratio = height / Math.max(1, width);
  const h = Math.min(PHOTO_MAX_H, Math.max(PHOTO_MIN_H, PHOTO_MAX_W * ratio));
  return { width: Math.round(Math.min(PHOTO_MAX_W, h / ratio)), height: Math.round(h) };
}

export function formatFileSize(bytes: number | undefined): string {
  if (bytes === undefined) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ticksFor(message: Message, isSaved: boolean): MessageItem['ticks'] {
  if (!message.isOutgoing || isSaved) return null;
  if (message.status === 'sending') return 'sending';
  return message.status === 'read' ? 'double' : 'single';
}

function sameRun(a: Message, b: Message): boolean {
  return (
    a.type !== 'service' &&
    b.type !== 'service' &&
    a.senderId === b.senderId &&
    Math.abs(Date.parse(b.createdAt) - Date.parse(a.createdAt)) <= RUN_GAP_MS
  );
}

/** Reaction buttons every channel post offers (screen 16), after the ones it already has. */
export const QUICK_REACTIONS = ['👍', '❤️', '🔥', '🎉'] as const;

export function reactionButtons(reactions: readonly Reaction[] | undefined): Reaction[] {
  const list = [...(reactions ?? [])].filter((r) => r.count > 0);
  for (const emoji of QUICK_REACTIONS) if (!list.some((r) => r.emoji === emoji)) list.push({ emoji, count: 0, mine: false });
  return list;
}

/** Telegram-style compact counts: 950, 1.7K, 38.4K, 1.2M. */
export function formatViews(n: number): string {
  if (n < 1000) return String(n);
  const compact = (v: number, unit: string) => `${v >= 100 ? Math.round(v) : Number(v.toFixed(1))}${unit}`;
  return n < 1_000_000 ? compact(n / 1000, 'K') : compact(n / 1_000_000, 'M');
}

export type MessageListOptions = {
  /** Saved Messages: no ticks. */
  isSaved?: boolean;
  /** Groups: sender info for incoming messages (undefined → no names/avatars). */
  senderOf?: (senderId: string) => SenderInfo | undefined;
  /** Channels: every post is drawn as an incoming post with a view count and no ticks. */
  channel?: boolean;
};

/**
 * @param messages oldest first (store order)
 * @param options `true` = Saved Messages (kept for the Step 2.4 call sites)
 */
export function buildMessageItems(messages: readonly Message[], now: Date, options: boolean | MessageListOptions = {}): ListItem[] {
  const { isSaved = false, senderOf, channel = false } = typeof options === 'boolean' ? { isSaved: options } : options;
  const out: ListItem[] = [];
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    const prev = messages[i - 1];
    const next = messages[i + 1];
    const day = new Date(m.createdAt);
    const newDay = !prev || calendarDaysBetween(new Date(prev.createdAt), day) !== 0;
    if (newDay) out.push({ kind: 'date', key: `date-${m.id}`, label: formatDateSeparator(m.createdAt, now) });

    if (m.type === 'service') {
      out.push({ kind: 'service', key: m.id, text: m.text });
      continue;
    }
    const nextSameDay = next !== undefined && calendarDaysBetween(day, new Date(next.createdAt)) === 0;
    const caption = m.text?.trim() ? m.text : undefined;
    const isOutgoing = !channel && m.senderId === ME_ID;
    const sender = !isOutgoing && senderOf ? senderOf(m.senderId) : undefined;
    const isRunStart = newDay || !prev || !sameRun(prev, m);
    const isRunEnd = !nextSameDay || !sameRun(m, next);
    out.push({
      kind: 'message',
      key: m.id,
      id: m.id,
      isOutgoing,
      body: caption !== undefined ? buildBubbleText(caption) : undefined,
      file: m.type === 'file' ? { name: m.media.fileName ?? m.type, size: formatFileSize(m.media.fileSize) } : undefined,
      image: m.type === 'image' || m.type === 'video' ? { uri: m.media.uri, width: m.media.width ?? 1080, height: m.media.height ?? 720 } : undefined,
      sender,
      showSenderName: sender !== undefined && isRunStart,
      showAvatar: sender !== undefined && isRunEnd,
      views: channel && m.views !== undefined ? formatViews(m.views) : undefined,
      reactions: channel ? reactionButtons(m.reactions) : undefined,
      time: formatClock(m.createdAt),
      ticks: channel ? null : ticksFor(m, isSaved),
      isRunStart,
      isRunEnd,
      status: m.status,
    });
  }
  return out.reverse();
}
