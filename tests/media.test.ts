// Group 3 (screens 9–11): shared media derived from messages, viewer paging, contact profile model,
// bundled sample assets, photo bubble sizing and the v1 → v2 chat-data migration.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createSeedData } from '@/data/seed';
import { photoSize } from '@/screens/chat/message-list-model';
import { buildViewerPages, initialViewerIndex, stepViewerIndex } from '@/screens/media/viewer-model';
import { buildContactProfile } from '@/screens/profile/contact-profile-model';
import { chatAvatarUri, isHiddenEmptyChat } from '@/store/chat-selectors';
import { migrateChatData } from '@/store/chat-store';
import { extractLinks, linkDomain, selectChatMedia, viewerPhotos } from '@/store/media-selectors';
import { ME_ID, type Message } from '@/types/models';
import { LRI, PDI, RLM } from '@/utils/rtl';

let pass = 0;
const failures: string[] = [];
const check = (n: string, ok: boolean, d = '') => (ok ? pass++ : failures.push(`${n}${d ? ' — ' + d : ''}`));
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const now = new Date(2026, 11, 4, 15, 0);
const data = createSeedData(now);
const labels = { mobile: 'جوال', username: 'اسم المستخدم', bio: 'نبذة' };

// ── Shared media (screen 10) ──
const layla = selectChatMedia(data.messagesByChat, 'c_layla');
check('Layla: 5 photos, 1 file, 2 links', layla.photos.length === 5 && layla.files.length === 1 && layla.links.length === 2, `${layla.photos.length}/${layla.files.length}/${layla.links.length}`);
check('photos newest first', layla.photos.every((p, i, a) => i === 0 || a[i - 1].createdAt >= p.createdAt));
check('photo entries point at their messages', layla.photos.every((p) => data.messagesByChat.c_layla.some((m) => m.id === p.messageId && m.type === 'image')));
check('captions kept, captionless photos have none', layla.photos.filter((p) => p.caption).length === 3);
check('file entry: name and size', layla.files[0].name === 'design-notes.pdf' && layla.files[0].size === 845_000);
check('link domains', layla.links.map((l) => l.domain).join() === 'example.org,example.com', layla.links.map((l) => l.domain).join());
check('links unique keys', new Set(layla.links.map((l) => l.key)).size === layla.links.length);
const empty = selectChatMedia(data.messagesByChat, 'c_daniel');
check('chat without media → all empty', empty.photos.length + empty.files.length + empty.links.length === 0);
check('unknown chat → all empty (no throw)', selectChatMedia(data.messagesByChat, 'nope').photos.length === 0);
const design = selectChatMedia(data.messagesByChat, 'g_design');
check('group media: 3 photos from 3 senders', design.photos.length === 3 && new Set(design.photos.map((p) => p.senderId)).size === 3);
check('service messages never count as links', selectChatMedia({ x: [{ id: 's', chatId: 'x', senderId: 'system', type: 'service', text: 'https://a.example', createdAt: now.toISOString(), status: 'read', isOutgoing: false }] }, 'x').links.length === 0);

check('extractLinks: trailing punctuation stripped', extractLinks('see https://example.com/a, and (https://x.example/b).').join() === 'https://example.com/a,https://x.example/b');
check('extractLinks: Arabic punctuation stripped', extractLinks('الرابط https://example.com/p؟').join() === 'https://example.com/p');
check('extractLinks: none', extractLinks('no links here').length === 0);
check('linkDomain strips www and path', linkDomain('https://www.Example.com/path?q=1') === 'example.com');

