import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, ChevronLeft, ChevronRight, ImageOff } from 'lucide-react-native';
import { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { resolveImage } from '@/data/assets';
import { ar } from '@/i18n/ar';
import { useChatStore } from '@/store/chat-store';
import { selectChatMedia, viewerPhotos } from '@/store/media-selectors';
import { weight } from '@/theme/tokens';
import type { ID } from '@/types/models';
import { arText } from '@/utils/rtl';
import { buildViewerPages, initialViewerIndex, stepViewerIndex, type ViewerPage } from './viewer-model';

const WHITE = '#FFFFFF';
const DIM = 'rgba(255,255,255,0.72)';
const BAR = 'rgba(0,0,0,0.45)';

/**
 * Screen 11: Media Viewer (modeled on Telegram's dark full-screen
 * viewer). The photo fills the screen (contain), with the sender and date on top and the caption and a
 * page counter below. Swipe or use the arrows to move between the conversation's photos; tap the photo
 * to hide/show the bars; back returns to the gallery (or the chat it came from).
 */
export function MediaViewerScreen({ chatId, messageId }: { chatId: ID; messageId?: ID }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const messagesByChat = useChatStore((s) => s.messagesByChat);
  const users = useChatStore((s) => s.users);
  const pages = useMemo(
    () => buildViewerPages(viewerPhotos(selectChatMedia(messagesByChat, chatId)), users, ar.viewer.you),
    [messagesByChat, chatId, users],
  );
  const [index, setIndex] = useState(() => initialViewerIndex(pages, messageId));
  const [chrome, setChrome] = useState(true);
  const list = useRef<FlatList<ViewerPage>>(null);

  const goTo = useCallback(
    (next: number) => {
      const target = stepViewerIndex(next, 0, pages.length);
      setIndex(target);
      list.current?.scrollToIndex({ index: target, animated: true });
    },
    [pages.length],
  );

  const onMomentumEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(stepViewerIndex(Math.round(e.nativeEvent.contentOffset.x / width), 0, pages.length)),
    [width, pages.length],
  );

  const renderItem = useCallback(
    ({ item }: { item: ViewerPage }) => {
      const source = resolveImage(item.uri);
      return (
        <Pressable onPress={() => setChrome((c) => !c)} style={{ width, height }} accessibilityRole="image" accessibilityLabel={item.caption ?? ar.media.photo}>
          {source ? <Image source={source} style={StyleSheet.absoluteFill} contentFit="contain" transition={150} /> : null}
        </Pressable>
      );
    },
    [width, height],
  );

  const page = pages[index];

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {pages.length === 0 ? (
        <View style={styles.empty}>
          <ImageOff size={48} color={DIM} strokeWidth={1.6} />
          <Text style={[arText(16), styles.center, { color: DIM }]}>{ar.media.emptyMedia}</Text>
        </View>
      ) : (
        <FlatList
          ref={list}
          data={pages}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(p) => p.key}
          renderItem={renderItem}
          initialScrollIndex={index}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          onMomentumScrollEnd={onMomentumEnd}
          windowSize={3}
          initialNumToRender={1}
          maxToRenderPerBatch={2}
          style={styles.ltr}
        />
      )}

      {chrome ? (
        <View style={[styles.top, { paddingTop: insets.top + 6, backgroundColor: BAR }]}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={ar.viewer.close}
            android_ripple={{ color: 'rgba(255,255,255,0.2)', borderless: true, radius: 24 }}
            style={styles.iconButton}
          >
            <ArrowLeft size={24} color={WHITE} strokeWidth={2} />
          </Pressable>
          {page ? (
            <View style={styles.topText}>
              <Text style={[arText(17, weight.bold, 1.35), { color: WHITE }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {page.sender}
              </Text>
              <Text style={[arText(13, '400', 1.35), { color: DIM }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {page.date}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {chrome && page ? (
        <View style={[styles.bottom, { paddingBottom: insets.bottom + 10, backgroundColor: BAR }]}>
          {page.caption ? (
            <View style={styles.caption}>
              <Text style={[arText(15, '400', 1.4), { color: WHITE }]} numberOfLines={4} maxFontSizeMultiplier={1.3}>
                {page.caption}
              </Text>
            </View>
          ) : null}
          <View style={styles.pager}>
            <Pressable
              onPress={() => goTo(index - 1)}
              disabled={index === 0}
              accessibilityRole="button"
              accessibilityLabel={ar.viewer.previous}
              accessibilityState={{ disabled: index === 0 }}
              style={[styles.iconButton, index === 0 && styles.disabled]}
            >
              <ChevronLeft size={26} color={WHITE} strokeWidth={2} />
            </Pressable>
            <Text style={[styles.counter, { color: WHITE }]} maxFontSizeMultiplier={1.2}>
              {ar.viewer.of(index + 1, pages.length)}
            </Text>
            <Pressable
              onPress={() => goTo(index + 1)}
              disabled={index === pages.length - 1}
              accessibilityRole="button"
              accessibilityLabel={ar.viewer.next}
              accessibilityState={{ disabled: index === pages.length - 1 }}
              style={[styles.iconButton, index === pages.length - 1 && styles.disabled]}
            >
              <ChevronRight size={26} color={WHITE} strokeWidth={2} />
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000000', direction: 'ltr' },
  ltr: { direction: 'ltr' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 40 },
  center: { textAlign: 'center' },
  top: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingBottom: 8 },
  // RTL text block next to an LTR back button: sender and date right-aligned (arText, rule 3).
  topText: { flex: 1, direction: 'rtl', paddingEnd: 8 },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.35 },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingTop: 10, paddingHorizontal: 12 },
  caption: { direction: 'rtl', paddingHorizontal: 8, paddingBottom: 6 },
  pager: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  counter: { fontSize: 15, fontWeight: weight.bold },
});
