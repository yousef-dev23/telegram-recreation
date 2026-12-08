/** Telegram's 7 peer colors: avatar gradient top → bottom, plus the name color. */
export const PEER_COLORS = [
  { key: 'red', top: '#FF845E', bottom: '#D45246', name: '#CC5049' },
  { key: 'orange', top: '#FEBB5B', bottom: '#F68136', name: '#D67722' },
  { key: 'violet', top: '#B694F9', bottom: '#6C61DF', name: '#955CDB' },
  { key: 'green', top: '#9AD164', bottom: '#46BA43', name: '#40A920' },
  { key: 'cyan', top: '#53EDD6', bottom: '#28C9B7', name: '#309EBA' },
  { key: 'blue', top: '#5BCBE3', bottom: '#359AD4', name: '#368AD1' },
  { key: 'pink', top: '#FF8AAC', bottom: '#D95574', name: '#C7508B' },
] as const;

export type PeerColor = (typeof PEER_COLORS)[number];

/** Deterministic: the same id always maps to the same color. */
export function peerColor(id: string): PeerColor {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
  return PEER_COLORS[Math.abs(hash) % PEER_COLORS.length];
}

/** Up to two initials, e.g. "سارة أحمد" → "سأ". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((w) => Array.from(w)[0])
    .join('');
}
