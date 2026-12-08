// Step 2.5 (Global Search): result sections, peers vs contacts, message snippets and highlighting,
// Arabic/English matching, empty and no-result queries, plural labels.
import { createSeedData } from '@/data/seed';
import { buildSearchResults, buildSnippet, type MessageResult, type PeerResult } from '@/screens/search/search-model';
import { MEMBERS, pluralAr, SUBSCRIBERS } from '@/utils/plural-ar';
import { RLM } from '@/utils/rtl';
import { findMatchRange, normalizeForSearch } from '@/utils/search';

let pass = 0;
const failures: string[] = [];
const check = (n: string, ok: boolean, d = '') => (ok ? pass++ : failures.push(`${n}${d ? ' — ' + d : ''}`));

const now = new Date(2026, 11, 4, 15, 0);
const data = createSeedData(now);
const run = (q: string) => buildSearchResults(data, q, now);
const peers = (q: string) => run(q).items.filter((i): i is PeerResult => i.kind === 'peer');
const msgs = (q: string) => run(q).items.filter((i): i is MessageResult => i.kind === 'message');

// ── Empty / blank / no results ──
check('empty query → nothing', run('').items.length === 0);
check('blank query → nothing', run('   ').items.length === 0);
check('no match → nothing', run('zzqxv').items.length === 0 && run('zzqxv').peerCount === 0);

// ── Sections ──
const design = run('التصميم');
check('sections: chats first, then messages', design.items[0].kind === 'section' && design.items[0].title === 'المحادثات وجهات الاتصال' && design.items.some((i) => i.kind === 'section' && i.title === 'الرسائل'));
check('section counts match items', design.peerCount === peers('التصميم').length && design.messageCount === msgs('التصميم').length);
check('group found by title, with member count', peers('التصميم').some((p) => p.chatId === 'g_design' && p.subtitle === '8 أعضاء'), JSON.stringify(peers('التصميم').map((p) => p.subtitle)));
check('message found by text, opens its chat', msgs('التصميم').some((m) => m.chatId === 'c_layla'));
check('unique keys', new Set(design.items.map((i) => i.key)).size === design.items.length);

// ── Arabic / English matching ──
check('Arabic folding: ليلي → Layla chat', peers('ليلي').some((p) => p.chatId === 'c_layla' && p.online && p.subtitle === 'متصل'));
check('English, case-insensitive: TECH → channel', peers('TECH').some((p) => p.chatId === 'ch_tech' && p.subtitle === '1248 مشتركًا'));
check('English message text', msgs('agenda').some((m) => m.chatId === 'c_emma' && m.prefix === 'أنت: '));
check('group message prefixed with sender', msgs('review').some((m) => m.chatId === 'g_design' && m.prefix === 'Daniel: '));
check('incoming private message: no prefix', msgs('الاجتماع').some((m) => m.chatId === 'c_layla' && m.prefix === null));
check('Saved Messages: no prefix, saved avatar', msgs('القهوة').some((m) => m.chatId === 'c_saved' && m.saved && m.prefix === null));
check('file name matches', msgs('slides').some((m) => m.chatId === 'ch_tech'));

// ── Contacts without a chat ──
const aisha = peers('aisha');
check('contact without chat listed as a person', aisha.length === 1 && aisha[0].userId === 'u_aisha' && aisha[0].chatId === undefined);
const emma = peers('emma');
check('contact with a chat is listed once (as the chat)', emma.length === 1 && emma[0].chatId === 'c_emma');
check('non-contact (group member) not offered', peers('Huda').length === 0 && peers('ناصر').length === 0);

// ── Hidden empty chats ──
const withEmpty = structuredClone(data);
withEmpty.chats.c_new = { id: 'c_new', type: 'private', peerId: 'u_aisha', title: 'Aisha Rahman', updatedAt: now.toISOString(), unreadCount: 0, isPinned: false, isMuted: false, isArchived: false };
withEmpty.messagesByChat.c_new = [];
const ai = buildSearchResults(withEmpty, 'aisha', now).items.filter((i): i is PeerResult => i.kind === 'peer');
check('unused empty chat not shown; contact row reuses it via userId', ai.length === 1 && ai[0].userId === 'u_aisha' && ai[0].chatId === undefined);

// ── Snippets and highlighting ──
const q = (s: string) => normalizeForSearch(s);
let sn = buildSnippet('صباح الخير! هل راجعتِ التصميم الجديد؟', q('التصميم'));
check('Arabic snippet: RLM + exact match', sn.paragraphMark === RLM && sn.match === 'التصميم' && sn.before === 'صباح الخير! هل راجعتِ ' && sn.after === ' الجديد؟');
sn = buildSnippet('See you at the Design Review', q('design'));
check('English snippet: no mark, original case kept', sn.paragraphMark === '' && sn.match === 'Design');
check('English snippet: wrapped in an LTR isolate so its punctuation stays put after an Arabic prefix', sn.before === '⁦See you at the ' && sn.after === ' Review⁩');
sn = buildSnippet('Can you share the agenda?', q('agenda'));
check('English snippet: trailing ? inside the isolate', sn.after === '?⁩' && sn.before.startsWith('⁦'));
sn = buildSnippet('No match here', q('zzz'));
check('English line without match: isolated as a whole', sn.before === '⁦No match here⁩');
sn = buildSnippet('مرحبًا بالجميع', q('مرحبا'));
check('tashkeel inside/after the match is highlighted with it', sn.match === 'مرحبًا', sn.match);
check('alef maqsura folding highlights the real text', findMatchRange('اسمي ليلى حداد', q('ليلي'))?.join() === '5,9');
check('hamza folding', findMatchRange('أحمد', q('احمد'))?.join() === '0,4');
check('no match → null', findMatchRange('abc', q('x')) === null);
const long = 'هذه رسالة طويلة جدًا تحتوي على كلمات كثيرة قبل الكلمة المطلوبة وهي الهدف في النهاية';
sn = buildSnippet(long, q('الهدف'));
check('long text: lead trimmed with ellipsis', sn.before.startsWith('…') && sn.before.length <= 32 && sn.match === 'الهدف', sn.before);
sn = buildSnippet('سطر\nسطر ثانٍ فيه كلمة', q('كلمة'));
check('newlines collapsed to one line', !`${sn.before}${sn.match}${sn.after}`.includes('\n'));

sn = buildSnippet('Meeting at 5, شكرًا', q('meeting'));
check('English-led mixed snippet: LTR isolate, no RLM (device QA 9.3)', sn.paragraphMark === '' && sn.before === '⁦' && sn.after.endsWith('⁩'));

// ── Plurals ──
const m = (n: number) => pluralAr(n, MEMBERS);
check('member plurals', [m(1), m(2), m(3), m(10), m(11), m(99), m(100), m(185)].join('|') === 'عضو واحد|عضوان|3 أعضاء|10 أعضاء|11 عضوًا|99 عضوًا|100 عضو|185 عضوًا');
const sb = (n: number) => pluralAr(n, SUBSCRIBERS);
check('subscriber plurals', [sb(0), sb(1), sb(2), sb(5), sb(1248), sb(1300)].join('|') === 'لا يوجد مشتركون|مشترك واحد|مشتركان|5 مشتركين|1248 مشتركًا|1300 مشترك');

console.log(`SEARCH: ${pass} passed, ${failures.length} failed`);
for (const f of failures) console.log('  FAIL', f);
process.exit(failures.length ? 1 : 0);
