// Step 2.4 (Private Chat): message-list view model — order, date separators, sender runs, ticks,
// bubble bidi marks, files — on the real seed and on synthetic messages.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SPACER_IN, SPACER_OUT, SPACER_VIEWS, WORD_JOINER } from '@/components/meta-spacer';
import { createSeedData } from '@/data/seed';
import { buildBubbleText, buildMessageItems, formatFileSize, RUN_GAP_MS, type ListItem, type MessageItem } from '@/screens/chat/message-list-model';
import { ME_ID, type Message } from '@/types/models';
import { isRtlText, LRI, PDI, RLM } from '@/utils/rtl';

let pass = 0;
const failures: string[] = [];
const check = (n: string, ok: boolean, d = '') => (ok ? pass++ : failures.push(`${n}${d ? ' — ' + d : ''}`));
const show = (s: string) => s.replace(/‏/g, '<RLM>').replace(/⁦/g, '<LRI>').replace(/⁩/g, '<PDI>');
const msgs = (items: ListItem[]) => items.filter((i): i is MessageItem => i.kind === 'message');

const now = new Date(2026, 11, 4, 15, 0);
const data = createSeedData(now);

// ── Seed: Layla (pinned, 2 unread incoming, same day) ──
const layla = buildMessageItems(data.messagesByChat.c_layla, now);
const laylaMsgs = msgs(layla);
check('newest first (inverted list)', laylaMsgs[0].id === data.messagesByChat.c_layla.at(-1)!.id);
const laylaDates = layla.filter((i) => i.kind === 'date').map((i) => (i as { label: string }).label);
check('three days → separators اليوم / أمس / 2 ديسمبر (newest first)', laylaDates.join() === 'اليوم,أمس,2 ديسمبر' && layla.at(-1)?.kind === 'date', laylaDates.join());
check('every message once', laylaMsgs.length === data.messagesByChat.c_layla.length);
check('incoming/outgoing flags', laylaMsgs.filter((m) => m.isOutgoing).length === data.messagesByChat.c_layla.filter((m) => m.senderId === ME_ID).length && laylaMsgs.filter((m) => m.isOutgoing).length === 5);
check('incoming has no ticks', laylaMsgs.filter((m) => !m.isOutgoing).every((m) => m.ticks === null));
check('read outgoing → double ticks', laylaMsgs.filter((m) => m.isOutgoing).every((m) => m.ticks === 'double'));
check('Arabic bubble → RTL with RLM', laylaMsgs.filter((m) => m.body).every((m) => m.body?.rtl === true && m.body.text.startsWith(RLM)));
const laylaImages = laylaMsgs.filter((m) => m.image);
check('image messages: 5, with sizes; captionless ones have no body', laylaImages.length === 5 && laylaImages.every((m) => m.image!.width > 0) && laylaImages.filter((m) => !m.body).length === 2);
check('times are clock labels', laylaMsgs.every((m) => /^\d{1,2}:\d{2} [صم]$/.test(m.time)));

// Runs: my two messages 5 min apart = one run; Layla's 20/8 min ago = one run (12 min apart > 10 → two runs)
const [l8, l20, me170, me175, l180] = laylaMsgs; // newest first
check('run: my two messages grouped (tail on the later one)', me170.isRunEnd && !me175.isRunEnd && me175.isRunStart && !me170.isRunStart);
check('run broken by a gap over 10 min', l20.isRunEnd && l8.isRunStart, `gap ${RUN_GAP_MS}`);
check('single message run is start and end', l180.isRunStart && l180.isRunEnd);

// ── Seed: Omar (yesterday + today, a file) ──
const omar = buildMessageItems(data.messagesByChat.c_omar, now);
const dates = omar.filter((i) => i.kind === 'date').map((i) => (i as { label: string }).label);
check('two days → "أمس" and "اليوم" separators', dates.join() === 'اليوم,أمس', dates.join());
const file = msgs(omar).find((m) => m.file);
check('file message: name, size, no caption', file?.file?.name === 'عرض_المشروع.pdf' && file.file.size === '1.2 MB' && file.body === undefined);
check('date separator splits runs', omar.every((item, i) => item.kind !== 'date' || i === 0 || (omar[i - 1].kind === 'message' && (omar[i - 1] as MessageItem).isRunStart)));

// ── Seed: Emma (English) and Saved Messages ──
const emma = msgs(buildMessageItems(data.messagesByChat.c_emma, now));
check('English bubble → LTR, untouched', emma.every((m) => m.body?.rtl === false && !m.body.text.includes(RLM)));
check('delivered outgoing → single tick', emma[0].ticks === 'single');
const saved = msgs(buildMessageItems(data.messagesByChat.c_saved, now, true));
check('Saved Messages: no ticks', saved.every((m) => m.ticks === null));
const savedText = saved.find((m) => m.body?.text.includes('https://'));
check('URL inside Arabic kept intact', savedText?.body?.text.includes('https://example.com/design-guide') === true);

