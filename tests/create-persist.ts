// Groups 4–5 persistence round trip: create a group and a channel the way the screens do, send in the
// group, post and react in the channel → restart (new process, same storage) → everything is still there.
// Usage (from run.mjs): create-persist.ts create | restart
import { selectChatList } from '@/store/chat-selectors';
import { useChatStore } from '@/store/chat-store';
import { ME_ID } from '@/types/models';

const phase = process.argv[2];
const GROUP = 'رحلة الربيع 2027';
const CHANNEL = 'Daily Notes';
const ABOUT = 'ملاحظات يومية قصيرة.';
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
const byTitle = (title: string) => Object.values(st().chats).find((c) => c.title === title);

if (phase === 'create') {
  check('empty name refused', st().createGroup('   ', ['u_layla']) === null && st().createChannel('', 'x') === null);
  check('no members refused', st().createGroup(GROUP, []) === null);
  const g = st().createGroup(`  ${GROUP} `, ['u_layla', 'u_omar', 'u_layla']);
  check('group created', g !== null);
  if (g) check('group sends', st().sendMessage(g, 'من سيحضر؟') !== null);
  const c = st().createChannel(CHANNEL, ABOUT);
  check('channel created', c !== null);
  if (c) {
    const post = st().sendMessage(c, 'First post');
    check('owner can post in the channel', post !== null);
    if (post) st().toggleReaction(c, post, '🔥');
  }
  await flush();
} else {
  const group = byTitle(GROUP);
  check('group survived restart, name trimmed', group?.type === 'group');
  if (group) {
    const info = st().groups[group.id];
    check('members: me + 2 (duplicate dropped)', info?.memberIds.join() === [ME_ID, 'u_layla', 'u_omar'].join());
    check('I am owner and admin', info?.ownerId === ME_ID && info.adminIds.join() === ME_ID);
    const msgs = st().getMessages(group.id);
    check('service + my message kept', msgs.length === 2 && msgs[0].type === 'service' && msgs[1].senderId === ME_ID);
    check('group in the chat list', selectChatList(st().chats, false, st().messagesByChat).some((c) => c.id === group.id));
  }
  const channel = byTitle(CHANNEL);
  check('channel survived restart', channel?.type === 'channel');
  if (channel) {
    check('description kept for the info screen', st().channels[channel.id]?.description === ABOUT);
    const post = st().getMessages(channel.id).at(-1);
    check('post with views and my reaction kept', post?.views === 1 && post.reactions?.length === 1 && post.reactions[0].emoji === '🔥' && post.reactions[0].mine);
  }
}

process.exit(failed ? 1 : 0);
