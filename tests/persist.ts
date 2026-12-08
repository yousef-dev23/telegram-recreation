// Persistence scenarios; each phase is a separate process sharing STORE_FILE. Usage: persist.ts <phase>
import { createSeedData } from '@/data/seed';
import { isChatData, useChatStore } from '@/store/chat-store';
import fs from 'node:fs';

const phase = process.argv[2];
const MARK = 'رسالة اختبار الاستمرارية';
const seedMessages = Object.values(createSeedData().messagesByChat).flat().length;
const results: string[] = [];
let failed = 0;
const check = (name: string, ok: boolean, detail = '') => {
  results.push(`${ok ? 'PASS' : 'FAIL'} [${phase}] ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failed++;
};
const hydrated = () =>
  new Promise<boolean>((resolve) => {
    if (useChatStore.persist.hasHydrated()) return resolve(true);
    const timer = setTimeout(() => resolve(false), 3000);
    useChatStore.persist.onFinishHydration(() => { clearTimeout(timer); resolve(true); });
  });
const flush = () => new Promise((r) => setTimeout(r, 50));
const st = () => useChatStore.getState();
const total = () => Object.values(st().messagesByChat).flat().length;
const stored = () => {
  if (!fs.existsSync(process.env.STORE_FILE!)) return undefined;
  const file = JSON.parse(fs.readFileSync(process.env.STORE_FILE!, 'utf8'));
  return file.chats === undefined ? undefined : JSON.parse(file.chats);
};
const lastOmar = () => st().getMessages('c_omar').at(-1);

if (phase === 'early') {
  // Storage reads are slowed (STORE_DELAY_MS). Act before hydration finishes.
  check('not hydrated yet', !useChatStore.persist.hasHydrated());
  check('send before hydration is refused', st().sendMessage('c_layla', 'too early') === null);
  st().resetToSeed();
  await flush();
  check('nothing written before hydration', stored().state.messagesByChat.c_omar.at(-1).text === MARK);
}

check('hydration completes', await hydrated());
await flush();

switch (phase) {
  case 'fresh':
    check('no saved data → seed', total() === seedMessages);
    check('seed not written until the first change (no extra write)', stored() === undefined);
    check('send works', typeof st().sendMessage('c_omar', MARK) === 'string');
    await flush();
    check('message written to storage', stored().state.messagesByChat.c_omar.at(-1).text === MARK);
    break;
  case 'restart':
  case 'early':
    check('sent message survives restart', lastOmar()?.type === 'text' && lastOmar()?.text === MARK);
    check('saved state kept, not replaced by seed', total() === seedMessages + 1, `${total()}`);
    check('chat preview time survived', st().chats.c_omar.updatedAt === lastOmar()?.createdAt);
    check('storage still has the message', stored().state.messagesByChat.c_omar.at(-1).text === MARK);
    break;
  case 'corrupt':
  case 'badshape':
    check('falls back to seed', total() === seedMessages && !st().getMessages('c_omar').some((m) => m.type === 'text' && m.text === MARK));
    if (phase === 'corrupt') check('corrupted entry removed', stored() === undefined);
    check('store usable after fallback', typeof st().sendMessage('c_omar', 'ok') === 'string');
    await flush();
    check('first change writes valid data', isChatData(stored()?.state) && stored().state.messagesByChat.c_omar.at(-1).text === 'ok');
    break;
  case 'oldversion':
    check('older version migrated and kept', lastOmar()?.type === 'text' && lastOmar()?.text === MARK);
    await flush();
    check('rewritten with current version', stored().version === 4);
    break;
  default:
    check('known phase', false, phase);
}

for (const r of results) console.log(r);
process.exit(failed ? 1 : 0);
