// Steps 2.2 (Contacts) and 2.3 (New Message): ordering, letter rows, search, statuses, and the
// open-private-chat flow against the real store (file-backed AsyncStorage mock).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { cardItemSpacing } from '@/components/card-position';
import { createSeedData } from '@/data/seed';
import { buildContactListItems } from '@/screens/contacts/contacts-list-model';
import {
  compareNames,
  contactInitial,
  findPrivateChat,
  fullName,
  isHiddenEmptyChat,
  searchContacts,
  selectChatList,
  sortContacts,
} from '@/store/chat-selectors';
import { useChatStore } from '@/store/chat-store';
import type { User } from '@/types/models';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0;
const failures: string[] = [];
const check = (n: string, ok: boolean, d = '') => (ok ? pass++ : failures.push(`${n}${d ? ' — ' + d : ''}`));

const now = new Date(2026, 11, 4, 15, 0);
const data = createSeedData(now);
const contacts = searchContacts(data.users, '');
const names = (list: User[]) => list.map(fullName);
const isArabic = (s: string) => /^[؀-ۿ]/.test(s);

// ── Contact set ──
check('12 contacts', contacts.length === 12, `${contacts.length}`);
check('non-contacts excluded (group member, channel admin)', !contacts.some((u) => u.id === 'u_huda' || u.id === 'u_lucas'));
check('current user not listed', !contacts.some((u) => u.id === 'me'));

// ── Name order ──
const byName = sortContacts(contacts, 'name', now);
const firstLatin = byName.findIndex((u) => !isArabic(fullName(u)));
check('Arabic names first, then Latin', firstLatin > 0 && byName.slice(firstLatin).every((u) => !isArabic(fullName(u))), names(byName).join(' | '));
check('Arabic block in Arabic collation', byName.slice(0, firstLatin).every((u, i, a) => i === 0 || a[i - 1].firstName.localeCompare(u.firstName, 'ar') <= 0));
check('Latin block alphabetical', names(byName.slice(firstLatin)).join() === 'Aisha Rahman,Daniel Brooks,Emma Clarke,Mia Fischer', names(byName.slice(firstLatin)).join());
check('compareNames: hamza forms collate with alef', compareNames('أحمد', 'باسل') < 0 && compareNames('Zed', 'أحمد') > 0);
check('sort is stable / input untouched', contacts !== byName && sortContacts(contacts, 'name', now).map((u) => u.id).join() === byName.map((u) => u.id).join());

// ── Last-seen order ──
const bySeen = sortContacts(contacts, 'lastSeen', now);
const online = bySeen.filter((u) => u.isOnline);
check('online contacts first', online.length === 4 && bySeen.slice(0, 4).every((u) => u.isOnline), names(bySeen).join(' | '));
const exact = bySeen.slice(4).filter((u) => u.lastSeenAt !== null);
check('then most recent first', exact.every((u, i, a) => i === 0 || Date.parse(a[i - 1].lastSeenAt!) >= Date.parse(u.lastSeenAt!)));
const idx = (id: string) => bySeen.findIndex((u) => u.id === id);
check('"recently" ranks above 3-day and 9-day old exact times', idx('u_yara') < idx('u_karim') && idx('u_yara') < idx('u_mia'));
check('"recently" ranks below today\'s exact times', idx('u_yara') > idx('u_omar') && idx('u_yara') > idx('u_tariq'));

// ── Letter rows ──
const items = buildContactListItems(contacts, { sort: 'name', header: 'H', letters: true, now });
const contactItems = items.filter((i) => i.kind === 'contact');
const letters = items.filter((i) => i.kind === 'letter');
check('header first, positioned first', items[0].kind === 'header' && items[0].position === 'first');
check('last item is a contact, positioned last', items.at(-1)?.kind === 'contact' && items.at(-1)?.position === 'last');
check('middle items are middle', items.slice(1, -1).every((i) => i.position === 'middle'));
check('every contact once', contactItems.length === 12 && new Set(contactItems.map((i) => i.key)).size === 12);
check('unique letters', new Set(letters.map((l) => (l.kind === 'letter' ? l.letter : ''))).size === letters.length);
let current = '';
let underRightLetter = true;
for (const item of items) {
  if (item.kind === 'letter') current = item.letter;
  if (item.kind === 'contact' && contactInitial(data.users[item.key]) !== current) underRightLetter = false;
}
check('each contact under its own letter', underRightLetter);
check('initials: Latin upper-case, hamza folded', contactInitial({ firstName: 'emma' }) === 'E' && contactInitial({ firstName: 'أحمد' }) === 'ا');
check('unique keys across items', new Set(items.map((i) => i.key)).size === items.length);
const seenItems = buildContactListItems(contacts, { sort: 'lastSeen', header: 'H', letters: true, now });
check('no letter rows in last-seen order', !seenItems.some((i) => i.kind === 'letter'));
const searchItems = buildContactListItems(searchContacts(data.users, 'emma'), { sort: 'name', letters: false, now });
check('search list: single item positioned only', searchItems.length === 1 && searchItems[0].position === 'only');
check('empty list → no header item', buildContactListItems([], { sort: 'name', header: 'H', letters: true, now }).length === 0);

