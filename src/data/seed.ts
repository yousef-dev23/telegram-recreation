/**
 * Fictional seed data. Every person, number, username and message here is
 * invented. Phone numbers use the reserved fictional range +1 202 555 0100–0199.
 *
 * Timestamps are generated relative to `now`, so "today / yesterday" stay realistic whenever the
 * data is seeded or reset. Unread counts and `updatedAt` are derived from the messages, never typed
 * by hand, so they cannot drift from them.
 */
import {
  ME_ID,
  SYSTEM_SENDER_ID,
  type Chat,
  type ChatData,
  type ChannelInfo,
  type GroupInfo,
  type ID,
  type Media,
  type Message,
  type MessageStatus,
  type User,
} from '@/types/models';

import { isUnread } from '@/store/chat-selectors';

const MIN = 60_000;

// ── Users ────────────────────────────────────────────────────────────────────

type UserSeed = Omit<User, 'lastSeenAt'> & { lastSeenMinutesAgo: number | null };

const USER_SEEDS: UserSeed[] = [
  { id: 'u_layla', firstName: 'ليلى', lastName: 'حداد', username: 'layla_haddad', phoneNumber: '+1 202 555 0101', avatar: 'asset:avatar/raspberries', bio: 'مصممة واجهات · أحب القهوة والخطوط العربية', isOnline: true, lastSeenMinutesAgo: 0, isContact: true },
  { id: 'u_omar', firstName: 'عمر', lastName: 'الشامي', username: 'omar_shami', phoneNumber: '+1 202 555 0102', avatar: 'asset:avatar/bear', isOnline: false, lastSeenMinutesAgo: 25, isContact: true },
  { id: 'u_nour', firstName: 'نور', lastName: 'الهدى', phoneNumber: '+1 202 555 0103', isOnline: false, lastSeenMinutesAgo: 10, isContact: true },
  { id: 'u_karim', firstName: 'كريم', lastName: 'منصور', username: 'karim_m', phoneNumber: '+1 202 555 0104', isOnline: false, lastSeenMinutesAgo: 3 * 24 * 60, isContact: true },
  { id: 'u_yara', firstName: 'يارا', lastName: 'سليمان', phoneNumber: '+1 202 555 0105', isOnline: false, lastSeenMinutesAgo: null, isContact: true },
  { id: 'u_tariq', firstName: 'طارق', lastName: 'عيسى', username: 'tariq_essa', phoneNumber: '+1 202 555 0106', isOnline: false, lastSeenMinutesAgo: 26 * 60, isContact: true },
  { id: 'u_dina', firstName: 'دينا', lastName: 'فارس', phoneNumber: '+1 202 555 0107', isOnline: true, lastSeenMinutesAgo: 0, isContact: true },
  { id: 'u_rami', firstName: 'رامي', lastName: 'جابر', username: 'rami_jaber', phoneNumber: '+1 202 555 0108', bio: 'نشرة الطقس اليومية', isOnline: true, lastSeenMinutesAgo: 0, isContact: true },
  { id: 'u_emma', firstName: 'Emma', lastName: 'Clarke', username: 'emma_clarke', phoneNumber: '+1 202 555 0109', avatar: 'asset:avatar/highland-cow', bio: 'Product designer. Coffee first.', isOnline: true, lastSeenMinutesAgo: 0, isContact: true },
  { id: 'u_daniel', firstName: 'Daniel', lastName: 'Brooks', username: 'dan_brooks', phoneNumber: '+1 202 555 0110', isOnline: false, lastSeenMinutesAgo: 2 * 60, isContact: true },
  { id: 'u_mia', firstName: 'Mia', lastName: 'Fischer', phoneNumber: '+1 202 555 0111', isOnline: false, lastSeenMinutesAgo: 9 * 24 * 60, isContact: true },
  { id: 'u_aisha', firstName: 'Aisha', lastName: 'Rahman', username: 'aisha_r', phoneNumber: '+1 202 555 0112', isOnline: false, lastSeenMinutesAgo: 50, isContact: true },
  // Not in the contact list: a group member and a channel admin.
  { id: 'u_huda', firstName: 'هدى', lastName: 'ناصر', phoneNumber: '+1 202 555 0113', isOnline: false, lastSeenMinutesAgo: null, isContact: false },
  { id: 'u_lucas', firstName: 'Lucas', lastName: 'Moreau', username: 'lucas_moreau', phoneNumber: '+1 202 555 0114', isOnline: false, lastSeenMinutesAgo: 5 * 60, isContact: false },
];

