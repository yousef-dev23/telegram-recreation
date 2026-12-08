import { router, useFocusEffect } from 'expo-router';
import { ArrowRight, Check, ChevronRight } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmDialog, DialogLtrValue, DialogMessage } from '@/components/confirm-dialog';
import { Fab } from '@/components/fab';
import { OutlinedField } from '@/components/outlined-field';
import { PhoneKeypad } from '@/components/phone-keypad';
import { RtlView } from '@/components/rtl-view';
import { getCountry } from '@/data/countries';
import { ar } from '@/i18n/ar';
import { useAuthStore } from '@/store/auth-store';
import { fontSize, weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { formatInternational, formatNationalNumber } from '@/utils/phone';
import { arText } from '@/utils/rtl';

/** Screen 2: Phone Number (PhoneNumberScreen / ReadyState / LoadingState / ConfirmPhoneNumberDialog). */
export function PhoneScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const countryIso = useAuthStore((s) => s.countryIso);
  const digits = useAuthStore((s) => s.phoneDigits);
  const setDigits = useAuthStore((s) => s.setPhoneDigits);
  const country = getCountry(countryIso);

  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const valid = digits.length >= country.minLength;

  // Keep the spinner until the Code screen covers this one;
  // reset it only when the user comes back here.
  useFocusEffect(
    useCallback(() => {
      setLoading(false);
    }, []),
  );

  const onConfirm = () => {
    setConfirming(false);
    setLoading(true);
    // 900ms: the dialog fade-out (~300ms) hides the start of the spinner.
    timer.current = setTimeout(() => router.push('/code'), 900);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bg, paddingTop: insets.top, paddingBottom: insets.bottom + 8 }]}>
      <View style={styles.form}>
        <Text style={[arText(fontSize.title, weight.bold), styles.center, { color: colors.textPrimary }]}>{ar.phone.title}</Text>
        <Text style={[arText(fontSize.preview), styles.center, styles.subtitle, { color: colors.textSecondary }]}>
          {ar.phone.subtitle}
        </Text>

        <View style={styles.fields}>
          <OutlinedField label={ar.phone.country} onPress={() => router.push('/country')}>
            {/* Value group is RTL like the reference: chevron at the far right, then flag, then the name. */}
            <RtlView style={styles.countryRow}>
              <ChevronRight size={22} color={colors.textTertiary} />
              <Text style={styles.flag}>{country.flag}</Text>
              <Text style={[arText(18), { color: colors.textPrimary }]} numberOfLines={1}>
                {country.name}
              </Text>
            </RtlView>
          </OutlinedField>

          <OutlinedField label={ar.phone.phoneNumber} focused>
            <Text style={[styles.number, styles.dial, { color: colors.textPrimary }]}>+{country.dialCode}</Text>
            <View style={[styles.divider, { backgroundColor: colors.outline }]} />
            <Text style={[styles.number, { color: colors.textPrimary }]} numberOfLines={1}>
              {formatNationalNumber(digits, country.pattern)}
            </Text>
            <Cursor color={colors.accent} />
          </OutlinedField>
        </View>
      </View>

      <View style={styles.fabRow}>
        <Fab
          icon={confirming ? Check : ArrowRight}
          visible={valid}
          loading={loading}
          onPress={() => setConfirming(true)}
          accessibilityLabel={ar.phone.continue}
        />
      </View>

      <PhoneKeypad
        onDigit={(d) => digits.length < country.maxLength && setDigits(digits + d)}
        onBackspace={() => setDigits(digits.slice(0, -1))}
        onClear={() => setDigits('')}
        backspaceLabel={ar.phone.backspace}
      />

      <ConfirmDialog
        visible={confirming}
        onDismiss={() => setConfirming(false)}
        actions={[
          { label: ar.phone.edit, onPress: () => setConfirming(false) },
          { label: ar.phone.yes, onPress: onConfirm },
        ]}
      >
        <DialogMessage>{ar.phone.confirmTitle}</DialogMessage>
        <DialogLtrValue>{formatInternational(country, digits)}</DialogLtrValue>
      </ConfirmDialog>
    </View>
  );
}

/** Blinking text cursor (the number is typed on the custom keypad, not a TextInput). */
function Cursor({ color }: { color: string }) {
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.value = withRepeat(withTiming(0, { duration: 530 }), -1, true);
  }, [opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[styles.cursor, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  form: { flex: 1, justifyContent: 'center', paddingHorizontal: 36 },
  center: { textAlign: 'center' },
  subtitle: { marginTop: 12, paddingHorizontal: 24 },
  fields: { marginTop: 36, gap: 28 },
  countryRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 22, marginEnd: -6 },
  flag: { fontSize: 20 },
  number: { fontSize: 20, letterSpacing: 0.3 },
  dial: { minWidth: 52 },
  divider: { width: 1, height: 24, marginHorizontal: 14 },
  cursor: { width: 2, height: 24, marginStart: 1 },
  fabRow: { direction: 'ltr', flexDirection: 'row', paddingHorizontal: 22, paddingVertical: 20 },
});
