/**
 * Pure list model for the Contacts screen (and the New Message contact list): flattens the
 * contacts into one virtualized card with a section header and, when sorted by name, letter rows.
 * No React, so the Node suite (tests/contacts.test.ts) checks it directly.
 */
import { cardPosition, type CardPosition } from '@/components/card-position';
import { buildContactRowModel, type ContactRowModel } from '@/components/contact-row-model';
import { contactInitial, sortContacts, type ContactSort } from '@/store/chat-selectors';
import type { User } from '@/types/models';

export type ContactListItem =
  | { kind: 'header'; key: string; title: string; position: CardPosition }
  | { kind: 'letter'; key: string; letter: string; position: CardPosition }
  | { kind: 'contact'; key: string; model: ContactRowModel; position: CardPosition };

/** Distributes over the union, so each item kind keeps its own fields. */
type Unpositioned<T> = T extends unknown ? Omit<T, 'position'> : never;

type Options = {
  sort: ContactSort;
  /** Section header at the top of the card ("مرتبة حسب الاسم"); omitted while searching. */
  header?: string;
  /** Letter rows between groups (name sort only). */
  letters: boolean;
  now: Date;
};

export function buildContactListItems(contacts: User[], { sort, header, letters, now }: Options): ContactListItem[] {
  const sorted = sortContacts(contacts, sort, now);
  const raw: Unpositioned<ContactListItem>[] = [];
  if (header !== undefined && sorted.length > 0) raw.push({ kind: 'header', key: 'header', title: header });
  let previous = '';
  for (const user of sorted) {
    if (letters && sort === 'name') {
      const letter = contactInitial(user);
      if (letter !== previous) {
        raw.push({ kind: 'letter', key: `letter-${letter}`, letter });
        previous = letter;
      }
    }
    raw.push({ kind: 'contact', key: user.id, model: buildContactRowModel(user, now) });
  }
  return raw.map((item, i): ContactListItem => ({ ...item, position: cardPosition(i, raw.length) }));
}
