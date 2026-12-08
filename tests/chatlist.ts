// Step 2.1 checks: chat-list row models from the real seed + bidi rules for previews.
import { createSeedData } from '@/data/seed';
import { buildChatRowModel, buildPreview } from '@/screens/chat-list/chat-row-model';
import { selectChatList, unreadChatsCount } from '@/store/chat-selectors';
import { isolateNumberGroups, isolateNumericRanges, LRI, PDI, RLM } from '@/utils/rtl';

let pass = 0;
const failures: string[] = [];
const check = (n: string, ok: boolean, d = '') => (ok ? pass++ : failures.push(`${n}${d ? ' — ' + d : ''}`));
const show = (s: string) => s.replace(/‏/g, '<RLM>').replace(/⁦/g, '<LRI>').replace(/⁩/g, '<PDI>');

const now = new Date(2026, 11, 4, 15, 0);
const data = createSeedData(now);
const list = selectChatList(data.chats);
const rows = list.map((c) => buildChatRowModel(c, data, now));
const by = Object.fromEntries(rows.map((r) => [r.id, r]));

// Rows and order
check('11 visible rows', rows.length === 11, `${rows.length}`);
check('13 chats total, 2 archived', Object.keys(data.chats).length === 13 && Object.values(data.chats).filter((c) => c.isArchived).length === 2);
check('archived excluded', !rows.some((r) => r.id === 'c_karim' || r.id === 'c_mia'));
check('pinned first: Layla + Saved Messages', rows[0].isPinned && rows[1].isPinned && !rows[2].isPinned && new Set([rows[0].id, rows[1].id]).size === 2 && [rows[0].id, rows[1].id].sort().join() === 'c_layla,c_saved');
check('unpinned by recent activity', list.slice(2).every((c, i, a) => i === 0 || a[i - 1].updatedAt >= c.updatedAt));
check('row data from store (unread/muted/pinned)', rows.every((r) => r.unreadCount === data.chats[r.id].unreadCount && r.isMuted === data.chats[r.id].isMuted && r.isPinned === data.chats[r.id].isPinned));
check('Chats tab badge = 3 (unread, not muted, not archived)', unreadChatsCount(data.chats) === 3);

// Specific rows
check('Saved Messages: saved avatar, no ticks', by.c_saved.isSavedMessages && by.c_saved.outgoingStatus === null);
check('draft prefix in red tone', by.c_yara.prefix?.tone === 'draft' && by.c_yara.prefix.text === 'مسودة: ' && by.c_yara.body === 'سأرسل الملف مساءً' && by.c_yara.outgoingStatus === null);
check('group sender (Latin) + Arabic body → RLM', by.g_design.prefix?.text === 'Emma: ' && by.g_design.paragraphMark === RLM, show(by.g_design.paragraphMark + (by.g_design.prefix?.text ?? '') + by.g_design.body));
check('group sender (Arabic)', by.g_grad.prefix?.text === 'طارق: ' && by.g_grad.paragraphMark === RLM);
check('year range in title isolated', by.g_grad.title === `بحث التخرج ${LRI}2026-2027${PDI}`, show(by.g_grad.title));
check('channel: no sender prefix', by.ch_tech.prefix === null && by.ch_weather.prefix === null);
check('verified channel', by.ch_weather.isVerified && !by.ch_tech.isVerified);
check('muted unread: grey badge, time not highlighted', by.ch_tech.isMuted && by.ch_tech.unreadCount === 5 && !by.ch_tech.timeHighlighted);
check('unread unmuted: time highlighted', by.c_layla.timeHighlighted && by.g_design.timeHighlighted && by.ch_weather.timeHighlighted && !by.c_omar.timeHighlighted);
check('English private preview: plain LTR', by.c_emma.paragraphMark === '' && by.c_emma.body === 'Can you share the agenda?' && by.c_emma.prefix === null);
check('outgoing ticks: read / sent / delivered', by.c_omar.outgoingStatus === 'read' && by.c_daniel.outgoingStatus === 'sent' && by.c_emma.outgoingStatus === 'delivered');
check('incoming last message: no ticks', by.c_layla.outgoingStatus === null && by.g_design.outgoingStatus === null);
check('private avatar keyed by peer id', by.c_layla.avatarKey === 'u_layla' && by.g_design.avatarKey === 'g_design');
check('times', by.c_layla.time === '2:52 م' && by.g_grad.time === 'أمس' && by.c_yara.time === 'الأربعاء', `${by.c_layla.time} ${by.g_grad.time} ${by.c_yara.time}`);
check('no ID-like or empty titles', rows.every((r) => r.plainTitle.length > 0 && r.plainTitle === data.chats[r.id].title));

