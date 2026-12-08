/**
 * Invisible runs at the end of a bubble's text that reserve room for the time (and ticks / views) on the
 * last line; the time itself is drawn absolutely at the bottom end (message-bubble.tsx). Em spaces are
 * 1 em wide (12dp at the spacer's font size).
 *
 * Each run ends with U+2060 WORD JOINER. Android's line breaker treats U+2003 as a line-end space: when the
 * last line was full, the trailing em spaces hung past the edge and took no width, so the time was drawn
 * over the text (device QA 2026-12-05, text size 26). With a non-space character last, the spaces are not
 * trailing: they keep their width, or the end of the run wraps to a new line where the time has room.
 */
export const WORD_JOINER = '⁠';
const EM_SPACE = ' ';
const run = (ems: number) => EM_SPACE.repeat(ems) + WORD_JOINER;

export const SPACER_IN = run(4);
export const SPACER_OUT = run(6);
export const SPACER_VIEWS = run(10);
