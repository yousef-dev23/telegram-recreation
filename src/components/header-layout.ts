/** Pure layout numbers for ScreenHeader (screen-header.tsx), kept free of React Native for the Node tests. */

const GAP = 8;
const PILL_BUTTON = 44;
const PILL_PADDING = 4;

/**
 * Inset (dp) of the centered title from both row edges: the wider side's buttons plus a gap, so the title
 * stays centered and never runs under a button. Back alone or one action → 56; a two-action pill → 104.
 * A fixed 104 on every screen left only ~160dp for the title, and at font scale 1.3 «إعدادات المحادثات»
 * was cut off (device QA 2026-12-05).
 */
export function headerTitleInset(hasBack: boolean, actionCount: number, button: number): number {
  const left = hasBack ? button : 0;
  const right = actionCount === 0 ? 0 : actionCount === 1 ? button : PILL_PADDING * 2 + PILL_BUTTON * actionCount;
  return Math.max(left, right) + GAP;
}