// Required mixed-text cases (brief §4)
const p = (prefix: string | null, body: string) => buildPreview(prefix, body);
let r = p(null, 'مرحبًا، كيف حالك؟');
check('1 Arabic preview → RTL paragraph', r.paragraphMark === RLM && r.body === 'مرحبًا، كيف حالك؟');
r = p(null, 'See you tomorrow!');
check('2 English preview → no marks', r.paragraphMark === '' && r.body === 'See you tomorrow!');
r = p('Lucas', 'I will send you the files today');
check('3a Latin name + English → LTR, untouched', r.paragraphMark === '' && r.prefixText === 'Lucas: ' && r.body === 'I will send you the files today');
r = p('Lucas', 'سأرسل لك الملفات اليوم');
check('3b Latin name + Arabic → RLM first', r.paragraphMark === RLM && r.prefixText === 'Lucas: ');
r = p(null, 'بحث التخرج 2026-2027');
check('4 year range in Arabic → RLM + isolated', r.paragraphMark === RLM && r.body === `بحث التخرج ${LRI}2026-2027${PDI}`, show(r.body));
r = p(null, 'رقمي الجديد +1 202 555 0123 اتصل بي');
check('5 phone number → isolated as one LTR run', r.paragraphMark === RLM && r.body === `رقمي الجديد ${LRI}+1 202 555 0123${PDI} اتصل بي`, show(r.body));
r = p(null, 'سأرسل الـ slides بعد الـ meeting');
check('6a Arabic + English words → RLM, words untouched', r.paragraphMark === RLM && r.body === 'سأرسل الـ slides بعد الـ meeting');
r = p('طارق', 'OK, thanks!');
check('6b Arabic name + English body → body isolated', r.paragraphMark === '' && r.body === `${LRI}OK, thanks!${PDI}`, show(r.body));
r = p(null, 'line one\n  line two');
check('newlines collapsed', r.body === 'line one line two');
check('content never reversed or altered except marks', p(null, 'نص 123 abc').body.replace(/[⁦⁩]/g, '') === 'نص 123 abc');

// Number-group helper
check('time not wrapped', isolateNumberGroups('الساعة 5:22 م') === 'الساعة 5:22 م');
check('single numbers not wrapped', isolateNumberGroups('15 مايو 2027') === '15 مايو 2027');
check('idempotent', isolateNumberGroups(isolateNumberGroups('رقم +1 202 555 0123')) === isolateNumberGroups('رقم +1 202 555 0123'));
check('superset of isolateNumericRanges for ranges', isolateNumberGroups('من 9 – 18') === isolateNumericRanges('من 9 – 18'));
check('lone +code', isolateNumberGroups('مفتاح +970') === `مفتاح ${LRI}+970${PDI}`);

for (const row of rows) console.log(`${row.isPinned ? '📌' : '  '} ${row.id.padEnd(10)} ${show(row.title).padEnd(28)} | ${show(row.paragraphMark + (row.prefix?.text ?? '') + row.body)} | ${row.time}${row.unreadCount ? ` [${row.unreadCount}${row.isMuted ? ' muted' : ''}]` : ''}${row.outgoingStatus ? ` ✓${row.outgoingStatus}` : ''}`);
// English body with an Arabic word after an Arabic sender prefix: LTR-isolated, no RLM (device QA 9.3).
const mixed = p('أنت', 'Meeting at 5, شكرًا');
check('preview: English-led mixed body is LTR-isolated, not forced RTL', mixed.paragraphMark === '' && mixed.body.startsWith('⁦') && mixed.body.endsWith('⁩'));

console.log(`CHAT LIST: ${pass} passed, ${failures.length} failed`);
for (const f of failures) console.log('  FAIL', f);
process.exit(failures.length ? 1 : 0);