// ── Message scripts ──────────────────────────────────────────────────────────

/** One scripted message. `ago` = minutes before `now`. Status defaults to `read`. */
type Line = {
  ago: number;
  from: ID;
  text?: string;
  status?: MessageStatus;
  file?: { name: string; size: number };
  /** Bundled sample photo key (assets/images/media/<key>.jpg, see src/data/assets.ts). */
  image?: string;
  views?: number;
  /** Channel post reactions: emoji → count (none of them mine). */
  reactions?: Record<string, number>;
  service?: boolean;
};

/** `Omit` that keeps each union member's own keys (plain Omit on a union keeps only the shared ones). */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type ChatSeed = {
  chat: DistributiveOmit<Chat, 'updatedAt' | 'unreadCount' | 'isPinned' | 'isMuted' | 'isArchived'> &
    Partial<Pick<Chat, 'isPinned' | 'isMuted' | 'isArchived'>>;
  lines: Line[];
  group?: Omit<GroupInfo, 'chatId'>;
  channel?: Omit<ChannelInfo, 'chatId'>;
};

const CHAT_SEEDS: ChatSeed[] = [
  {
    chat: { id: 'c_saved', type: 'private', peerId: ME_ID, title: 'الرسائل المحفوظة', isPinned: true },
    lines: [
      { ago: 3 * 24 * 60, from: ME_ID, image: 'tea-pot', text: 'وصفة الشاي بالنعناع' },
      { ago: 2 * 24 * 60, from: ME_ID, text: 'قائمة المهام: شراء القهوة ☕ ومراجعة العرض التقديمي' },
      { ago: 25 * 60, from: ME_ID, text: 'دليل الألوان: https://example.com/design-guide' },
      { ago: 5 * 60, from: ME_ID, text: 'فكرة: إضافة وضع ليلي لتطبيق المشروع 🌙' },
    ],
  },
  {
    chat: { id: 'c_layla', type: 'private', peerId: 'u_layla', title: 'ليلى حداد', isPinned: true },
    lines: [
      { ago: 2 * 24 * 60 + 120, from: 'u_layla', image: 'coast-forest', text: 'من رحلة نهاية الأسبوع 🌲' },
      { ago: 2 * 24 * 60 + 118, from: 'u_layla', image: 'canal-town' },
      { ago: 2 * 24 * 60 + 117, from: 'u_layla', image: 'pelican-pier' },
      { ago: 2 * 24 * 60 + 100, from: ME_ID, text: 'صور رائعة! أين التقطتِها؟' },
      { ago: 2 * 24 * 60 + 90, from: 'u_layla', text: 'هذا دليل الرحلة: https://example.com/trip-guide' },
      { ago: 26 * 60, from: ME_ID, image: 'coffee-cup', text: 'قهوة الصباح ☕' },
      { ago: 26 * 60 - 3, from: 'u_layla', text: 'لوحة الألوان التي تحدثنا عنها: https://example.org/palette' },
      { ago: 26 * 60 - 4, from: 'u_layla', file: { name: 'design-notes.pdf', size: 845_000 } },
      { ago: 26 * 60 - 20, from: ME_ID, image: 'snowy-mountains', text: 'وهذه من رحلتي العام الماضي' },
      { ago: 180, from: 'u_layla', text: 'صباح الخير! هل راجعتِ التصميم الجديد؟' },
      { ago: 175, from: ME_ID, text: 'صباح النور ☀️ نعم، يبدو رائعًا' },
      { ago: 170, from: ME_ID, text: 'عندي ملاحظتان صغيرتان على الألوان' },
      { ago: 20, from: 'u_layla', text: 'ممتاز، أرسليهما لي', status: 'delivered' },
      { ago: 8, from: 'u_layla', text: 'وبالمناسبة، الاجتماع الساعة 4 اليوم 👍', status: 'delivered' },
    ],
  },
  {
    chat: { id: 'g_design', type: 'group', title: 'فريق التصميم', avatar: 'asset:avatar/design-desk' },
    group: {
      description: 'مجموعة فريق التصميم لمشاركة الأفكار والملفات ومواعيد المراجعة.',
      ownerId: 'u_layla',
      adminIds: ['u_layla', ME_ID],
      memberIds: [ME_ID, 'u_layla', 'u_omar', 'u_nour', 'u_emma', 'u_daniel', 'u_huda', 'u_rami'],
    },
    lines: [
      { ago: 7 * 24 * 60, from: SYSTEM_SENDER_ID, service: true, text: 'أنشأت ليلى حداد المجموعة «فريق التصميم»' },
      { ago: 3 * 24 * 60, from: 'u_omar', image: 'pink-flowers', text: 'Color inspiration for the new icons' },
      { ago: 3 * 24 * 60 - 5, from: 'u_layla', image: 'green-hills' },
      { ago: 2 * 24 * 60, from: 'u_emma', image: 'salad-bowl', text: 'Team lunch 🥗' },
      { ago: 240, from: 'u_omar', text: 'رفعت النسخة الجديدة من الأيقونات على المجلد المشترك' },
      { ago: 235, from: 'u_emma', text: 'Looks great! Can we try a darker blue for the header?' },
      { ago: 230, from: ME_ID, text: 'سأجرب ذلك وأرسل لكم لقطة شاشة' },
      { ago: 45, from: 'u_daniel', text: 'Reminder: design review tomorrow at 10:00', status: 'delivered' },
      { ago: 20, from: 'u_rami', text: 'هل يمكن نقل الموعد إلى 11؟', status: 'delivered' },
      { ago: 12, from: 'u_emma', text: 'موافقة، الساعة 11 أنسب للجميع', status: 'delivered' },
    ],
  },
  {
    chat: { id: 'ch_tech', type: 'channel', title: 'Tech Digest', isMuted: true, avatar: 'asset:avatar/laptop-desk' },
    channel: {
      description: 'Weekly notes on mobile development, React Native and Expo. A fictional demo channel.',
      username: 'tech_digest_demo',
      subscriberCount: 1248,
      ownerId: 'u_lucas',
      adminIds: ['u_lucas'],
    },
    lines: [
      { ago: 3 * 24 * 60, from: 'u_lucas', text: 'Welcome to Tech Digest — weekly notes on mobile development.', views: 2104 },
      { ago: 2 * 24 * 60, from: 'u_lucas', text: 'React Native 0.88: the New Architecture is now the only architecture.', views: 1870 },
      { ago: 30 * 60, from: 'u_lucas', image: 'vintage-camera', text: 'Photo of the week: an old rangefinder from a reader’s collection.', views: 1712, reactions: { '❤️': 86, '🔥': 31 } },
      { ago: 23 * 60, from: 'u_lucas', text: 'Tip: use FlatList for long lists and keep row components light.', views: 1650, status: 'delivered', reactions: { '👍': 124, '🎉': 9 } },
      { ago: 10 * 60, from: 'u_lucas', text: 'Expo SDK 58 updates the Router APIs. Read the changelog before upgrading.', views: 1320, status: 'delivered' },
      { ago: 5 * 60, from: 'u_lucas', text: 'Slides from this week’s talk', file: { name: 'rn-performance-slides.pdf', size: 2_457_600 }, views: 980, status: 'delivered' },
      { ago: 90, from: 'u_lucas', text: 'Next week: animations or testing? Reply in the comments.', views: 640, status: 'delivered' },
      { ago: 25, from: 'u_lucas', text: 'نصيحة اليوم: اختبر تطبيقك دائمًا على جهاز حقيقي.', views: 410, status: 'delivered' },
    ],
  },
  {
    chat: { id: 'c_omar', type: 'private', peerId: 'u_omar', title: 'عمر الشامي' },
    lines: [
      { ago: 26 * 60, from: 'u_omar', text: 'هل أرسلتِ ملف العرض؟' },
      { ago: 26 * 60 - 10, from: ME_ID, text: 'سأرسله صباحًا' },
      { ago: 95, from: ME_ID, file: { name: 'عرض_المشروع.pdf', size: 1_258_291 } },
      { ago: 92, from: 'u_omar', text: 'وصلني، شكرًا جزيلًا 🙏' },
      { ago: 90, from: ME_ID, text: 'العفو!' },
    ],
  },
  {
    chat: { id: 'c_emma', type: 'private', peerId: 'u_emma', title: 'Emma Clarke' },
    lines: [
      { ago: 3 * 24 * 60, from: 'u_emma', image: 'puppies-grass', text: 'Meet Max and Bella, our new office dogs! 🐶' },
      { ago: 400, from: 'u_emma', text: 'Hi Sara! Are you joining the workshop on Saturday?' },
      { ago: 390, from: ME_ID, text: 'Yes! I’ll bring the prototype.' },
      { ago: 60, from: ME_ID, text: 'Can you share the agenda?', status: 'delivered' },
    ],
  },
  {
    // The title holds a year range on purpose: RTL validation item V4 (ltrIsolate on ranges).
    chat: { id: 'g_grad', type: 'group', title: 'بحث التخرج 2026-2027', isMuted: true, avatar: 'asset:avatar/red-coffee' },
    group: {
      description: 'تنسيق مشروع التخرج: الأقسام والمراجع ومواعيد التسليم.',
      ownerId: ME_ID,
      adminIds: [ME_ID],
      memberIds: [ME_ID, 'u_karim', 'u_yara', 'u_tariq', 'u_dina', 'u_aisha'],
    },
    lines: [
      { ago: 14 * 24 * 60, from: SYSTEM_SENDER_ID, service: true, text: 'أنشأتِ المجموعة «بحث التخرج 2026-2027»' },
      { ago: 3 * 24 * 60 + 60, from: 'u_karim', text: 'وزّعت الأقسام: المقدمة لي، والمنهجية ليارا' },
      { ago: 3 * 24 * 60 + 40, from: 'u_yara', text: 'تمام، سأبدأ اليوم' },
      { ago: 2 * 24 * 60 + 70, from: 'u_aisha', text: 'I added the references to the shared doc.' },
      { ago: 24 * 60 + 10, from: ME_ID, text: 'ممتاز! لنراجع كل شيء يوم الأحد' },
      { ago: 21 * 60, from: 'u_tariq', text: 'الموعد النهائي للتسليم 15 مايو 2027' },
    ],
  },
  {
    chat: { id: 'ch_weather', type: 'channel', title: 'نشرة الطقس', isVerified: true, avatar: 'asset:avatar/waterfall' },
    channel: {
      description: 'توقعات الطقس اليومية والتنبيهات. قناة تجريبية خيالية.',
      username: 'weather_daily_demo',
      subscriberCount: 38410,
      ownerId: 'u_rami',
      adminIds: ['u_rami'],
    },
    lines: [
      { ago: 25 * 60, from: 'u_rami', text: 'توقعات الغد: غائم جزئيًا، العظمى 18° والصغرى 9°', views: 12480, reactions: { '👍': 412, '❤️': 97 } },
      { ago: 20 * 60, from: 'u_rami', image: 'sunset-field', text: 'غروب الأمس كما أرسله أحد المتابعين 🌅', views: 10950, reactions: { '❤️': 803, '🔥': 64 } },
      { ago: 70, from: 'u_rami', text: 'تنبيه: أمطار متوقعة مساء اليوم، لا تنسوا المظلة ☔', views: 9312, status: 'delivered' },
    ],
  },
  {
    chat: { id: 'c_daniel', type: 'private', peerId: 'u_daniel', title: 'Daniel Brooks' },
    lines: [
      { ago: 200, from: 'u_daniel', text: 'Thanks for the feedback on the onboarding flow.' },
      { ago: 150, from: ME_ID, text: 'Anytime. I’ll send the updated screens tonight.', status: 'sent' },
    ],
  },
  {
    chat: { id: 'c_tariq', type: 'private', peerId: 'u_tariq', title: 'طارق عيسى' },
    lines: [
      { ago: 28 * 60, from: 'u_tariq', text: 'أرسلت لك جدول المحاضرات' },
      { ago: 28 * 60 - 1, from: 'u_tariq', file: { name: 'جدول_الفصل_الثاني.pdf', size: 364_544 } },
      { ago: 28 * 60 - 10, from: ME_ID, text: 'وصل، شكرًا' },
    ],
  },
  {
    chat: { id: 'c_yara', type: 'private', peerId: 'u_yara', title: 'يارا سليمان', draftMessage: 'سأرسل الملف مساءً' },
    lines: [
      { ago: 2 * 24 * 60, from: 'u_yara', text: 'هل تحتاجين المساعدة في القسم الثالث؟' },
      { ago: 2 * 24 * 60 - 10, from: ME_ID, text: 'ربما لاحقًا، سأخبرك' },
    ],
  },
  {
    chat: { id: 'c_karim', type: 'private', peerId: 'u_karim', title: 'كريم منصور', isArchived: true },
    lines: [
      { ago: 3 * 24 * 60 + 300, from: 'u_karim', text: 'شكرًا على المساعدة في المشروع!' },
      { ago: 3 * 24 * 60 + 290, from: ME_ID, text: 'بكل سرور 😊' },
    ],
  },
  {
    chat: { id: 'c_mia', type: 'private', peerId: 'u_mia', title: 'Mia Fischer', isArchived: true, isMuted: true },
    lines: [
      { ago: 12 * 24 * 60, from: 'u_mia', text: 'Happy birthday! 🎉' },
      { ago: 12 * 24 * 60 - 10, from: ME_ID, text: 'Thank you so much, Mia! 💐' },
    ],
  },
];

