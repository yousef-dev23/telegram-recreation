// Group 6 (screens 19–20): settings model (labeled sections, profile line), appearance preview items,
// slider math, and appearance store actions (clamping, accent palette guard, reset).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { headerTitleInset } from '@/components/header-layout';
import { fractionOf, valueFromPosition } from '@/components/slider-math';
import { ar } from '@/i18n/ar';
import { APPEARANCE_PREVIEW, profileLine, SETTINGS_SECTIONS } from '@/screens/settings/settings-model';
import { APPEARANCE_DEFAULTS, useAppearanceStore } from '@/store/appearance-store';
import { ACCENTS, buildColors } from '@/theme/tokens';
import { LRI, PDI, RLM } from '@/utils/rtl';

let pass = 0;
const failures: string[] = [];
const check = (n: string, ok: boolean, d = '') => (ok ? pass++ : failures.push(`${n}${d ? ' — ' + d : ''}`));

// ── Settings (19) ──
check('profile line: phone and @username isolated', profileLine('+1 555 010 2026', 'sara_demo') === `${LRI}+1 555 010 2026${PDI} • ${LRI}@sara_demo${PDI}`);
check('profile line without username', profileLine('+1 5', undefined) === `${LRI}+1 5${PDI}`);
check('three labeled sections', SETTINGS_SECTIONS.map((s) => s.key).join() === 'account,settings,help');
const rows = SETTINGS_SECTIONS.flatMap((s) => s.rows);
check('Chat Settings row present (→ screen 20)', rows.includes('chat'));
check('rows unique', new Set(rows).size === rows.length);
check('every row has a title and subtitle', rows.every((k) => ar.settings.rows[k].title.length > 0 && ar.settings.rows[k].subtitle.length > 0));

// ── Appearance preview (20) ──
check('preview: one incoming, one outgoing with ✓✓', APPEARANCE_PREVIEW.length === 2 && !APPEARANCE_PREVIEW[0].isOutgoing && APPEARANCE_PREVIEW[1].isOutgoing && APPEARANCE_PREVIEW[1].ticks === 'double');
check('preview: Arabic text RTL with RLM on each line', APPEARANCE_PREVIEW.every((m) => m.body?.rtl && m.body.text.split('\n').every((l) => l.startsWith(RLM))));
check('preview: unique keys, tails on both', new Set(APPEARANCE_PREVIEW.map((m) => m.key)).size === 2 && APPEARANCE_PREVIEW.every((m) => m.isRunEnd));

// ── Slider math ──
check('slider: ends', valueFromPosition(0, 300, 12, 30) === 12 && valueFromPosition(300, 300, 12, 30) === 30);
check('slider: clamps outside the track', valueFromPosition(-50, 300, 12, 30) === 12 && valueFromPosition(999, 300, 12, 30) === 30);
check('slider: middle snaps to integer', valueFromPosition(150, 300, 12, 30) === 21 && valueFromPosition(151, 300, 0, 17) === 9);
check('slider: step', valueFromPosition(100, 300, 0, 10, 5) === 5);
check('slider: zero width → min', valueFromPosition(10, 0, 12, 30) === 12);
check('fraction', fractionOf(16, 12, 30) === 4 / 18 && fractionOf(40, 12, 30) === 1 && fractionOf(5, 5, 5) === 0);

// ── Appearance store ──
await new Promise<void>((resolve) => {
  if (useAppearanceStore.persist.hasHydrated()) resolve();
  else useAppearanceStore.persist.onFinishHydration(() => resolve());
});
const a = () => useAppearanceStore.getState();
a().setMessageTextSize(40);
check('text size clamped to 30', a().messageTextSize === 30);
a().setMessageTextSize(11.6);
check('text size clamped to 12 and rounded', a().messageTextSize === 12);
a().setBubbleRadius(-3);
check('radius clamped to 0', a().bubbleRadius === 0);
a().setAccent(ACCENTS[3]);
check('palette accent accepted', a().accent === ACCENTS[3]);
a().setAccent('#123456');
check('non-palette accent ignored', a().accent === ACCENTS[3]);
a().setThemeMode('dark');
check('theme mode set', a().themeMode === 'dark');
a().reset();
check('reset restores defaults', a().themeMode === APPEARANCE_DEFAULTS.themeMode && a().accent === APPEARANCE_DEFAULTS.accent && a().messageTextSize === 16 && a().bubbleRadius === 17);

// ── Theme colors follow accent and mode (what the preview shows) ──
const light = buildColors(false, ACCENTS[5]);
const dark = buildColors(true, ACCENTS[5]);
check('accent drives the colors', light.accent === ACCENTS[5] && dark.accent === ACCENTS[5]);
check('dark differs from light', light.bg !== dark.bg && light.bubbleIn !== dark.bubbleIn);
check('each accent gives a distinct outgoing bubble (non-classic)', new Set(ACCENTS.filter((c) => c !== ACCENTS[0] && c !== '#4FAE4E').map((c) => buildColors(false, c).bubbleOut)).size === ACCENTS.length - 2);

// Header title room (device QA 2026-12-05: «إعدادات المحادثات» was cut off at font scale 1.3).
check('header title inset: back only → 56 (was a fixed 104)', headerTitleInset(true, 0, 48) === 56);
check('header title inset: back + one action → 56', headerTitleInset(true, 1, 48) === 56);
check('header title inset: two-action pill keeps 104', headerTitleInset(true, 2, 48) === 104 && headerTitleInset(false, 2, 48) === 104);
check('header title: at 1.3 the Chat Settings title has room (≥ 230dp on a 384dp screen)', 384 - 16 - 2 * headerTitleInset(true, 0, 48) >= 230);

// Keypad letter hints must not scale (device QA: «PQRS» cut to «PQ…» at font scale 1.3). Source guard.
const keypadSrc = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src/components/phone-keypad.tsx'), 'utf8');
check('keypad: letter hints use maxFontSizeMultiplier 1', /styles\.letters[^>]*maxFontSizeMultiplier=\{1\}>/.test(keypadSrc));

console.log(`SETTINGS: ${pass} passed, ${failures.length} failed`);
for (const f of failures) console.log('  FAIL', f);
process.exit(failures.length ? 1 : 0);
