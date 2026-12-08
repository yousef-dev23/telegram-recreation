// Seed integrity + pure utilities. Run: node --import ./register.mjs integrity.ts
import { createSeedData } from '@/data/seed';
import { fullName, isUnread, searchChatData, selectChatList } from '@/store/chat-selectors';
import { ME_ID, SYSTEM_SENDER_ID } from '@/types/models';
import { formatChatListTime, formatClock, formatDateSeparator, formatLastSeen } from '@/utils/format-time';
import { isolateNumericRanges, LRI, ltrIsolate, PDI } from '@/utils/rtl';
import { normalizeForSearch } from '@/utils/search';

let pass = 0;
const failures: string[] = [];
function check(name: string, ok: boolean, detail = '') {
  if (ok) pass++;
  else failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
}

// Fixed "now": Friday 2026-12-04 15:00 local time.
const now = new Date(2026, 11, 4, 15, 0, 0);
const data = createSeedData(now);
const users = Object.values(data.users);
const chats = Object.values(data.chats);
const allMessages = Object.values(data.messagesByChat).flat();

// ── Quantities required by the brief ──
const contacts = users.filter((u) => u.isContact);
check('≥12 contacts', contacts.length >= 12, `${contacts.length}`);
check('≥10 chats', chats.length >= 10, `${chats.length}`);
check('≥2 groups', chats.filter((c) => c.type === 'group').length >= 2);
check('≥2 channels', chats.filter((c) => c.type === 'channel').length >= 2);
check('Saved Messages self-chat', chats.some((c) => c.type === 'private' && c.peerId === ME_ID));
check('≥30 messages', allMessages.length >= 30, `${allMessages.length}`);
const arabic = /[؀-ۿ]/;
const latin = /[A-Za-z]{3,}/;
check('Arabic and English names', users.some((u) => arabic.test(u.firstName)) && users.some((u) => latin.test(u.firstName)));
check('Arabic and English messages', allMessages.some((m) => arabic.test(m.text ?? '')) && allMessages.some((m) => latin.test(m.text ?? '') && !arabic.test(m.text ?? '')));
check('online and offline users', users.some((u) => u.isOnline) && users.some((u) => !u.isOnline));
check('pinned / muted / unread / archived present', ['isPinned', 'isMuted', 'isArchived'].every((k) => chats.some((c) => c[k as 'isPinned'])) && chats.some((c) => c.unreadCount > 0));
const statuses = new Set(allMessages.map((m) => m.status));
check('≥3 distinct message statuses', statuses.size >= 3, [...statuses].join(','));
check('a file message exists', allMessages.some((m) => m.type === 'file'));
check('a draft exists', chats.some((c) => c.draftMessage));
check('a verified channel exists', chats.some((c) => c.type === 'channel' && c.isVerified));

// ── Referential integrity ──
const ids = new Set<string>();
for (const [key, chat] of Object.entries(data.chats)) {
  check(`chat key = id (${key})`, key === chat.id);
  check(`chat has message list (${key})`, Array.isArray(data.messagesByChat[key]));
}
for (const key of Object.keys(data.messagesByChat)) check(`message list belongs to a chat (${key})`, key in data.chats);

const validSender = (id: string) => id === ME_ID || id in data.users;
for (const [chatId, list] of Object.entries(data.messagesByChat)) {
  const chat = data.chats[chatId];
  for (let i = 0; i < list.length; i++) {
    const m = list[i];
    check(`unique message id ${m.id}`, !ids.has(m.id));
    ids.add(m.id);
    check(`message ${m.id} chatId`, m.chatId === chatId);
    const t = new Date(m.createdAt);
    check(`message ${m.id} ISO timestamp`, !Number.isNaN(t.getTime()) && t.toISOString() === m.createdAt);
    if (i > 0) check(`message ${m.id} ascending`, list[i - 1].createdAt <= m.createdAt);
    check(`message ${m.id} not in the future`, t.getTime() <= now.getTime());
    if (m.type === 'service') check(`service ${m.id} sender is system`, m.senderId === SYSTEM_SENDER_ID);
    else check(`message ${m.id} sender exists`, validSender(m.senderId), m.senderId);
    check(`message ${m.id} isOutgoing matches sender`, m.isOutgoing === (m.senderId === ME_ID));
    if (m.type === 'text') check(`text ${m.id} non-empty`, m.text.trim().length > 0);
    if (m.type === 'file' || m.type === 'image' || m.type === 'video') check(`media ${m.id} has uri`, m.media.uri.length > 0);
    if (m.type !== 'service' && chat.type === 'private') check(`private ${m.id} sender is a participant`, m.senderId === ME_ID || m.senderId === chat.peerId);
    if (m.type !== 'service' && chat.type === 'group') check(`group ${m.id} sender is a member`, data.groups[chatId]?.memberIds.includes(m.senderId) ?? false);
    if (chat.type === 'channel') check(`channel ${m.id} sender is an admin`, data.channels[chatId]?.adminIds.includes(m.senderId) ?? false);
  }
}

