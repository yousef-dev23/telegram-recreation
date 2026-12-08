import { router } from 'expo-router';
import { Bell, BellOff, ChevronDown, MessageCircle, Pin, PinOff } from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatHeader } from '@/components/chat-header';
import { ChatWallpaper } from '@/components/chat-wallpaper';
import { Composer } from '@/components/composer';
import { DatePill } from '@/components/date-pill';
import { MessageBubble } from '@/components/message-bubble';
import { PopupMenu, type PopupMenuItem } from '@/components/popup-menu';
import { useKeyboardVisible } from '@/hooks/use-keyboard-visible';
import { ar } from '@/i18n/ar';
import { EMPTY_MESSAGES, isSavedMessages } from '@/store/chat-selectors';
import { useChatStore } from '@/store/chat-store';
import { sizes, weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import type { Chat } from '@/types/models';
import { openChannelInfo, openContactProfile, openGroupInfo, openMediaViewer } from '@/utils/open-chat';
import { arText } from '@/utils/rtl';
import { bottomMode, buildConversationHeader, groupSenderLookup } from './conversation-model';
import { buildMessageItems, type ListItem } from './message-list-model';

/** Header height below the status bar (48dp buttons + 6 top + 6 bottom). */
const HEADER_HEIGHT = sizes.headerButton + 12;
const SHOW_SCROLL_DOWN_AT = 400;
/**
 * Gap between the ↓ button and the top of the composer area. The button's offset is the measured composer
 * height plus this gap: a fixed `bottom: 76` put it behind the composer on a phone with a navigation-bar
 * inset (device QA 2026-12-05).
 */
const SCROLL_DOWN_GAP = 12;

/**
 * Screens 8 / 12 / 16: Private Chat, Group Chat and Channel Feed share this screen.
 * Per-type differences come from conversation-model: the header line, group
 * sender names/avatars, channel posts (views, reaction buttons) and what sits at the bottom. Messages come
 * from the persisted chat store; sending appends locally and survives restarts.
 */
export function ConversationScreen({ chat }: { chat: Chat }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();
  const chatId = chat.id;
  const messages = useChatStore((s) => s.messagesByChat[chatId] ?? EMPTY_MESSAGES);
  const users = useChatStore((s) => s.users);
  const groups = useChatStore((s) => s.groups);
  const channels = useChatStore((s) => s.channels);
  const toggleReaction = useChatStore((s) => s.toggleReaction);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const markAsRead = useChatStore((s) => s.markAsRead);
  const updateChat = useChatStore((s) => s.updateChat);
  const togglePin = useChatStore((s) => s.togglePin);
  const toggleMute = useChatStore((s) => s.toggleMute);

  const saved = isSavedMessages(chat);
  const [text, setText] = useState(chat.draftMessage ?? '');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  // Measured height of the composer area (it grows with the text and includes the navigation-bar inset).
  const [bottomHeight, setBottomHeight] = useState(0);
  const list = useRef<FlatList<ListItem>>(null);

  // Opening the conversation reads it (also for messages that arrive while it is open).
  useEffect(() => {
    if (chat.unreadCount > 0) markAsRead(chatId);
  }, [chat.unreadCount, chatId, markAsRead]);

  // Keep what was typed as a draft when leaving (shown in red in the chat list), clear it when empty.
  const textRef = useRef(text);
  useEffect(() => {
    textRef.current = text;
  }, [text]);
  useEffect(() => {
    return () => {
      const draft = textRef.current.trim() ? textRef.current : undefined;
      const current = useChatStore.getState().chats[chatId];
      if (current && current.draftMessage !== draft) updateChat(chatId, { draftMessage: draft });
    };
  }, [chatId, updateChat]);

  const isChannel = chat.type === 'channel';
  const header = useMemo(() => buildConversationHeader(chat, { users, groups, channels }), [chat, users, groups, channels]);
  const mode = bottomMode(chat, { users, groups, channels });
  const items = useMemo(
    () => buildMessageItems(messages, new Date(), { isSaved: saved, senderOf: groupSenderLookup(chat, users), channel: isChannel }),
    [messages, saved, chat, users, isChannel],
  );

  const onSend = useCallback(() => {
    if (sendMessage(chatId, text)) {
      setText('');
      list.current?.scrollToOffset({ offset: 0, animated: true });
    }
  }, [chatId, sendMessage, text]);

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    // Inverted list: offset 0 is the newest message at the bottom.
    setShowScrollDown(e.nativeEvent.contentOffset.y > SHOW_SCROLL_DOWN_AT);
  }, []);

  const onOpenImage = useCallback((messageId: string) => openMediaViewer(chatId, messageId), [chatId]);
  const onReact = useCallback((messageId: string, emoji: string) => toggleReaction(chatId, messageId, emoji), [chatId, toggleReaction]);

  const renderItem = useCallback(
    ({ item }: { item: ListItem }) => {
      if (item.kind === 'date') return <DatePill text={item.label} />;
      if (item.kind === 'service') return <DatePill text={item.text} variant="service" />;
      return <MessageBubble item={item} onOpenImage={onOpenImage} onReact={onReact} />;
    },
    [onOpenImage, onReact],
  );

  const onHeaderPress =
    chat.type === 'private'
      ? saved || !users[chat.peerId]
        ? undefined
        : () => openContactProfile(chat.peerId, { fromChat: true })
      : chat.type === 'group'
        ? () => openGroupInfo(chatId, { fromChat: true })
        : () => openChannelInfo(chatId, { fromChat: true });

  const menuGroups: PopupMenuItem[][] = [
    [
      chat.isMuted
        ? { key: 'mute', label: ar.chat.unmute, icon: Bell, onPress: () => toggleMute(chatId) }
        : { key: 'mute', label: ar.chat.mute, icon: BellOff, onPress: () => toggleMute(chatId) },
      chat.isPinned
        ? { key: 'pin', label: ar.chat.unpin, icon: PinOff, onPress: () => togglePin(chatId) }
        : { key: 'pin', label: ar.chat.pin, icon: Pin, onPress: () => togglePin(chatId) },
    ],
  ];

  const headerSpace = insets.top + HEADER_HEIGHT;

  return (
    <View style={[styles.root, { backgroundColor: colors.wallpaperBottom }]}>
      <ChatWallpaper />
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        {items.length === 0 ? (
          // Not a ListEmptyComponent: an inverted list would draw it upside down.
          <View style={[styles.empty, { paddingTop: headerSpace }]}>
            <View style={[styles.emptyCard, { backgroundColor: colors.datePill }]}>
              <MessageCircle size={40} color={colors.datePillText} strokeWidth={1.6} />
              <Text style={[arText(16, weight.bold), styles.center, { color: colors.datePillText }]}>{ar.chat.emptyTitle}</Text>
              <Text style={[arText(14), styles.center, { color: colors.datePillText }]}>
                {saved ? ar.chat.savedEmptyText : ar.chat.emptyText}
              </Text>
            </View>
          </View>
        ) : (
          <FlatList
            ref={list}
            inverted
            data={items}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            onScroll={onScroll}
            scrollEventThrottle={100}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            // Inverted: the header component sits at the bottom, the footer at the top (under the header).
            ListHeaderComponent={<View style={styles.bottomGap} />}
            ListFooterComponent={<View style={{ height: headerSpace + 4 }} />}
            initialNumToRender={20}
            maxToRenderPerBatch={20}
            windowSize={11}
            showsVerticalScrollIndicator={false}
          />
        )}

        {showScrollDown ? (
          <Pressable
            onPress={() => list.current?.scrollToOffset({ offset: 0, animated: true })}
            accessibilityRole="button"
            accessibilityLabel={ar.chat.scrollDown}
            style={[styles.scrollDown, { bottom: bottomHeight + SCROLL_DOWN_GAP, backgroundColor: colors.surfaceElevated }]}
          >
            <ChevronDown size={24} color={colors.textSecondary} strokeWidth={2} />
          </Pressable>
        ) : null}

        <View
          style={{ paddingBottom: keyboardVisible ? 8 : insets.bottom + 8 }}
          onLayout={(e) => setBottomHeight(e.nativeEvent.layout.height)}
        >
          {mode === 'composer' ? (
            <Composer value={text} onChangeText={setText} onSend={onSend} />
          ) : (
            <Pressable
              onPress={mode === 'channel-mute' ? () => toggleMute(chatId) : undefined}
              disabled={mode !== 'channel-mute'}
              accessibilityRole={mode === 'channel-mute' ? 'button' : undefined}
              android_ripple={{ color: colors.ripple }}
              style={[styles.bottomBar, { backgroundColor: colors.composer }]}
            >
              <Text style={[arText(16, weight.bold), styles.center, { color: mode === 'channel-mute' ? colors.accent : colors.textSecondary }]}>
                {mode === 'channel-mute' ? (chat.isMuted ? ar.channel.unmute : ar.channel.mute) : ar.group.notMember}
              </Text>
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>

      <ChatHeader
        title={header.title}
        plainTitle={header.plainTitle}
        subtitle={header.subtitle}
        subtitleHighlighted={header.subtitleHighlighted}
        avatarId={header.avatarId}
        avatarUri={header.avatarUri}
        saved={header.saved}
        muted={chat.isMuted}
        onBack={() => router.back()}
        onMore={() => setMenuOpen(true)}
        onPress={onHeaderPress}
      />
      <PopupMenu visible={menuOpen} onClose={() => setMenuOpen(false)} groups={menuGroups} />
    </View>
  );
}

function keyExtractor(item: ListItem) {
  return item.key;
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  flex: { flex: 1 },
  bottomGap: { height: 8 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  emptyCard: { direction: 'rtl', alignItems: 'center', gap: 8, borderRadius: 20, paddingHorizontal: 24, paddingVertical: 20, maxWidth: 300 },
  center: { textAlign: 'center' },
  bottomBar: { marginHorizontal: 8, minHeight: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  scrollDown: {
    position: 'absolute',
    right: 12,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 2px 6px rgba(0,0,0,0.15)',
  },
});
