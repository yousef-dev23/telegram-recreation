// Auth + appearance persistence. Usage: prefs.ts <phase>; shares STORE_FILE across processes.
import { useAppearanceStore } from '@/store/appearance-store';
import { SAMPLE_PHONE_DIGITS, useAuthStore } from '@/store/auth-store';
import fs from 'node:fs';
const phase = process.argv[2];
let failed = 0;
const check = (n: string, ok: boolean, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} [${phase}] ${n}${d ? ' — ' + d : ''}`); if (!ok) failed++; };
const done = (s: typeof useAuthStore | typeof useAppearanceStore) => new Promise<boolean>((r) => {
  if (s.persist.hasHydrated()) return r(true);
  const t = setTimeout(() => r(false), 3000);
  s.persist.onFinishHydration(() => { clearTimeout(t); r(true); });
});
const file = () => (fs.existsSync(process.env.STORE_FILE!) ? JSON.parse(fs.readFileSync(process.env.STORE_FILE!, 'utf8')) : {});
check('auth hydrates', await done(useAuthStore));
check('appearance hydrates', await done(useAppearanceStore));
await new Promise((r) => setTimeout(r, 50));
const a = useAuthStore.getState(), p = useAppearanceStore.getState();
if (phase === 'legacy') {
  // Data written by the old createJSONStorage adapter (same {state, version} JSON, same keys).
  check('keeps signed-in state', a.isSignedIn && a.countryIso === 'JO' && a.phoneDigits === '791234567');
  check('keeps preferences', p.themeMode === 'dark' && p.accent === '#E25454' && p.messageTextSize === 20 && p.bubbleRadius === 8);
  check('no rewrite on load', JSON.parse(file().auth).state.phoneDigits === '791234567');
} else if (phase === 'corrupt') {
  check('auth falls back to defaults', !a.isSignedIn && a.phoneDigits === SAMPLE_PHONE_DIGITS);
  check('appearance falls back to defaults', p.themeMode === 'light' && p.messageTextSize === 16);
  check('corrupted entries removed', file().auth === undefined && file().appearance === undefined);
  a.signIn(); p.setThemeMode('dark');
  await new Promise((r) => setTimeout(r, 50));
  check('next change saves valid data', JSON.parse(file().auth).state.isSignedIn === true && JSON.parse(file().appearance).state.themeMode === 'dark');
} else if (phase === 'restart') {
  check('repaired data survives restart', a.isSignedIn && p.themeMode === 'dark');
}
process.exit(failed ? 1 : 0);