for (const chat of chats) {
  const list = data.messagesByChat[chat.id];
  const last = list[list.length - 1];
  check(`updatedAt = last message (${chat.id})`, last ? chat.updatedAt === last.createdAt : true);
  check(`unreadCount = unread messages (${chat.id})`, chat.unreadCount === list.filter(isUnread).length, `${chat.unreadCount}`);
  if (chat.type === 'private' && chat.peerId !== ME_ID) {
    const peer = data.users[chat.peerId];
    check(`private peer exists (${chat.id})`, peer !== undefined);
    if (peer) check(`private title = peer name (${chat.id})`, chat.title === fullName(peer));
  }
  check(`group metadata iff group (${chat.id})`, (chat.type === 'group') === (chat.id in data.groups));
  check(`channel metadata iff channel (${chat.id})`, (chat.type === 'channel') === (chat.id in data.channels));
}
for (const g of Object.values(data.groups)) {
  check(`group ${g.chatId} members exist`, g.memberIds.every(validSender));
  check(`group ${g.chatId} admins are members`, g.adminIds.every((a) => g.memberIds.includes(a)));
  check(`group ${g.chatId} owner is admin`, g.adminIds.includes(g.ownerId));
  check(`group ${g.chatId} no duplicate members`, new Set(g.memberIds).size === g.memberIds.length);
}
for (const c of Object.values(data.channels)) {
  check(`channel ${c.chatId} admins exist`, c.adminIds.every(validSender));
  check(`channel ${c.chatId} owner is admin`, c.adminIds.includes(c.ownerId));
  check(`channel ${c.chatId} subscribers > 0`, c.subscriberCount > 0);
}
for (const u of users) {
  check(`user ${u.id} fictional phone`, /^\+1 202 555 01\d\d$/.test(u.phoneNumber), u.phoneNumber);
  if (u.lastSeenAt !== null) check(`user ${u.id} lastSeenAt ISO`, new Date(u.lastSeenAt).toISOString() === u.lastSeenAt);
}
check('phone numbers unique', new Set(users.map((u) => u.phoneNumber)).size === users.length);
check('seed is deterministic for a fixed now', JSON.stringify(createSeedData(now)) === JSON.stringify(data));

// ── Chat list ordering ──
const list = selectChatList(data.chats);
const firstUnpinned = list.findIndex((c) => !c.isPinned);
check('pinned chats first', list.slice(firstUnpinned).every((c) => !c.isPinned));
check('archived chats excluded from main list', list.every((c) => !c.isArchived));
check('archived folder', selectChatList(data.chats, true).every((c) => c.isArchived) && selectChatList(data.chats, true).length === 2);

// ── Date / time ──
const at = (d: number, h: number, m: number) => new Date(2026, 11, 4 - d, h, m).toISOString();
check('clock pm', formatClock(at(0, 17, 21)) === '5:21 م', formatClock(at(0, 17, 21)));
check('clock am', formatClock(at(0, 9, 5)) === '9:05 ص');
check('clock midnight', formatClock(at(0, 0, 7)) === '12:07 ص');
check('clock noon', formatClock(at(0, 12, 0)) === '12:00 م');
check('clock en', formatClock(at(0, 17, 21), 'en') === '5:21 PM');
check('list today → clock', formatChatListTime(at(0, 8, 30), now) === '8:30 ص');
check('list yesterday', formatChatListTime(at(1, 23, 59), now) === 'أمس');
check('list yesterday en', formatChatListTime(at(1, 0, 1), now, 'en') === 'Yesterday');
check('list weekday', formatChatListTime(at(3, 10, 0), now) === 'الثلاثاء', formatChatListTime(at(3, 10, 0), now)); // Dec 1 2026 = Tuesday
check('list weekday en', formatChatListTime(at(3, 10, 0), now, 'en') === 'Tue');
check('list same year', formatChatListTime(at(20, 10, 0), now) === '14 نوفمبر', formatChatListTime(at(20, 10, 0), now));
check('list same year en', formatChatListTime(at(20, 10, 0), now, 'en') === 'Nov 14');
check('list other year', formatChatListTime(new Date(2025, 10, 14, 9).toISOString(), now) === '14.11.25');
check('list future → clock', formatChatListTime(new Date(2026, 11, 5, 9).toISOString(), now) === '9:00 ص');
check('separator today', formatDateSeparator(at(0, 1, 0), now) === 'اليوم');
check('separator yesterday', formatDateSeparator(at(1, 1, 0), now) === 'أمس');
check('separator date', formatDateSeparator(at(20, 1, 0), now) === '14 نوفمبر');
check('separator other year', formatDateSeparator(new Date(2025, 10, 14).toISOString(), now) === '14 نوفمبر 2025');
check('separator en', formatDateSeparator(new Date(2025, 10, 14).toISOString(), now, 'en') === 'November 14, 2025');
check('last seen online', formatLastSeen({ isOnline: true, lastSeenAt: null }, now) === 'متصل');
check('last seen recently', formatLastSeen({ isOnline: false, lastSeenAt: null }, now) === 'آخر ظهور كان قريبًا');
check('last seen today', formatLastSeen({ isOnline: false, lastSeenAt: at(0, 20, 15) }, now) === 'آخر ظهور الساعة 8:15 م');
check('last seen yesterday', formatLastSeen({ isOnline: false, lastSeenAt: at(1, 10, 52) }, now) === 'آخر ظهور أمس الساعة 10:52 ص');
check('last seen date', formatLastSeen({ isOnline: false, lastSeenAt: at(20, 10, 0) }, now) === 'آخر ظهور 14 نوفمبر');
check('last seen en', formatLastSeen({ isOnline: false, lastSeenAt: at(1, 10, 52) }, now, 'en') === 'last seen yesterday at 10:52 AM');
check('labels use Western digits only', !/[٠-٩]/.test(formatChatListTime(at(0, 17, 21), now) + formatLastSeen({ isOnline: false, lastSeenAt: at(1, 10, 52) }, now)));

