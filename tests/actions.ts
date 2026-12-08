// Store actions against the real zustand store (persistence → file mock). Run with an empty STORE_FILE.
import { createSeedData } from '@/data/seed';
import { isChatData, SAVED_MESSAGES_ID, useChatStore } from '@/store/chat-store';
import { isUnread, selectChatList } from '@/store/chat-selectors';
import { ME_ID } from '@/types/models';
import fs from 'node:fs';

let pass = 0;
const failures: string[] = [];
const check = (name: string, ok: boolean, detail = '') => (ok ? pass++ : failures.push(`${name}${detail ? ` — ${detail}` : ''}`));
const writes = () => (globalThis as unknown as { __storageWrites: number }).__storageWrites;
const flush = () => new Promise((r) => setTimeout(r, 30));

await new Promise<void>((resolve) => {
  if (useChatStore.persist.hasHydrated()) resolve();
  else useChatStore.persist.onFinishHydration(() => resolve());
});
check('hydrated from empty storage', useChatStore.persist.hasHydrated());
const seedCount = Object.keys(createSeedData().chats).length;
const st = () => useChatStore.getState();
check('seed loaded on first launch', Object.keys(st().chats).length === seedCount);

// sendMessage
const prevArray = st().getMessages('c_layla');
const beforeLayla = prevArray.length;
check('layla starts unread', st().chats.c_layla.unreadCount === 2);
const id = st().sendMessage('c_layla', '  تم، سأرسلهما الآن  ');
const layla = st().getMessages('c_layla');
const sent = layla[layla.length - 1];
check('send returns id', typeof id === 'string' && sent.id === id);
check('send appends one message', layla.length === beforeLayla + 1);
check('send trims text', sent.type === 'text' && sent.text === 'تم، سأرسلهما الآن');
check('send outgoing + status sent', sent.isOutgoing && sent.senderId === ME_ID && sent.status === 'sent');
check('send updates chat updatedAt', st().chats.c_layla.updatedAt === sent.createdAt);
check('send clears unread', st().chats.c_layla.unreadCount === 0 && !layla.some(isUnread));
check('previous array not mutated (immutable update)', prevArray !== layla && prevArray.length === beforeLayla);
st().sendMessage('c_yara', 'أرسلته');
check('send clears draft', st().chats.c_yara.draftMessage === undefined);
const savedId = st().sendMessage(SAVED_MESSAGES_ID, 'ملاحظة');
check('Saved Messages message is read at once', st().getMessages(SAVED_MESSAGES_ID).at(-1)?.status === 'read' && !!savedId);
check('send empty → null', st().sendMessage('c_omar', '   ') === null);
check('send unknown chat → null', st().sendMessage('nope', 'hi') === null);
check('send to channel I do not administer → null', st().sendMessage('ch_tech', 'hi') === null);
check('send to group I am in', typeof st().sendMessage('g_grad', 'مرحبًا') === 'string');
check('chat with newest message tops the unpinned list', selectChatList(st().chats).find((c) => !c.isPinned)?.id === 'g_grad');
const unreadBefore = st().chats.c_daniel.updatedAt;
check('other chats untouched by send', st().chats.c_daniel.updatedAt === unreadBefore);

// markAsRead
check('design starts unread', st().chats.g_design.unreadCount === 3);
st().markAsRead('g_design');
check('markAsRead clears count', st().chats.g_design.unreadCount === 0);
check('markAsRead marks incoming read', !st().getMessages('g_design').some(isUnread));
check('markAsRead leaves outgoing statuses', st().getMessages('g_design').filter((m) => m.isOutgoing).every((m) => m.status === 'read'));
await flush();
let w = writes();
st().markAsRead('g_design');
await flush();
check('markAsRead on a read chat does not write', writes() === w);

// pin / mute
const listLen = selectChatList(st().chats).length;
st().togglePin('c_omar');
check('pin', st().chats.c_omar.isPinned);
const pinnedList = selectChatList(st().chats);
check('pin does not duplicate', pinnedList.length === listLen && new Set(pinnedList.map((c) => c.id)).size === listLen);
check('pinned chat is in the pinned block', pinnedList.findIndex((c) => c.id === 'c_omar') < pinnedList.findIndex((c) => !c.isPinned));
st().togglePin('c_omar');
check('unpin', !st().chats.c_omar.isPinned);
st().toggleMute('c_emma');
check('mute', st().chats.c_emma.isMuted);
st().toggleMute('c_emma');
check('unmute', !st().chats.c_emma.isMuted);

