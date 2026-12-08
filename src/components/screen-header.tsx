import { ArrowLeft, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ar } from '@/i18n/ar';
import { sizes, weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';
import { headerTitleInset } from './header-layout';
import { HeaderButton } from './header-button';

export type HeaderAction = { key: string; icon: LucideIcon; label: string; onPress: () => void };

type Props = {
  title: string;
  /** Floating back button on the left (pushed screens). Omit on root tabs. */
  onBack?: () => void;
  /** One action → a floating circle; two or more → one floating pill. */
  actions?: HeaderAction[];
  /** Replaces title and actions (e.g. an inline search field). */
  children?: ReactNode;
};

/**
 * Telegram v13 header without an app bar: floating circular buttons over the
 * content and a centered title. LTR header: back on the left, actions on the right, as in the
 * references.
 */
export function ScreenHeader({ title, onBack, actions = [], children }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const inset = headerTitleInset(Boolean(onBack), actions.length, sizes.headerButton);
  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 6 }]}>
      {children ? (
        <View style={styles.row}>{children}</View>
      ) : (
        <View style={styles.row}>
          <Text
            style={[arText(20, weight.bold), styles.title, { left: inset, right: inset, color: colors.textPrimary }]}
            numberOfLines={1}
            maxFontSizeMultiplier={1.2}
            accessibilityRole="header"
          >
            {title}
          </Text>
          {onBack ? <HeaderButton icon={ArrowLeft} onPress={onBack} accessibilityLabel={ar.common.back} /> : <View />}
          {actions.length === 1 ? (
            <HeaderButton icon={actions[0].icon} onPress={actions[0].onPress} accessibilityLabel={actions[0].label} />
          ) : actions.length > 1 ? (
            <HeaderPill actions={actions} />
          ) : (
            <View />
          )}
        </View>
      )}
    </View>
  );
}

/** Several icon buttons in one floating pill. */
export function HeaderPill({ actions }: { actions: HeaderAction[] }) {
  const { colors, isDark } = useTheme();
  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: colors.surfaceElevated,
          boxShadow: isDark ? undefined : '0px 2px 8px rgba(0,0,0,0.08)',
          borderWidth: isDark ? 1 : 0,
          borderColor: 'rgba(255,255,255,0.04)',
        },
      ]}
    >
      {actions.map(({ key, icon: Icon, label, onPress }) => (
        <Pressable
          key={key}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={label}
          android_ripple={{ color: colors.ripple, borderless: true, radius: 22 }}
          style={styles.pillButton}
        >
          <Icon size={22} color={colors.textPrimary} strokeWidth={2} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { direction: 'ltr', paddingHorizontal: 8, paddingBottom: 8 },
  row: { height: sizes.headerButton, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  // Centered over the whole row regardless of the side buttons; inset (headerTitleInset) so it never runs under them.
  title: { position: 'absolute', textAlign: 'center' },
  pill: { height: sizes.headerButton, borderRadius: sizes.headerButton / 2, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  pillButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