// ── Synthetic ──
const base = new Date(2026, 11, 4, 12, 0).getTime();
const mk = (i: number, from: string, text: string, minutes: number, status: Message['status'] = 'read'): Message => ({
  id: `m${i}`, chatId: 'c', senderId: from, type: 'text', text, createdAt: new Date(base + minutes * 60_000).toISOString(), status, isOutgoing: from === ME_ID,
});
check('empty list → no items', buildMessageItems([], now).length === 0);
const sending = msgs(buildMessageItems([mk(1, ME_ID, 'hi', 0, 'sending')], now));
check('sending → clock', sending[0].ticks === 'sending');
const sent = msgs(buildMessageItems([mk(1, ME_ID, 'hi', 0, 'sent')], now));
check('sent → single tick', sent[0].ticks === 'single');
const alternating = msgs(buildMessageItems([mk(1, ME_ID, 'a', 0), mk(2, 'u_x', 'b', 1), mk(3, ME_ID, 'c', 2)], now));
check('sender change breaks runs', alternating.every((m) => m.isRunStart && m.isRunEnd));
const midnight = msgs(buildMessageItems([mk(1, ME_ID, 'a', 11 * 60 + 58), mk(2, ME_ID, 'b', 12 * 60 + 1)], now));
check('midnight splits a run even within 10 min', midnight.every((m) => m.isRunStart && m.isRunEnd));
const service: Message = { id: 's', chatId: 'c', senderId: 'system', type: 'service', text: 'أنشئت المجموعة 2026-2027', createdAt: new Date(base).toISOString(), status: 'read', isOutgoing: false };
const withService = buildMessageItems([service, mk(1, ME_ID, 'a', 1)], now);
check('service message item', withService.some((i) => i.kind === 'service'));
const long = Array.from({ length: 500 }, (_, i) => mk(i, i % 3 ? ME_ID : 'u_x', `رسالة ${i}`, i));
const longItems = buildMessageItems(long, now);
check('long conversation: 500 messages, one per item, unique keys', msgs(longItems).length === 500 && new Set(longItems.map((i) => i.key)).size === longItems.length);

// ── Bubble bidi (V2 rule, as in chat-list previews) ──
let b = buildBubbleText('مرحبًا، كيف حالك؟');
check('Arabic → RLM', b.rtl && b.text === `${RLM}مرحبًا، كيف حالك؟`);
b = buildBubbleText('See you tomorrow!');
check('English → no marks', !b.rtl && b.text === 'See you tomorrow!');
b = buildBubbleText('Lucas قال إن الملف جاهز');
check('Latin start + Arabic → RTL paragraph', b.rtl && b.text.startsWith(RLM));
b = buildBubbleText('رقمي +1 202 555 0123 اتصل بي');
check('phone number isolated', b.text === `${RLM}رقمي ${LRI}+1 202 555 0123${PDI} اتصل بي`, show(b.text));
b = buildBubbleText('السطر الأول\nSecond line\nالسطر الثالث');
check('RLM on every paragraph', b.text.split('\n').every((l) => l.startsWith(RLM)), show(b.text));
check('marks only (content unchanged)', buildBubbleText('نص 2026-2027 abc').text.replace(/[‏⁦⁩]/g, '') === 'نص 2026-2027 abc');
check('file sizes', formatFileSize(500) === '500 B' && formatFileSize(2048) === '2.0 KB' && formatFileSize(2_457_600) === '2.3 MB' && formatFileSize(undefined) === '');

// Paragraph direction of mixed text (device QA 2026-12-05, checklist 9.3).
const enAr = buildBubbleText('Meeting at 5, شكرًا');
check('English sentence ending in an Arabic word stays LTR (no RLM)', enAr.rtl === false && enAr.text === 'Meeting at 5, شكرًا');
check('Arabic sentence starting with a Latin word stays RTL', buildBubbleText('Telegram هو تطبيق مراسلة سريع').rtl === true);
const arEn = buildBubbleText('اجتماع الساعة 10:30 في Zoom غدًا!');
check('Arabic sentence with Latin and time: RTL with RLM', arEn.rtl === true && arEn.text.startsWith(RLM));
check('isRtlText: Arabic-only / Latin-only', isRtlText('مرحبا') && !isRtlText('Hello') && !isRtlText('12:30'));

// Time spacer must not end in a line-end space, or Android lets it hang past a full last line and the
// time is drawn over the text (device QA 2026-12-05, text size 26).
const lineEndSpace = (c: string) => c === ' ' || c === ' ' || (c >= ' ' && c <= ' ' && c !== ' ') || c === ' ' || c === '　';
for (const [name, sp, ems] of [['in', SPACER_IN, 4], ['out', SPACER_OUT, 6], ['views', SPACER_VIEWS, 10]] as const) {
  check(`time spacer (${name}): ends with a word joiner, not a line-end space`, sp.endsWith(WORD_JOINER) && !lineEndSpace(sp.at(-1) ?? ' '));
  check(`time spacer (${name}): ${ems} em spaces reserve the width`, sp.slice(0, -1) === ' '.repeat(ems));
}

// Scroll-to-newest button: placed above the measured composer area, not a fixed distance from the
// bottom (bottom: 76 put it behind the composer on a phone with a navigation-bar inset; device QA 2026-12-05).
const convSrc = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src/screens/chat/conversation-screen.tsx'), 'utf8');
const scrollDownStyle = /scrollDown: \{([^}]*)\}/.exec(convSrc)?.[1] ?? '';
check('scroll-down button: no fixed bottom offset in its style', !/bottom:/.test(scrollDownStyle), scrollDownStyle.trim());
check('scroll-down button: offset = measured composer height + gap', convSrc.includes('bottom: bottomHeight + SCROLL_DOWN_GAP') && /onLayout=\{\(e\) => setBottomHeight\(e\.nativeEvent\.layout\.height\)\}/.test(convSrc));

console.log(`CHAT: ${pass} passed, ${failures.length} failed`);
for (const f of failures) console.log('  FAIL', f);
process.exit(failures.length ? 1 : 0);
