import { ArrowLeft, Search, X } from 'lucide-react-native';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ar } from '@/i18n/ar';
import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';
import { HeaderButton } from './header-button';

type Props = {
  title: string;
  onBack: () => void;
  /** When provided, a search icon toggles an inline search field. */
  search?: {
    active: boolean;
    query: string;
    placeholder: string;
    onActiveChange: (active: boolean) => void;
    onQueryChange: (q: string) => void;
  };
};

/** Classic Android toolbar: back · title (left, LTR header) · search, divider below. */
export function ToolbarHeader({ title, onBack, search }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const searching = search?.active ?? false;

  return (
    <View style={[styles.bar, { paddingTop: insets.top, backgroundColor: colors.bg, borderBottomColor: colors.divider }]}>
      <View style={styles.row}>
        <HeaderButton variant="plain" icon={ArrowLeft} onPress={onBack} accessibilityLabel={ar.common.back} />
        {searching && search ? (
          <TextInput
            autoFocus
            value={search.query}
            onChangeText={search.onQueryChange}
            placeholder={search.placeholder}
            placeholderTextColor={colors.textSecondary}
            selectionColor={colors.accent}
            // Arabic input: right-aligned (verified in RTL test 4a).
            style={[styles.input, { color: colors.textPrimary, textAlign: 'right', writingDirection: 'rtl' }]}
          />
        ) : (
          // LTR header: the Arabic title sits next to the back arrow on the left, like the reference.
          <Text style={[arText(20, weight.bold), styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
            {title}
          </Text>
        )}
        {search ? (
          <HeaderButton
            variant="plain"
            icon={searching ? X : Search}
            onPress={() => {
              if (searching) search.onQueryChange('');
              search.onActiveChange(!searching);
            }}
            accessibilityLabel={searching ? ar.common.close : search.placeholder}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { direction: 'ltr', borderBottomWidth: StyleSheet.hairlineWidth },
  row: { height: 64, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, gap: 8 },
  title: { flex: 1, marginStart: 12 },
  input: { flex: 1, fontSize: 18, paddingVertical: 8 },
});
