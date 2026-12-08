/** Where an item sits inside a virtualized card (pure; see useCardItemStyle in grouped-card.tsx). */
export type CardPosition = 'first' | 'middle' | 'last' | 'only';

export function cardPosition(index: number, count: number): CardPosition {
  if (count === 1) return 'only';
  if (index === 0) return 'first';
  return index === count - 1 ? 'last' : 'middle';
}

/**
 * Vertical padding/margins of a card item. Items that are not the card's last one extend their
 * background one physical pixel into the next item (negative margin + equal padding, so nothing moves):
 * each item paints its own background, and at fractional pixel ratios (2.8125 on a 450 dpi phone)
 * neighbouring edges can round apart and show a 1 px line of the grouped background between rows
 * (device QA 2026-12-05, Contacts).
 */
export function cardItemSpacing(position: CardPosition, pixel: number, inset = 6) {
  const top = position === 'first' || position === 'only';
  const bottom = position === 'last' || position === 'only';
  return {
    paddingTop: top ? inset : 0,
    paddingBottom: bottom ? inset : pixel,
    marginBottom: bottom ? 0 : -pixel,
  };
}