/** Pixel sizes of the bundled sample photos (portrait ones differ from the 1080×720 default). */
const IMAGE_SIZES: Record<string, { width: number; height: number }> = { 'puppies-grass': { width: 810, height: 1080 } };

// ── Builder ──────────────────────────────────────────────────────────────────

function buildMessages(chatId: ID, lines: Line[], now: number): Message[] {
  return lines.map((line, i): Message => {
    const base = {
      id: `m_${chatId}_${String(i + 1).padStart(2, '0')}`,
      chatId,
      createdAt: new Date(now - line.ago * MIN).toISOString(),
      status: line.status ?? 'read',
      isOutgoing: line.from === ME_ID,
      ...(line.views !== undefined ? { views: line.views } : {}),
      ...(line.reactions ? { reactions: Object.entries(line.reactions).map(([emoji, count]) => ({ emoji, count, mine: false })) } : {}),
    };
    if (line.service) {
      return { ...base, type: 'service', senderId: SYSTEM_SENDER_ID, text: line.text ?? '' };
    }
    if (line.image) {
      const size = IMAGE_SIZES[line.image] ?? { width: 1080, height: 720 };
      const media: Media = { id: `media_${chatId}_${i + 1}`, type: 'image', uri: `asset:media/${line.image}`, ...size };
      return { ...base, type: 'image', senderId: line.from, media, ...(line.text ? { text: line.text } : {}) };
    }
    if (line.file) {
      const media: Media = {
        id: `media_${chatId}_${i + 1}`,
        type: 'file',
        uri: `local://files/${line.file.name}`,
        fileName: line.file.name,
        fileSize: line.file.size,
      };
      return { ...base, type: 'file', senderId: line.from, media, ...(line.text ? { text: line.text } : {}) };
    }
    return { ...base, type: 'text', senderId: line.from, text: line.text ?? '' };
  });
}

