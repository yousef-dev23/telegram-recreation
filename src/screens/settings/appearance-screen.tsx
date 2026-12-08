import { router } from 'expo-router';
import { Check, Moon, RotateCcw, Sun } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatWallpaper } from '@/components/chat-wallpaper';
import { GroupedCard, SectionHeader } from '@/components/grouped-card';
import { ListRow } from '@/components/list-row';
import { MessageBubble } from '@/components/message-bubble';
import { PillTabs, type PillTab } from '@/components/pill-tabs';
import { ScreenHeader } from '@/components/screen-header';
import { Slider } from '@/components/slider';
import { ar } from '@/i18n/ar';
import { useAppearanceStore, type ThemeMode } from '@/store/appearance-store';
import { ACCENTS } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { APPEARANCE_PREVIEW } from './settings-model';

const MODES: readonly PillTab<ThemeMode>[] = [
  { key: 'light', label: ar.settings.themeLight },
  { key: 'dark', label: ar.settings.themeDark },
  { key: 'system', label: ar.settings.themeSystem },
];

/**
 * Screen 20: Chat Appearance ("إعدادات المحادثات"). Message text size,
 * a live preview (the real MessageBubble on the real wallpaper, so every change shows at once), theme
 * color, light/dark/system mode with the night-mode shortcut, and message corner radius. All values
 * live in the persisted appearance store and apply app-wide immediately.
 */
export function AppearanceScreen() {
  const { colors, isDark, messageTextSize, bubbleRadius } = useTheme();
  const insets = useSafeAreaInsets();
  const accent = useAppearanceStore((s) => s.accent);
  const themeMode = useAppearanceStore((s) => s.themeMode);
  const setAccent = useAppearanceStore((s) => s.setAccent);
  const setThemeMode = useAppearanceStore((s) => s.setThemeMode);
  const setMessageTextSize = useAppearanceStore((s) => s.setMessageTextSize);
  const setBubbleRadius = useAppearanceStore((s) => s.setBubbleRadius);
  const resetAppearance = useAppearanceStore((s) => s.reset);

  return (
    <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
      <ScreenHeader title={ar.settings.appearanceTitle} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
        <GroupedCard style={styles.noBottomPad}>
          <SectionHeader title={ar.settings.textSize} />
          <SliderRow value={messageTextSize} min={12} max={30} onChange={setMessageTextSize} label={ar.settings.textSize} />
          <View style={styles.preview} accessibilityLabel="preview">
            <ChatWallpaper />
            <View style={styles.previewBubbles}>
              {APPEARANCE_PREVIEW.map((item) => (
                <MessageBubble key={item.key} item={item} />
              ))}
            </View>
          </View>
        </GroupedCard>

        <GroupedCard style={styles.card}>
          <SectionHeader title={ar.settings.themeColor} />
          <View style={styles.swatches} accessibilityRole="radiogroup">
            {ACCENTS.map((color, i) => {
              const selected = color === accent;
              return (
                <Pressable
                  key={color}
                  onPress={() => setAccent(color)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={ar.settings.accentName(i + 1)}
                  style={[styles.swatchRing, { borderColor: selected ? color : 'transparent' }]}
                >
                  <View style={[styles.swatch, { backgroundColor: color }]}>{selected ? <Check size={18} color="#FFFFFF" strokeWidth={3} /> : null}</View>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.modes}>
            <PillTabs tabs={MODES} value={themeMode} onChange={setThemeMode} />
          </View>
          <ListRow
            label={isDark ? ar.settings.dayMode : ar.settings.nightMode}
            icon={isDark ? Sun : Moon}
            accent
            onPress={() => setThemeMode(isDark ? 'light' : 'dark')}
          />
        </GroupedCard>

        <GroupedCard style={styles.card}>
          <SectionHeader title={ar.settings.corners} />
          <SliderRow value={bubbleRadius} min={0} max={17} onChange={setBubbleRadius} label={ar.settings.corners} />
        </GroupedCard>

        <GroupedCard style={styles.card}>
          <ListRow label={ar.settings.reset} icon={RotateCcw} accent onPress={resetAppearance} />
        </GroupedCard>
      </ScrollView>
    </View>
  );
}

/** Slider with its value on the right, as in the reference ("16", "17"). LTR row. */
function SliderRow({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (v: number) => void; label: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.sliderRow}>
      <View style={styles.flex}>
        <Slider value={value} min={min} max={max} onChange={onChange} accessibilityLabel={label} />
      </View>
      <Text style={[styles.sliderValue, { color: colors.accent }]} maxFontSizeMultiplier={1.2}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  flex: { flex: 1 },
  card: { marginTop: 14 },
  noBottomPad: { paddingBottom: 0 },
  sliderRow: { direction: 'ltr', flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingBottom: 4 },
  sliderValue: { fontSize: 20, minWidth: 30, textAlign: 'right' },
  preview: { overflow: 'hidden', marginTop: 4 },
  previewBubbles: { paddingVertical: 12, gap: 4 },
  swatches: { direction: 'ltr', flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16, paddingVertical: 10, justifyContent: 'center' },
  swatchRing: { width: 46, height: 46, borderRadius: 23, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  modes: { paddingHorizontal: 12, paddingBottom: 6 },
});
