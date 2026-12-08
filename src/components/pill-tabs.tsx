import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export type PillTab<K extends string> = { key: K; label: string };

type Props<K extends string> = {
  tabs: readonly PillTab<K>[];
  value: K;
  onChange: (key: K) => void;
};

/**
 * Floating pill of tabs with a tinted selected pill ("Members | وسائط | ملفات | روابط";
 * "المنشورات"). Labels stay on one line; the row scrolls when it does not fit.
 * RTL: the first tab is on the right.
 */
export function PillTabs<K extends string>({ tabs, value, onChange }: Props<K>) {
  const { colors, isDark } = useTheme();
  return (
    <View
      style={[
        styles.wrap,
        { backgroundColor: colors.surface, boxShadow: isDark ? undefined : '0px 2px 8px rgba(0,0,0,0.06)' },
      ]}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.row} accessibilityRole="tablist">
        {tabs.map((t) => {
          const selected = t.key === value;
          return (
            <Pressable
              key={t.key}
              onPress={() => onChange(t.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={t.label}
              style={[styles.tab, selected && { backgroundColor: colors.accentSoft }]}
            >
              <Text
                style={[styles.label, { color: selected ? colors.accent : colors.textSecondary, fontWeight: selected ? weight.bold : weight.regular }]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
              >
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { direction: 'rtl', alignSelf: 'center', maxWidth: '100%', borderRadius: 26, padding: 5 },
  // A ScrollView grows by default (flexGrow 1). In a fixed-height column (Shared Media) the tab row then
  // took all free height and the grid below shrank to nothing (device QA 2026-12-05).
  scroll: { flexGrow: 0 },
  row: { flexGrow: 1, gap: 4 },
  tab: { minHeight: 40, paddingHorizontal: 18, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 16, lineHeight: 22 },
});