// ── Viewer (screen 11) ──
const pages = buildViewerPages(viewerPhotos(layla), data.users, 'أنت', now);
check('viewer: oldest → newest', pages.length === 5 && pages.every((p, i, a) => i === 0 || data.messagesByChat.c_layla.findIndex((m) => m.id === a[i - 1].key) < data.messagesByChat.c_layla.findIndex((m) => m.id === p.key)));
check('viewer: my photo → "أنت"', pages.filter((p) => p.sender === 'أنت').length === 2);
check('viewer: contact photo → full name', pages[0].sender === 'ليلى حداد');
check('viewer: Arabic caption gets RLM', pages[0].caption?.startsWith(RLM) === true);
check('viewer: captionless page has no caption', pages[1].caption === undefined);
check('viewer: date has day label + clock', /^2 ديسمبر \d{1,2}:\d{2} [صم]$/.test(pages[0].date), pages[0].date);
check('viewer: opens the tapped photo', initialViewerIndex(pages, pages[2].key) === 2);
check('viewer: stale id → newest', initialViewerIndex(pages, 'gone') === 4 && initialViewerIndex(pages, undefined) === 4);
check('viewer: empty → 0', initialViewerIndex([], 'x') === 0);
check('viewer: step clamps at both ends', stepViewerIndex(0, -1, 5) === 0 && stepViewerIndex(4, 1, 5) === 4 && stepViewerIndex(2, 1, 5) === 3 && stepViewerIndex(0, 1, 0) === 0);

// ── Contact profile (screen 9) ──
const lp = buildContactProfile(data.users.u_layla, data.chats.c_layla, layla, labels, now);
check('profile: title, online status', lp.plainTitle === 'ليلى حداد' && lp.online && lp.status === 'متصل');
check('profile: phone isolated LTR', lp.rows[0].key === 'phone' && lp.rows[0].value === `${LRI}+1 202 555 0101${PDI}` && lp.rows[0].label === 'جوال');
check('profile: @username isolated', lp.rows[1].value === `${LRI}@layla_haddad${PDI}`);
check('profile: Arabic bio with RLM', lp.rows[2].key === 'bio' && lp.rows[2].value.startsWith(RLM));
check('profile: media counts in tab order', lp.media.map((m) => `${m.tab}:${m.count}`).join() === 'media:5,files:1,links:2');
check('profile: avatar from user', lp.avatarUri === 'asset:avatar/raspberries');
check('profile: notifications follow the chat', lp.muted === false && buildContactProfile(data.users.u_mia, data.chats.c_mia, undefined, labels, now).muted === true);
const noChat = buildContactProfile(data.users.u_aisha, undefined, undefined, labels, now);
check('profile without chat: unmuted, zero counts', !noChat.muted && noChat.media.every((m) => m.count === 0));
const bare = buildContactProfile({ ...data.users.u_daniel, username: undefined, bio: '  ' }, undefined, undefined, labels, now);
check('profile: no username/blank bio → phone only', bare.rows.length === 1);
check('profile: English bio untouched', buildContactProfile(data.users.u_emma, undefined, undefined, labels, now).rows[2].value === 'Product designer. Coffee first.');

// ── Avatars and bundled assets ──
check('private chat avatar = peer photo', chatAvatarUri(data.chats.c_layla, data.users) === 'asset:avatar/raspberries');
check('group avatar = chat photo', chatAvatarUri(data.chats.g_design, data.users) === 'asset:avatar/design-desk');
check('Saved Messages: no photo', chatAvatarUri(data.chats.c_saved, data.users) === undefined);
const assetUris = [
  ...Object.values(data.users).map((u) => u.avatar),
  ...Object.values(data.chats).map((c) => c.avatar),
  ...Object.values(data.messagesByChat).flat().map((m) => (m.type === 'image' ? m.media.uri : undefined)),
].filter((u): u is string => !!u);
const registry = fs.readFileSync(path.join(ROOT, 'src/data/assets.ts'), 'utf8');
const missing = assetUris.filter((u) => {
  const [, kind, key] = /^asset:(media|avatar)\/(.+)$/.exec(u) ?? [];
  if (!kind) return true;
  const file = path.join(ROOT, 'assets/images', kind === 'media' ? 'media' : 'avatars', `${key}.jpg`);
  return !fs.existsSync(file) || !registry.includes(`/${kind === 'media' ? 'media' : 'avatars'}/${key}.jpg`);
});
check('every seed image exists on disk and in the registry', assetUris.length === 19 && missing.length === 0, `${assetUris.length} uris; missing: ${missing.join()}`);
const credits = fs.readFileSync(path.join(ROOT, 'assets/images/CREDITS.md'), 'utf8');
const files = [...fs.readdirSync(path.join(ROOT, 'assets/images/media')).map((f) => `media/${f}`), ...fs.readdirSync(path.join(ROOT, 'assets/images/avatars')).map((f) => `avatars/${f}`)];
check('every bundled photo is credited', files.every((f) => credits.includes(f)), files.filter((f) => !credits.includes(f)).join());
const sizes = files.map((f) => fs.statSync(path.join(ROOT, 'assets/images', f)).size);
check('photos stay small (each < 250 KB)', sizes.every((s) => s < 250_000), String(Math.max(...sizes)));