// ── RTL helpers ──
check('LRI/PDI code points', LRI === '⁦' && PDI === '⁩');
check('ltrIsolate wraps', ltrIsolate('2026-2027') === '⁦2026-2027⁩');
const range = isolateNumericRanges('بحث التخرج 2026-2027');
check('isolateNumericRanges wraps the year range', range === 'بحث التخرج ⁦2026-2027⁩', JSON.stringify(range));
check('isolateNumericRanges idempotent', isolateNumericRanges(range) === range);
check('isolateNumericRanges en dash + spaces', isolateNumericRanges('من 9 – 18') === 'من ⁦9 – 18⁩');
check('isolateNumericRanges leaves plain numbers', isolateNumericRanges('الساعة 11') === 'الساعة 11');

// ── Search ──
check('normalize alef/hamza', normalizeForSearch('أحمد إبراهيم آمنة') === 'احمد ابراهيم امنه');
check('normalize tashkeel + tatweel', normalizeForSearch('مُحَمَّـــد') === 'محمد');
check('normalize Arabic-Indic digits', normalizeForSearch('٢٠٢٦') === '2026');
check('normalize case', normalizeForSearch('  EmMa   Clarke ') === 'emma clarke');
const s = (q: string) => searchChatData(data, q);
check('search English case-insensitive (chat + contact)', s('EMMA').chats.some((c) => c.id === 'c_emma') && s('emma').contacts.some((u) => u.id === 'u_emma'));
check('search Arabic title', s('فريق').chats.some((c) => c.id === 'g_design'));
check('search Arabic variant (ليلي → ليلى)', s('ليلي').contacts.some((u) => u.id === 'u_layla'));
check('search username with @', s('@layla_h').contacts.some((u) => u.id === 'u_layla'));
check('search phone digits', s('0105').contacts.some((u) => u.id === 'u_yara') && s('2025550105').contacts.some((u) => u.id === 'u_yara'));
check('search message content (English)', s('flatlist').messages.some((m) => m.chatId === 'ch_tech'));
check('search message content (Arabic)', s('الاجتماع').messages.some((m) => m.chatId === 'c_layla'));
check('search file name', s('slides').messages.some((m) => m.type === 'file'));
check('search year in title', s('2026-2027').chats.some((c) => c.id === 'g_grad'));
check('search excludes service messages', s('أنشأت').messages.length === 0);
check('search empty query', s('   ').chats.length === 0 && s('').messages.length === 0);
check('search messages newest first', s('ال').messages.every((m, i, a) => i === 0 || a[i - 1].createdAt >= m.createdAt));
check('search non-contacts excluded from contacts', !s('هدى').contacts.some((u) => u.id === 'u_huda'));

// ── Report ──
const byType = { private: 0, group: 0, channel: 0 } as Record<string, number>;
for (const c of chats) byType[c.type]++;
console.log(JSON.stringify({
  users: users.length, contacts: contacts.length, nonContacts: users.length - contacts.length,
  online: users.filter((u) => u.isOnline).length,
  chats: chats.length, ...byType,
  pinned: chats.filter((c) => c.isPinned).map((c) => c.id), muted: chats.filter((c) => c.isMuted).map((c) => c.id),
  archived: chats.filter((c) => c.isArchived).map((c) => c.id),
  unread: Object.fromEntries(chats.filter((c) => c.unreadCount).map((c) => [c.id, c.unreadCount])),
  messages: allMessages.length, statuses: Object.fromEntries([...statuses].map((st) => [st, allMessages.filter((m) => m.status === st).length])),
  types: Object.fromEntries([...new Set(allMessages.map((m) => m.type))].map((t) => [t, allMessages.filter((m) => m.type === t).length])),
}));
console.log(`INTEGRITY: ${pass} passed, ${failures.length} failed`);
for (const f of failures) console.log('  FAIL', f);
process.exit(failures.length ? 1 : 0);
