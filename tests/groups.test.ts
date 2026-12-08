// Groups 4–5 (screens 12–18): chat factory (new group/channel, reactions), New Group selection model,
// Group/Channel Information models, conversation header/bottom per chat type, group sender names and
// channel views/reactions in the message list.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createSeedData } from '@/data/seed';
import { buildConversationHeader, bottomMode, groupSenderLookup, onlineMemberCount } from '@/screens/chat/conversation-model';
import { buildMessageItems, formatViews, QUICK_REACTIONS, reactionButtons, type MessageItem } from '@/screens/chat/message-list-model';
import { canContinue, canCreate, parseMembers, serializeMembers, toggleSelected } from '@/screens/new-group/new-group-model';
import { buildChannelInfo } from '@/screens/profile/channel-info-model';
import { buildGroupInfo, roleOf } from '@/screens/profile/group-info-model';
import { buildNewChannel, buildNewGroup, channelUsername, cleanTitle, TITLE_MAX, toggleReaction } from '@/store/chat-factory';
import { ME_ID, type ChannelChat, type GroupChat } from '@/types/models';
import { LRI, PDI, RLM } from '@/utils/rtl';

let pass = 0;
const failures: string[] = [];
const check = (n: string, ok: boolean, d = '') => (ok ? pass++ : failures.push(`${n}${d ? ' — ' + d : ''}`));
const now = new Date(2026, 11, 4, 15, 0);
const data = createSeedData(now);
const msgs = (items: ReturnType<typeof buildMessageItems>) => items.filter((i): i is MessageItem => i.kind === 'message');

// ── Factory ──
check('cleanTitle trims and collapses', cleanTitle('  رحلة   الربيع  ') === 'رحلة الربيع' && cleanTitle(' \n ') === '');
check('cleanTitle caps length', cleanTitle('x'.repeat(300)).length === TITLE_MAX);
const g = buildNewGroup(' فريق  جديد ', ['u_layla', 'u_layla', 'nobody', ME_ID, 'u_omar'], data.users, 'g_x', 'm_x', now);
check('group: members = me + valid unique picks in order', g?.group.memberIds.join() === 'me,u_layla,u_omar');
check('group: me owner and sole admin', g?.group.ownerId === ME_ID && g.group.adminIds.join() === ME_ID);
check('group: entered name kept (clean)', g?.chat.title === 'فريق جديد' && g.chat.type === 'group');
check('group: service message names the group', g?.message.type === 'service' && g.message.text.includes('«فريق جديد»'));
check('group: empty name or no members → null', buildNewGroup('', ['u_layla'], data.users, 'a', 'b', now) === null && buildNewGroup('x', ['nobody', ME_ID], data.users, 'a', 'b', now) === null);
const c = buildNewChannel('My Notes', '  وصف القناة  ', 'ch_abc123', 'm_y', now);
check('channel: name, trimmed description, me owner, 1 subscriber', c?.chat.title === 'My Notes' && c.channel.description === 'وصف القناة' && c.channel.ownerId === ME_ID && c.channel.adminIds.includes(ME_ID) && c.channel.subscriberCount === 1);
check('channel: blank description omitted', buildNewChannel('A b c', '   ', 'ch_1', 'm', now)?.channel.description === undefined);
check('channel: empty name → null', buildNewChannel('  ', 'x', 'ch_1', 'm', now) === null);
check('channel username from Latin title', channelUsername('My Notes!', 'ch_abc123') === 'my_notes_c123');
check('channel username for Arabic title', channelUsername('قناتي', 'ch_abc123') === 'channel_c123');

// Reactions: one per user
let r = toggleReaction(undefined, '👍');
check('first reaction', r.length === 1 && r[0].count === 1 && r[0].mine);
r = toggleReaction(r, '👍');
check('tap again removes (and drops empty)', r.length === 0);
r = toggleReaction([{ emoji: '❤️', count: 5, mine: false }, { emoji: '👍', count: 2, mine: true }], '❤️');
check('switching moves my reaction', r.find((x) => x.emoji === '❤️')?.count === 6 && r.find((x) => x.emoji === '❤️')?.mine === true && r.find((x) => x.emoji === '👍')?.count === 1 && !r.find((x) => x.emoji === '👍')?.mine);
check('others’ counts untouched', toggleReaction([{ emoji: '🔥', count: 3, mine: false }], '👍').find((x) => x.emoji === '🔥')?.count === 3);

// ── New Group selection (14–15) ──
let sel = toggleSelected([], 'u_layla');
sel = toggleSelected(sel, 'u_omar');
check('select keeps tap order', sel.join() === 'u_layla,u_omar');
check('tap again deselects', toggleSelected(sel, 'u_layla').join() === 'u_omar');
check('Next needs ≥1 member', !canContinue([]) && canContinue(['u_layla']));
check('Create needs name and members', !canCreate(' ', sel) && !canCreate('x', []) && canCreate('x', sel));
check('members param round trip', parseMembers(serializeMembers(sel), data.users).join() === sel.join());
check('param drops me, unknown, duplicates, empty', parseMembers('me,u_layla,,nope,u_layla', data.users).join() === 'u_layla' && parseMembers(undefined, data.users).length === 0);

