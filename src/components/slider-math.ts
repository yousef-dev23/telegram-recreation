/** Pure slider math (no React Native): tests/settings.test.ts checks it in Node. */

/** Value for a touch at `x` on a track `width` wide (LTR: min at the left), snapped to `step` and clamped. */
export function valueFromPosition(x: number, width: number, min: number, max: number, step = 1): number {
  if (width <= 0) return min;
  const ratio = Math.min(1, Math.max(0, x / width));
  const raw = min + ratio * (max - min);
  const snapped = Math.round((raw - min) / step) * step + min;
  return Math.min(max, Math.max(min, Number(snapped.toFixed(6))));
}

/** 0–1 fill of the track for `value`. */
export function fractionOf(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}
