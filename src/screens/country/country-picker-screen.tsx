import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RtlView } from '@/components/rtl-view';
import { ToolbarHeader } from '@/components/toolbar-header';
import { COUNTRIES, type Country } from '@/data/countries';
import { ar } from '@/i18n/ar';
import { useAuthStore } from '@/store/auth-store';
import { useTheme } from '@/theme/use-theme';
import { arText, ltrIsolate } from '@/utils/rtl';

/** Screen 2a: Country picker. Rows are RTL: flag right, code left. */
export function CountryPickerScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const setCountry = useAuthStore((s) => s.setCountry);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');

  const q = query.trim().replace(/^\+/, '');
  const data = q ? COUNTRIES.filter((c) => c.name.includes(q) || c.dialCode.startsWith(q)) : COUNTRIES;

  const select = (c: Country) => {
    setCountry(c.iso);
    router.back();
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <ToolbarHeader
        title={ar.country.title}
        onBack={() => router.back()}
        search={{
          active: searching,
          query,
          placeholder: ar.country.search,
          onActiveChange: setSearching,
          onQueryChange: setQuery,
        }}
      />
      <FlatList
        data={data}
        keyExtractor={(c) => c.iso}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        ListEmptyComponent={
          <Text style={[arText(16), styles.empty, { color: colors.textSecondary }]}>{ar.country.noResults}</Text>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => select(item)}
            accessibilityRole="button"
            accessibilityLabel={`${item.name} +${item.dialCode}`}
            android_ripple={{ color: colors.ripple }}
          >
            <RtlView style={styles.row}>
              <Text style={styles.flag}>{item.flag}</Text>
              <Text style={[arText(18), styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
                {item.name}
              </Text>
              {/* Weak-only text in an RTL row would render "61+": isolate it as LTR (RTL test 3c). */}
              <Text style={[styles.code, { color: colors.accent }]}>{ltrIsolate(`+${item.dialCode}`)}</Text>
            </RtlView>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', height: 54, paddingHorizontal: 30, gap: 20 },
  flag: { fontSize: 17 },
  name: { flex: 1 },
  code: { fontSize: 18 },
  empty: { textAlign: 'center', marginTop: 48 },
});
