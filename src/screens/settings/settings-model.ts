/** Pure data for Settings (screen 19) and the Chat Appearance preview (20). Node-tested. */
import type { MessageItem } from '@/screens/chat/message-list-model';
import { buildBubbleText } from '@/screens/chat/message-list-model';
import { ltrIsolate } from '@/utils/rtl';

/** "+1 555 010 2026 • @sara_demo", both LTR runs isolated for the centered RTL line. */
export function profileLine(phone: string, username: string | undefined): string {
  return [ltrIsolate(phone), username ? ltrIsolate(`@${username}`) : undefined].filter(Boolean).join(' • ');
}

export type SettingsRowKey = 'account' | 'chat' | 'privacy' | 'notifications' | 'data' | 'folders' | 'devices' | 'power' | 'language' | 'ask' | 'faq';

/** Labeled sections (screen 19). Only Chat Settings has a destination (screen 20); others show a toast. */
export const SETTINGS_SECTIONS: readonly { key: 'account' | 'settings' | 'help'; rows: readonly SettingsRowKey[] }[] = [
  { key: 'account', rows: ['account'] },
  { key: 'settings', rows: ['chat', 'privacy', 'notifications', 'data', 'folders', 'devices', 'power', 'language'] },
  { key: 'help', rows: ['ask', 'faq'] },
];

const preview = (id: string, text: string, isOutgoing: boolean, time: string): MessageItem => ({
  kind: 'message',
  key: id,
  id,
  isOutgoing,
  body: buildBubbleText(text),
  time,
  ticks: isOutgoing ? 'double' : null,
  isRunStart: true,
  isRunEnd: true,
  status: 'read',
  showSenderName: false,
  showAvatar: false,
});

/** The two preview bubbles of Chat Appearance (fictional times). */
export const APPEARANCE_PREVIEW: readonly MessageItem[] = [
  preview('preview-in', 'صباح الخير! 👋\nما الوقت الآن؟', false, '7:07 م'),
  preview('preview-out', 'الوقت صباح هنا في دبي 😎', true, '7:22 م'),
];
