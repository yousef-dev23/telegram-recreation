// Step 2.4 persistence round trip, as the app does it: open a contact's chat (created on first open),
// send a message, leave a draft elsewhere → restart (new process, same storage) → reopen → still there.
// Usage (from run.mjs): chat-persist.ts send | restart
import { findPrivateChat, selectChatList } from '@/store/chat-selectors';
import { useChatStore } from '@/store/chat-store';

const phase = process.argv[2];
const TEXT = 'رسالة بعد إعادة التشغيل ✓ test 123';
const DRAFT = 'مسودة محفوظة';
let failed = 0;
const check = (n: string, ok: boolean, d = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} [${phase}] ${n}${d ? ' — ' + d : ''}`);
  if (!ok) failed++;
};
await new Promise<void>((resolve) => {
  if (useChatStore.persist.hasHydrated()) resolve();
  else useChatStore.persist.onFinishHydration(() => resolve());
});
const st = () => useChatStore.getState();
const flush = () => new Promise((r) => setTimeout(r, 50));

if (phase === 'send') {
  check('Aisha has no chat yet', findPrivateChat(st().chats, 'u_aisha') === undefined);
  const id = st().getOrCreatePrivateChat('u_aisha'); // Contacts → tap Aisha
  const sent = id ? st().sendMessage(id, TEXT) : null; // composer → send
  check('message sent in the new chat', typeof sent === 'string');
  st().updateChat('c_emma', { draftMessage: DRAFT }); // typed in Emma's chat, then left
  st().markAsRead('c_layla'); // opened Layla's chat
  await flush();
} else {
  const chat = findPrivateChat(st().chats, 'u_aisha');
  check('chat with Aisha survived restart', chat !== undefined);
  const last = chat ? st().getMessages(chat.id).at(-1) : undefined;
  check('sent message is there after reopening', last?.type === 'text' && last.text === TEXT && last.isOutgoing && last.status === 'sent');
  check('chat is listed in the chat list', !!chat && selectChatList(st().chats, false, st().messagesByChat).some((c) => c.id === chat.id));
  check('draft survived restart', st().chats.c_emma.draftMessage === DRAFT);
  check('read state survived restart', st().chats.c_layla.unreadCount === 0);
}
process.exit(failed ? 1 : 0);
