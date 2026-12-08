// Runs every Node verification suite (plain Node, no Jest).
// Usage: npm test            (all suites)
//        npm test -- chatlist (only suites whose name contains "chatlist")
// Each suite runs the app's real TypeScript modules in Node 24 through ./register.mjs. Persistence
// phases are separate processes sharing one file-backed AsyncStorage mock, so a phase = an app restart.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'tg-tests-'));
const filter = process.argv[2] ?? '';

function run(script, args = [], { store = 'default.json', delay = 0 } = {}) {
  const res = spawnSync(process.execPath, ['--no-warnings', '--import', './register.mjs', script, ...args], {
    cwd: DIR,
    encoding: 'utf8',
    env: { ...process.env, STORE_FILE: path.join(TMP, store), STORE_DELAY_MS: String(delay) },
  });
  return { ok: res.status === 0, out: `${res.stdout}${res.stderr}`.trim() };
}

const write = (store, obj) => fs.writeFileSync(path.join(TMP, store), JSON.stringify(obj));
const read = (store) => JSON.parse(fs.readFileSync(path.join(TMP, store), 'utf8'));

/** Each suite: name + steps. A step prepares storage (optional) and runs one process. */
const SUITES = [
  { name: 'integrity', steps: [() => run('integrity.ts')] },
  { name: 'actions', steps: [() => run('actions.ts', [], { store: 'actions.json' })] },
  {
    name: 'persist',
    steps: [
      () => run('persist.ts', ['fresh'], { store: 'p.json' }),
      () => run('persist.ts', ['restart'], { store: 'p.json' }),
      () => run('persist.ts', ['early'], { store: 'p.json', delay: 300 }),
      () => {
        // Same data saved by an older schema version → migrated and kept.
        const file = read('p.json');
        const saved = JSON.parse(file.chats);
        write('old.json', { chats: JSON.stringify({ ...saved, version: 0 }) });
        return run('persist.ts', ['oldversion'], { store: 'old.json' });
      },
      () => {
        write('corrupt.json', { chats: '{"state": {"users": ' });
        return run('persist.ts', ['corrupt'], { store: 'corrupt.json' });
      },
      () => {
        write('bad.json', { chats: JSON.stringify({ state: { users: [], chats: 7 }, version: 1 }) });
        return run('persist.ts', ['badshape'], { store: 'bad.json' });
      },
    ],
  },
  {
    name: 'prefs',
    steps: [
      () => {
        write('prefs.json', {
          auth: JSON.stringify({ state: { countryIso: 'JO', phoneDigits: '791234567', isSignedIn: true }, version: 1 }),
          appearance: JSON.stringify({ state: { themeMode: 'dark', accent: '#E25454', messageTextSize: 20, bubbleRadius: 8 }, version: 1 }),
        });
        return run('prefs.ts', ['legacy'], { store: 'prefs.json' });
      },
      () => {
        write('prefs2.json', { auth: '{oops', appearance: '[1,2' });
        return run('prefs.ts', ['corrupt'], { store: 'prefs2.json' });
      },
      () => run('prefs.ts', ['restart'], { store: 'prefs2.json' }),
    ],
  },
  { name: 'countries', steps: [() => run('sort.ts')] },
  { name: 'chatlist', steps: [() => run('chatlist.ts')] },
  {
    name: 'chat-persist',
    steps: [
      () => run('chat-persist.ts', ['send'], { store: 'cp.json' }),
      () => run('chat-persist.ts', ['restart'], { store: 'cp.json' }),
    ],
  },
  {
    name: 'create-persist',
    steps: [
      () => run('create-persist.ts', ['create'], { store: 'gp.json' }),
      () => run('create-persist.ts', ['restart'], { store: 'gp.json' }),
    ],
  },
];

const extra = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith('.test.ts'))
  .map((f) => ({ name: f.replace(/\.test\.ts$/, ''), steps: [() => run(f, [], { store: `${f}.json` })] }));

let failed = 0;
for (const suite of [...SUITES, ...extra]) {
  if (filter && !suite.name.includes(filter)) continue;
  let ok = true;
  const outputs = [];
  for (const step of suite.steps) {
    const r = step();
    outputs.push(r.out);
    if (!r.ok) ok = false;
  }
  const lines = outputs.flatMap((o) => o.split('\n'));
  const phasePass = lines.filter((l) => l.startsWith('PASS [')).length;
  const phaseFail = lines.filter((l) => l.startsWith('FAIL [')).length;
  const summary = [
    ...lines.filter((l) => /\d+ passed, \d+ failed|: pass \(|^ {2}FAIL /.test(l)),
    ...(phasePass + phaseFail ? [`${suite.steps.length} processes: ${phasePass} checks passed, ${phaseFail} failed`] : []),
  ].join('\n    ');
  console.log(`${ok ? 'PASS' : 'FAIL'} ${suite.name}\n    ${summary}`);
  if (!ok) {
    failed++;
    console.log(outputs.join('\n'));
  }
}
fs.rmSync(TMP, { recursive: true, force: true });
console.log(failed ? `\n${failed} suite(s) failed` : '\nAll suites passed');
process.exit(failed ? 1 : 0);