/** Builds the full fictional data set. Pure: the same `now` always produces the same data. */
export function createSeedData(now: Date = new Date()): ChatData {
  const t = now.getTime();

  const users: ChatData['users'] = {};
  for (const { lastSeenMinutesAgo, ...user } of USER_SEEDS) {
    users[user.id] = {
      ...user,
      lastSeenAt: lastSeenMinutesAgo === null ? null : new Date(t - lastSeenMinutesAgo * MIN).toISOString(),
    };
  }

  const chats: ChatData['chats'] = {};
  const messagesByChat: ChatData['messagesByChat'] = {};
  const groups: ChatData['groups'] = {};
  const channels: ChatData['channels'] = {};

  for (const seed of CHAT_SEEDS) {
    const messages = buildMessages(seed.chat.id, seed.lines, t);
    const last = messages[messages.length - 1];
    const chat: Chat = {
      isPinned: false,
      isMuted: false,
      isArchived: false,
      ...seed.chat,
      updatedAt: last ? last.createdAt : now.toISOString(),
      unreadCount: messages.filter(isUnread).length,
    };
    chats[seed.chat.id] = chat;
    messagesByChat[seed.chat.id] = messages;
    if (seed.group) groups[seed.chat.id] = { chatId: seed.chat.id, ...seed.group };
    if (seed.channel) channels[seed.chat.id] = { chatId: seed.chat.id, ...seed.channel };
  }

  return { users, chats, messagesByChat, groups, channels };
}