// ── Group conversation (12) ──
const design = data.chats.g_design as GroupChat;
const header = buildConversationHeader(design, data, now);
const memberCount = data.groups.g_design.memberIds.length;
check('group header: members + online', header.subtitle?.startsWith(`${memberCount} أعضاء`) === true && header.subtitle.includes(`${onlineMemberCount(data.groups.g_design.memberIds, data.users)} متصل`), header.subtitle);
check('group header avatar = group photo', header.avatarUri === 'asset:avatar/design-desk' && header.avatarId === 'g_design');
const items = msgs(buildMessageItems(data.messagesByChat.g_design, now, { senderOf: groupSenderLookup(design, data.users) }));
const incoming = items.filter((m) => !m.isOutgoing);
check('group: every incoming message has a sender', incoming.length > 0 && incoming.every((m) => m.sender !== undefined));
check('group: outgoing has no sender', items.filter((m) => m.isOutgoing).every((m) => m.sender === undefined && !m.showAvatar));
check('group: name on run start, avatar on run end', incoming.every((m) => m.showSenderName === m.isRunStart && m.showAvatar === m.isRunEnd));
check('group: distinct name colors for different senders', new Set(incoming.map((m) => m.sender!.color)).size >= 3);
check('private chat: no senders', msgs(buildMessageItems(data.messagesByChat.c_layla, now, { senderOf: groupSenderLookup(data.chats.c_layla, data.users) })).every((m) => !m.sender));
check('group bottom: composer for a member', bottomMode(design, data) === 'composer');
check('group bottom: notice when not a member', bottomMode(design, { ...data, groups: { ...data.groups, g_design: { ...data.groups.g_design, memberIds: ['u_layla'] } } }) === 'not-member');

// ── Group information (13) ──
const gi = buildGroupInfo(design, data.groups.g_design, data.users, { name: 'سارة الخطيب' }, { you: 'أنت' }, now);
check('group info: all members listed once', gi.members.length === memberCount && new Set(gi.members.map((m) => m.id)).size === memberCount);
check('group info: me first', gi.members[0].isMe && gi.members[0].status === 'أنت');
check('group info: sample owner and admin identified', gi.members.find((m) => m.id === 'u_layla')?.role === 'owner' && gi.members.find((m) => m.isMe)?.role === 'admin');
check('group info: online members before offline', (() => { const rest = gi.members.slice(1); const firstOff = rest.findIndex((m) => !m.online); return firstOff === -1 || rest.slice(firstOff).every((m) => !m.online); })());
check('group info: description with RLM', gi.description?.startsWith(RLM) === true);
check('group info: count line', gi.subtitle === `${memberCount} أعضاء`);
check('roleOf member', roleOf(data.groups.g_design, 'u_omar') === 'member');
const grad = buildGroupInfo(data.chats.g_grad as GroupChat, data.groups.g_grad, data.users, { name: 'سارة' }, { you: 'أنت' }, now);
check('group title year range isolated', grad.title.includes(`${LRI}2026-2027${PDI}`));

// ── Channel feed (16) ──
const tech = data.chats.ch_tech as ChannelChat;
const techHeader = buildConversationHeader(tech, data, now);
check('channel header: subscribers plural', techHeader.subtitle === `${data.channels.ch_tech.subscriberCount} مشتركًا` || techHeader.subtitle?.includes('مشترك') === true, techHeader.subtitle);
const posts = msgs(buildMessageItems(data.messagesByChat.ch_tech, now, { channel: true }));
check('channel: posts drawn incoming, no ticks, no senders', posts.every((p) => !p.isOutgoing && p.ticks === null && !p.sender));
check('channel: every post has views', posts.every((p) => typeof p.views === 'string'));
check('channel: has text post and image post', posts.some((p) => p.image) && posts.some((p) => p.body && !p.image));
check('channel: reaction buttons on every post, quick set included', posts.every((p) => QUICK_REACTIONS.every((e) => p.reactions?.some((x) => x.emoji === e))));
const photoPost = posts.find((p) => p.image)!;
check('channel: seeded reaction counts shown first', photoPost.reactions?.[0].emoji === '❤️' && photoPost.reactions[0].count === 86);
check('reactionButtons: no duplicates, zero counts dropped', reactionButtons([{ emoji: '👍', count: 0, mine: false }, { emoji: '😂', count: 2, mine: false }]).map((x) => x.emoji).join() === '😂,👍,❤️,🔥,🎉');
check('formatViews', formatViews(950) === '950' && formatViews(1712) === '1.7K' && formatViews(38410) === '38.4K' && formatViews(123_456) === '123K' && formatViews(1_250_000) === '1.3M');
check('reader of a channel gets the mute bar', bottomMode(tech, data) === 'channel-mute');
const mine = buildNewChannel('Mine', '', 'ch_m1', 'm1', now)!;
check('owner of a channel gets the composer', bottomMode(mine.chat, { ...data, channels: { ...data.channels, ch_m1: mine.channel } }) === 'composer');

// ── Channel information (17) ──
const ci = buildChannelInfo(data.chats.ch_weather as ChannelChat, data.channels.ch_weather);
check('channel info: link isolated LTR', ci.link === `${LRI}t.me/weather_daily_demo${PDI}` && ci.plainLink === 't.me/weather_daily_demo');
check('channel info: verified, Arabic description with RLM', ci.verified && ci.description?.startsWith(RLM) === true);
check('channel info: subscribers line', ci.subtitle.includes('38410'));
const created = buildChannelInfo(mine.chat, mine.channel);
check('new channel info: no description, owner', created.description === undefined && created.amOwner && created.subtitle === 'مشترك واحد');

// Select Members: chips are tappable while the search keyboard is open (device QA 2026-12-05: the first
// tap on a chip only closed the keyboard, while member rows worked at once).
const selectSrc = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src/screens/new-group/select-members-screen.tsx'), 'utf8');
const chipsScroll = /<ScrollView horizontal[^>]*>/.exec(selectSrc)?.[0] ?? '';
check('select members: chips ScrollView keeps taps with the keyboard open', chipsScroll.includes('keyboardShouldPersistTaps="handled"'), chipsScroll);

console.log(`GROUPS: ${pass} passed, ${failures.length} failed`);
for (const f of failures) console.log('  FAIL', f);
process.exit(failures.length ? 1 : 0);