// ── Row model ──
const layla = contactItems.find((i) => i.key === 'u_layla');
const omar = contactItems.find((i) => i.key === 'u_omar');
check('online status text', layla?.kind === 'contact' && layla.model.status === 'متصل' && layla.model.isOnline);
check('last seen status text', omar?.kind === 'contact' && omar.model.status === 'آخر ظهور الساعة 2:35 م', omar?.kind === 'contact' ? omar.model.status : '');

// ── Search ──
const ids = (q: string) => searchContacts(data.users, q).map((u) => u.id).sort().join();
check('Arabic, alef maqsura folded (ليلي → ليلى)', ids('ليلي') === 'u_layla');
check('English, case-insensitive', ids('EMMA') === 'u_emma');
check('@username', ids('@dan_') === 'u_daniel');
check('phone digits (3+)', ids('0109') === 'u_emma');
check('two digits do not match phones', ids('01') === '');
check('last name', ids('حداد') === 'u_layla');
check('no match', ids('zzzz') === '');
check('non-contacts not found', ids('Lucas') === '');
check('blank query → everyone', searchContacts(data.users, '   ').length === 12);

// ── Open a contact's chat (store) ──
await new Promise<void>((resolve) => {
  if (useChatStore.persist.hasHydrated()) resolve();
  else useChatStore.persist.onFinishHydration(() => resolve());
});
const st = () => useChatStore.getState();
const withoutChat = selectContactsWithoutChat();
check('some contacts have no chat yet', withoutChat.length > 0, withoutChat.join());
const target = withoutChat[0];
const existing = findPrivateChat(st().chats, 'u_layla');
check('existing chat reused', st().getOrCreatePrivateChat('u_layla') === existing?.id);
const created = st().getOrCreatePrivateChat(target);
check('new chat created for a contact without one', typeof created === 'string' && st().chats[created!]?.type === 'private');
check('second open reuses it', st().getOrCreatePrivateChat(target) === created);
const rowsAfterOpen = selectChatList(st().chats, false, st().messagesByChat);
check('unused empty chat hidden from the chat list', !rowsAfterOpen.some((c) => c.id === created));
check('…but kept in the store', st().chats[created!] !== undefined && isHiddenEmptyChat(st().chats[created!], st().messagesByChat));
check('Saved Messages never hidden', !isHiddenEmptyChat(st().chats.c_saved, { c_saved: [] }));
st().updateChat(created!, { draftMessage: 'مسودة' });
check('a draft makes it visible', selectChatList(st().chats, false, st().messagesByChat).some((c) => c.id === created));
st().updateChat(created!, { draftMessage: undefined });
st().sendMessage(created!, 'مرحبًا!');
const rowsAfterSend = selectChatList(st().chats, false, st().messagesByChat);
check('after the first message it is listed', rowsAfterSend.some((c) => c.id === created));
check('…and sorted first among unpinned chats', rowsAfterSend.find((c) => !c.isPinned)?.id === created);
check('selectChatList without messages keeps old behavior', selectChatList(st().chats).length === Object.values(st().chats).filter((c) => !c.isArchived).length);

function selectContactsWithoutChat(): string[] {
  return searchContacts(st().users, '').filter((u) => !findPrivateChat(st().chats, u.id)).map((u) => u.id);
}

// Card items overlap by one physical pixel so no seam of the grouped background shows (device QA).
const px = 1 / 2.8125;
const mid = cardItemSpacing('middle', px);
check('card seam: middle item overlaps the next by one pixel, layout unchanged', mid.marginBottom === -px && mid.paddingBottom === px && mid.paddingTop === 0);
const first = cardItemSpacing('first', px);
check('card seam: first item keeps its top inset and overlaps below', first.paddingTop === 6 && first.marginBottom === -px);
const last = cardItemSpacing('last', px);
check('card seam: last item has its bottom inset and no overlap', last.paddingBottom === 6 && last.marginBottom === 0);
const only = cardItemSpacing('only', px);
check('card seam: single item has both insets, no overlap', only.paddingTop === 6 && only.paddingBottom === 6 && only.marginBottom === 0);

// Avatar keeps one element tree whether or not the online dot shows (device QA: selected online contacts
// in New Group turned square). The suites do not render, so this guards the source.
const avatarSrc = fs.readFileSync(path.join(ROOT, 'src/components/avatar.tsx'), 'utf8');
check('avatar: no early return without the wrapper', !/if \(!online\) return circle;/.test(avatarSrc));
check('avatar: dot toggled inside a stable wrapper', /\{online \? <OnlineDot .* : null\}/.test(avatarSrc));

console.log(`CONTACTS: ${pass} passed, ${failures.length} failed`);
for (const f of failures) console.log('  FAIL', f);
process.exit(failures.length ? 1 : 0);