// archive
const laylaCount = st().getMessages('c_layla').length;
st().setArchived('c_layla', true);
check('archive hides from main list', !selectChatList(st().chats).some((c) => c.id === 'c_layla'));
check('archive shows in archived folder', selectChatList(st().chats, true).some((c) => c.id === 'c_layla'));
check('archive keeps messages', st().getMessages('c_layla').length === laylaCount);
await flush();
w = writes();
st().setArchived('c_layla', true);
await flush();
check('archiving an archived chat does not write', writes() === w);
st().setArchived('c_layla', false);
check('unarchive', !st().chats.c_layla.isArchived && selectChatList(st().chats).some((c) => c.id === 'c_layla'));

// updateChat
st().updateChat('c_emma', { draftMessage: 'See you' });
check('updateChat sets draft', st().chats.c_emma.draftMessage === 'See you' && st().chats.c_emma.type === 'private');

// add / get-or-create
check('get existing private chat', st().getOrCreatePrivateChat('u_layla') === 'c_layla');
const nourChat = st().getOrCreatePrivateChat('u_nour');
check('create private chat', typeof nourChat === 'string' && st().chats[nourChat!]?.title === 'نور الهدى');
check('create is idempotent', st().getOrCreatePrivateChat('u_nour') === nourChat);
check('new chat has empty message list', st().getMessages(nourChat!).length === 0);
check('unknown user → null', st().getOrCreatePrivateChat('u_ghost') === null);
check('addChat refuses duplicate id', !st().addChat({ chat: { ...(st().chats.c_omar as never) } }));
check('addChat refuses group with unknown member', !st().addChat({
  chat: { id: 'g_x', type: 'group', title: 'X', updatedAt: new Date().toISOString(), unreadCount: 0, isPinned: false, isMuted: false, isArchived: false },
  group: { chatId: 'g_x', ownerId: ME_ID, adminIds: [ME_ID], memberIds: [ME_ID, 'u_ghost'] },
}));
check('addChat adds a valid group', st().addChat({
  chat: { id: 'g_new', type: 'group', title: 'مجموعة جديدة', updatedAt: new Date().toISOString(), unreadCount: 0, isPinned: false, isMuted: false, isArchived: false },
  group: { chatId: 'g_new', ownerId: ME_ID, adminIds: [ME_ID], memberIds: [ME_ID, 'u_dina'] },
}) && st().groups.g_new?.memberIds.length === 2);

// delete
st().deleteChat('c_daniel');
check('delete removes chat', !('c_daniel' in st().chats));
check('delete removes messages', !('c_daniel' in st().messagesByChat) && st().getMessages('c_daniel').length === 0);
st().deleteChat('g_grad');
check('delete removes group metadata', !('g_grad' in st().groups));
st().deleteChat(SAVED_MESSAGES_ID);
check('Saved Messages can be recreated', st().getOrCreatePrivateChat(ME_ID) === SAVED_MESSAGES_ID && st().chats[SAVED_MESSAGES_ID]?.title === 'الرسائل المحفوظة');

// search sees live state
check('search finds a sent message', st().search('سأرسلهما الآن').messages.some((m) => m.id === id));

// reset
st().resetToSeed();
check('reset restores deleted chat', 'c_daniel' in st().chats && 'g_grad' in st().groups);
check('reset removes added chats', !(nourChat! in st().chats) && !('g_new' in st().chats));
check('reset restores message counts', Object.values(st().messagesByChat).flat().length === Object.values(createSeedData().messagesByChat).flat().length);
check('reset restores unread', st().chats.g_design.unreadCount === 3);

await flush();
const saved = JSON.parse(JSON.parse(fs.readFileSync(process.env.STORE_FILE!, 'utf8')).chats);
check('storage holds valid chat data', saved.version === 4 && isChatData(saved.state));
check('storage excludes actions', typeof saved.state.sendMessage === 'undefined');

console.log(`ACTIONS: ${pass} passed, ${failures.length} failed`);
for (const f of failures) console.log('  FAIL', f);
process.exit(failures.length ? 1 : 0);