// ── Photo bubble size ──
const land = photoSize(1080, 720);
const port = photoSize(810, 1080);
check('landscape photo 260 wide, ratio kept', land.width === 260 && land.height === 173);
check('portrait photo capped at 340 high', port.height === 340 && port.width === 255);
check('panorama keeps a minimum height', photoSize(4000, 500).height === 140);

// ── seed migration (v1/v2 → v3) ──
const v1 = createSeedData(new Date(2026, 11, 1));
for (const id of Object.keys(v1.messagesByChat)) v1.messagesByChat[id] = v1.messagesByChat[id].filter((m) => m.type !== 'image');
const mine: Message = { id: 'm_lx1abc', chatId: 'c_omar', senderId: ME_ID, type: 'text', text: 'رسالتي', createdAt: new Date(2026, 11, 3).toISOString(), status: 'sent', isOutgoing: true };
v1.messagesByChat.c_omar = [...v1.messagesByChat.c_omar, mine];
v1.chats.c_omar = { ...v1.chats.c_omar, isArchived: true, draftMessage: 'مسودة' };
v1.chats.c_new = { id: 'c_new', type: 'private', peerId: 'u_aisha', title: 'عائشة', updatedAt: now.toISOString(), unreadCount: 0, isPinned: false, isMuted: false, isArchived: false };
v1.messagesByChat.c_new = [];
const migrated = migrateChatData(v1, data);
check('migration: seed photos added', selectChatMedia(migrated.messagesByChat, 'c_layla').photos.length === 5);
check('migration: my message kept once', migrated.messagesByChat.c_omar.filter((m) => m.id === mine.id).length === 1);
check('migration: messages stay sorted', migrated.messagesByChat.c_omar.every((m, i, a) => i === 0 || a[i - 1].createdAt <= m.createdAt));
check('migration: archive and draft kept', migrated.chats.c_omar.isArchived && migrated.chats.c_omar.draftMessage === 'مسودة');
check('migration: user-created chat kept (still hidden while empty)', migrated.chats.c_new?.type === 'private' && isHiddenEmptyChat(migrated.chats.c_new, migrated.messagesByChat));
check('migration: seed message ids unique', Object.values(migrated.messagesByChat).every((list) => new Set(list.map((m) => m.id)).size === list.length));
const left = createSeedData(new Date(2026, 11, 1));
delete left.chats.g_design;
delete left.messagesByChat.g_design;
delete left.groups.g_design;
const afterLeave = migrateChatData(left, data, 2);
check('migration: a seed group the user left stays deleted', !afterLeave.chats.g_design && !afterLeave.groups.g_design && !afterLeave.messagesByChat.g_design);
check('migration: other seed chats still there', Object.keys(afterLeave.chats).length === Object.keys(data.chats).length - 1);
check('migration: avatars from new seed', migrated.chats.g_design.avatar === 'asset:avatar/design-desk' && migrated.users.u_layla.avatar === 'asset:avatar/raspberries');

// Shared Media tab row must not grow (device QA 2026-12-05: it filled the screen and hid the grid).
// The suites do not render, so this guards the style in the source.
const pillTabs = fs.readFileSync(path.join(ROOT, 'src/components/pill-tabs.tsx'), 'utf8');
check('pill tabs: horizontal ScrollView has flexGrow 0', /<ScrollView horizontal[^>]*style=\{styles\.scroll\}/.test(pillTabs) && /scroll: \{ flexGrow: 0 \}/.test(pillTabs));

console.log(`MEDIA: ${pass} passed, ${failures.length} failed`);
for (const f of failures) console.log('  FAIL', f);
process.exit(failures.length ? 1 : 0);
