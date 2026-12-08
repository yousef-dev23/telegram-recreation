import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Moon, Sun } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeaderButton } from '@/components/header-button';
import { PrimaryButton } from '@/components/primary-button';
import { ar } from '@/i18n/ar';
import { useAppearanceStore } from '@/store/appearance-store';
import { fontSize, weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';

const logo = require('@/assets/images/logo.png');

/** Screen 1: Welcome (logo page per the assignment). */
export function WelcomeScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const setThemeMode = useAppearanceStore((s) => s.setThemeMode);

  return (
    <View style={[styles.root, { backgroundColor: colors.bg, paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.topBar}>
        <HeaderButton
          variant="plain"
          icon={isDark ? Sun : Moon}
          iconColor={colors.accent}
          onPress={() => setThemeMode(isDark ? 'light' : 'dark')}
          accessibilityLabel={isDark ? ar.welcome.switchToDay : ar.welcome.switchToNight}
        />
      </View>

      <View style={styles.hero}>
        <Image source={logo} style={styles.logo} contentFit="contain" accessibilityIgnoresInvertColors />
        <Text style={[arText(fontSize.display, weight.bold), styles.center, { color: colors.textPrimary }]}>
          {ar.welcome.title}
        </Text>
        <Text style={[arText(fontSize.body), styles.center, styles.message, { color: colors.textPrimary }]}>
          {ar.welcome.message.map((part, i) => (
            <Text key={i} style={'bold' in part && part.bold ? styles.bold : undefined}>
              {part.text}
            </Text>
          ))}
        </Text>
      </View>

      <PrimaryButton label={ar.welcome.start} onPress={() => router.push('/phone')} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: { direction: 'ltr', flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 12, paddingTop: 16 },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, gap: 12, paddingBottom: 40 },
  logo: { width: 120, height: 120, marginBottom: 20 },
  center: { textAlign: 'center' },
  message: { maxWidth: 300 },
  bold: { fontWeight: '700' },
  button: { marginHorizontal: 32, marginBottom: 40 },
});
