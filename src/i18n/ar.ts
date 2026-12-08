/**
 * Arabic UI strings. Precedence: local screenshot > official Telegram
 * translation (translations.telegram.org/ar/android) > standard Arabic.
 */
export const ar = {
  welcome: {
    title: 'تيليجرام', // Page1Title
    // Page1Message, split so the bold words can be styled.
    message: [
      { text: 'تطبيق المراسلة ' },
      { text: 'الأسرعُ', bold: true },
      { text: ' عالميًّا. إنه ' },
      { text: 'مجانيٌّ', bold: true },
      { text: ' و' },
      { text: 'آمنٌ', bold: true },
      { text: ' كذلك.' },
    ],
    start: 'بدء المراسلة', // StartMessaging
    switchToNight: 'التبديل للوضع الليلي',
    switchToDay: 'التبديل للوضع النهاري',
  },
  phone: {
    title: 'رقم هاتفك', // screenshot (overrides YourPhone)
    subtitle: 'يرجى تأكيد مفتاح بلدك وإدخال رقم هاتفك.', // StartText
    country: 'الدولة', // Country
    phoneNumber: 'رقم الهاتف', // PhoneNumber
    confirmTitle: 'هل هذا هو الرقم الصحيح؟', // screenshot
    edit: 'تعديل', // Edit
    yes: 'نعم', // screenshot
    continue: 'متابعة',
    backspace: 'حذف',
  },
  country: {
    title: 'اختيار الدولة', // ChooseCountry
    search: 'بحث',
    noResults: 'لا توجد نتائج', // NoResult
  },
  code: {
    title: 'أدخل الرمز', // SentSmsCodeTitle
    sentPrefix: 'قمنا بإرسال رسالة SMS نصية تحتوي على رمز التفعيل لرقمك ', // SentSmsCode
    sentSuffix: '.',
    wrongNumber: 'الرقم غير صحيح؟', // WrongNumber
    resend: 'إعادة إرسال الرمز', // ResendCode
    resendIn: (time: string) => `إعادة إرسال الرمز بعد ${time}`,
    invalid: 'رمز غير صحيح',
  },
  tabs: {
    chats: 'المحادثات', // FilterChats
    contacts: 'جهات الاتصال', // Contacts
    settings: 'Settings', // English in the screenshot
    profile: 'الملف الشخصي',
  },
  common: {
    back: 'رجوع',
    more: 'المزيد',
    close: 'إغلاق',
    clear: 'مسح', // Clear
    search: 'بحث', // Search
    noResults: 'لا توجد نتائج', // NoResult
    logOut: 'تسجيل الخروج',
    cancel: 'إلغاء', // Cancel
  },
  chatList: {
    brand: 'Telegram', // English in the screenshot
    search: 'البحث في المحادثات', // screenshot
    compose: 'رسالة جديدة', // NewMessageTitle
    you: 'أنت', // FromYou
    draft: 'مسودة', // Draft
    photo: 'صورة', // AttachPhoto
    video: 'فيديو', // AttachVideo
    file: 'ملف', // AttachDocument
    pinned: 'مثبتة',
    muted: 'مكتومة',
    verified: 'موثّقة',
    unread: (n: number) => `${n} غير مقروءة`,
    menu: {
      nightMode: 'النمط الليلي', // screenshot
      contacts: 'جهات الاتصال', // screenshot
      calls: 'المكالمات', // screenshot
      newGroup: 'مجموعة جديدة', // screenshot
      savedMessages: 'الرسائل المحفوظة', // screenshot
    },
  },
  contacts: {
    title: 'جهات الاتصال', // screenshot
    invite: 'دعوة الأصدقاء', // screenshot
    recentCalls: 'Recent calls', // English in the screenshot
    sortedByName: 'مرتبة حسب الاسم', // SortedByName
    sortedByLastSeen: 'مرتبة حسب تاريخ آخر ظهور', // screenshot
    sortByName: 'ترتيب حسب الاسم', // SortByName
    sortByLastSeen: 'ترتيب حسب آخر ظهور', // SortByLastSeen
    search: 'البحث في جهات الاتصال', // SearchContacts
    add: 'جهة اتصال جديدة', // screenshot (NewContact)
    emptyTitle: 'لا توجد جهات اتصال', // NoContacts
  },
  newMessage: {
    title: 'New Message', // English in the screenshot
    newGroup: 'مجموعة جديدة', // screenshot
    newChannel: 'New Channel', // English in the screenshot
    emptyTitle: 'إضافة جهات اتصال', // screenshot
    emptyText: 'ليس لديك جهات اتصال على تيليجرام حتى الآن. ما رأيك بإضافتهم؟', // screenshot
  },
  chat: {
    placeholder: 'الرسالة', // wording from the reference screenshot
    send: 'إرسال', // Send
    emoji: 'الرموز التعبيرية',
    attach: 'إرفاق', // AttachMenu
    voice: 'رسالة صوتية',
    mute: 'كتم الإشعارات', // MuteNotifications
    unmute: 'إلغاء كتم الإشعارات', // UnmuteNotifications
    pin: 'تثبيت في الأعلى', // PinToTop
    unpin: 'إلغاء التثبيت', // UnpinFromTop
    emptyTitle: 'لا توجد رسائل هنا بعد...', // NoMessages
    emptyText: 'أرسل رسالة لبدء المحادثة.',
    savedEmptyText: 'احفظ هنا الرسائل والملاحظات التي تريد الرجوع إليها.',
    scrollDown: 'الانتقال إلى أحدث الرسائل',
    statusSending: 'جارٍ الإرسال',
    statusSent: 'أُرسلت',
    statusRead: 'قُرئت',
    file: 'ملف',
    muted: 'مكتومة',
  },
  profile: {
    message: 'مراسلة', // wording from the reference screenshot
    mute: 'كتم', // wording from the reference screenshot
    unmute: 'إلغاء الكتم',
    media: 'الوسائط',
    mobile: 'جوال', // wording from the reference screenshot
    username: 'اسم المستخدم', // wording from the reference screenshot
    bio: 'نبذة', // Bio
    notifications: 'الإشعارات', // Notifications
    notificationsOn: 'مفعّلة',
    notificationsOff: 'مكتومة',
    sharedMedia: 'الوسائط المشتركة', // SharedMedia
    notFound: 'جهة الاتصال غير موجودة.',
    openProfile: 'فتح الملف الشخصي',
  },
  media: {
    title: 'الوسائط المشتركة',
    tabMedia: 'وسائط', // wording from the reference screenshot
    tabFiles: 'ملفات', // wording from the reference screenshot
    tabLinks: 'روابط', // wording from the reference screenshot
    emptyMedia: 'لا توجد صور أو مقاطع في هذه المحادثة.',
    emptyFiles: 'لا توجد ملفات في هذه المحادثة.',
    emptyLinks: 'لا توجد روابط في هذه المحادثة.',
    linkUnavailable: 'فتح الروابط غير متاح في هذا النموذج',
    photo: 'صورة',
  },
  viewer: {
    of: (i: number, n: number) => `${i} من ${n}`,
    previous: 'الصورة السابقة',
    next: 'الصورة التالية',
    you: 'أنت',
    close: 'العودة إلى المعرض',
  },
  group: {
    info: 'معلومات المجموعة',
    addMembers: 'إضافة أعضاء', // wording from the reference screenshot
    members: 'Members', // English in the reference
    leave: 'Leave', // English in the reference
    leaveTitle: 'مغادرة المجموعة',
    leaveText: (name: string) => `هل تريد مغادرة «${name}» وحذفها من المحادثات؟`,
    owner: 'المالك', // ChannelCreator
    admin: 'مشرف', // ChannelAdmin
    you: 'أنت',
    description: 'الوصف',
    notMember: 'لست عضوًا في هذه المجموعة',
    notFound: 'المجموعة غير موجودة.',
    addMembersPending: 'إضافة أعضاء غير متاحة في هذا النموذج: البيانات محلية',
    newGroup: 'مجموعة جديدة', // NewGroup
    addMembersTitle: 'إضافة أعضاء',
    searchMembers: 'من تريد إضافته؟',
    selectedCount: (n: number) => (n === 0 ? 'حتى 200000 عضو' : `${n} من 200000`),
    next: 'التالي', // Next
    namePlaceholder: 'اسم المجموعة', // EnterGroupNamePlaceholder
    setPhoto: 'تعيين صورة', // wording from the reference screenshot
    photoPending: 'اختيار صورة للمجموعة غير متاح في هذا النموذج',
    create: 'إنشاء', // Create
    nameRequired: 'أدخل اسم المجموعة',
    noContacts: 'لا توجد جهات اتصال مطابقة',
    remove: (name: string) => `إزالة ${name}`,
  },
  channel: {
    info: 'معلومات القناة',
    mute: 'كتم الإشعارات', // ChannelMute
    unmute: 'إلغاء الكتم', // ChannelUnmute
    link: 'رابط', // Link
    description: 'الوصف',
    notifications: 'الإشعارات',
    viewFeed: 'عرض المنشورات',
    notFound: 'القناة غير موجودة.',
    newChannel: 'قناة جديدة', // NewChannel
    namePlaceholder: 'اسم القناة', // EnterChannelName
    descriptionPlaceholder: 'الوصف (اختياري)', // DescriptionOptionalPlaceholder
    descriptionHint: 'يمكنك إضافة وصف اختياري لقناتك.', // DescriptionInfo
    create: 'إنشاء القناة',
    nameRequired: 'أدخل اسم القناة',
    photoPending: 'اختيار صورة للقناة غير متاح في هذا النموذج',
    owner: 'المالك',
    linkCopied: 'تم نسخ الرابط',
  },
  myProfile: {
    edit: 'تعديل البيانات', // wording from the reference screenshot
    online: 'متصل', // wording from the reference screenshot
  },
  settings: {
    sectionAccount: 'الحساب',
    sectionSettings: 'الإعدادات', // Settings
    sectionHelp: 'المساعدة', // SettingsHelp
    rows: {
      account: { title: 'الحساب', subtitle: 'الرقم، اسم المستخدم، النبذة' }, // wording from the reference screenshot
      chat: { title: 'Chat Settings', subtitle: 'Wallpaper, Night Mode, Animations' }, // screenshot: English in the reference
      privacy: { title: 'الخصوصية والأمان', subtitle: 'آخر ظهور، الأجهزة، مفاتيح المرور' }, // screenshot
      notifications: { title: 'الإشعارات', subtitle: 'الأصوات، المكالمات، الشارات' }, // screenshot
      data: { title: 'البيانات والتخزين', subtitle: 'إعدادات تنزيل الوسائط' }, // screenshot
      folders: { title: 'مجلدات المحادثات', subtitle: 'فرز المحادثات في مجلدات' }, // screenshot
      devices: { title: 'الأجهزة', subtitle: 'إدارة الأجهزة المتصلة' }, // screenshot
      power: { title: 'Power Saving', subtitle: 'تقليل استهلاك الطاقة عند انخفاض الشحن' }, // screenshot
      language: { title: 'اللغة', subtitle: 'العربية' }, // screenshot
      ask: { title: 'اطرح سؤالًا', subtitle: 'تحدث مع فريق الدعم' }, // AskAQuestion
      faq: { title: 'الأسئلة الشائعة', subtitle: 'إجابات عن الأسئلة المتكررة' }, // TelegramFaq
    },
    pending: 'هذا القسم غير متاح في هذا النموذج',
    setPhoto: 'تعيين صورة الملف الشخصي',
    search: 'البحث في الإعدادات',
    appearanceTitle: 'إعدادات المحادثات', // wording from the reference screenshot
    textSize: 'حجم خط الرسائل', // screenshot
    themeColor: 'لون النمط', // screenshot
    nightMode: 'التبديل للوضع الليلي', // screenshot
    dayMode: 'التبديل للوضع النهاري', // SwitchToDayMode
    theme: 'المظهر',
    themeLight: 'فاتح',
    themeDark: 'داكن',
    themeSystem: 'حسب النظام',
    corners: 'زوايا الرسالة', // screenshot
    reset: 'استعادة الإعدادات الافتراضية',
    accentName: (i: number) => `اللون ${i}`,
  },
  search: {
    placeholder: 'البحث في المحادثات', // wording from the reference screenshot
    chats: 'المحادثات وجهات الاتصال', // ChatsAndContacts
    messages: 'الرسائل', // SearchMessages
    hintTitle: 'البحث في Telegram',
    hintText: 'ابحث عن المحادثات والمجموعات والقنوات وجهات الاتصال والرسائل.',
  },
  /** Visible temporary responses for destinations built in later steps (no silent controls). */
  pending: {
    calls: 'المكالمات غير متاحة في هذا النموذج',
    attachments: 'إرسال المرفقات غير متاح في هذا النموذج',
    voice: 'الرسائل الصوتية غير متاحة في هذا النموذج',
    emoji: 'استخدم الرموز التعبيرية من لوحة المفاتيح',
    inviteFriends: 'دعوة الأصدقاء غير متاحة في هذا النموذج',
    addContact: 'إضافة جهات اتصال غير متاحة في هذا النموذج: البيانات محلية',
    chatNotFound: 'المحادثة غير موجودة.',
    chatIdLabel: 'معرّف المحادثة',
  },
} as const;
