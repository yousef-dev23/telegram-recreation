import { router } from 'expo-router';
import { ArrowLeft, MessageSquareText } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CodeInput, type CodeStatus } from '@/components/code-input';
import { HeaderButton } from '@/components/header-button';
import { PhoneKeypad } from '@/components/phone-keypad';
import { getCountry } from '@/data/countries';
import { ar } from '@/i18n/ar';
import { DEMO_CODE, useAuthStore } from '@/store/auth-store';
import { fontSize, weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { formatInternational } from '@/utils/phone';
import { arText, ltrIsolate } from '@/utils/rtl';

const CODE_LENGTH = 5;
const RESEND_SECONDS = 60;

/** Screen 3: Verification Code (researched: Telegram LoginActivity / CodeFieldContainer, styled like screen 2). */
export function CodeScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const country = getCountry(useAuthStore((s) => s.countryIso));
  const digits = useAuthStore((s) => s.phoneDigits);
  const signIn = useAuthStore((s) => s.signIn);

  const [code, setCode] = useState('');
  const [status, setStatus] = useState<CodeStatus>('idle');
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const onDigit = (d: string) => {
    if (status !== 'idle' || code.length >= CODE_LENGTH) return;
    const next = code + d;
    setCode(next);
    if (next.length < CODE_LENGTH) return;
    if (next === DEMO_CODE) {
      setStatus('success');
      // Stack.Protected swaps (auth) for (app); Android back cannot return to auth.
      timer.current = setTimeout(signIn, 450);
    } else {
      setStatus('error');
      timer.current = setTimeout(() => {
        setCode('');
        setStatus('idle');
      }, 800);
    }
  };

  const mmss = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <View style={[styles.root, { backgroundColor: colors.bg, paddingTop: insets.top, paddingBottom: insets.bottom + 8 }]}>
      <View style={styles.topBar}>
        <HeaderButton variant="plain" icon={ArrowLeft} onPress={() => router.back()} accessibilityLabel={ar.common.back} />
      </View>

      <View style={styles.body}>
        <View style={[styles.illustration, { backgroundColor: colors.accentSoft }]}>
          <MessageSquareText size={48} color={colors.accent} strokeWidth={1.8} />
        </View>
        <Text style={[arText(fontSize.title, weight.bold), styles.center, { color: colors.textPrimary }]}>{ar.code.title}</Text>
        <Text style={[arText(fontSize.preview), styles.center, styles.description, { color: colors.textSecondary }]}>
          {ar.code.sentPrefix}
          {/* Phone number isolated so its digit order survives inside Arabic (RTL test 3c). */}
          <Text style={[styles.bold, { color: colors.textPrimary }]}>{ltrIsolate(formatInternational(country, digits))}</Text>
          {ar.code.sentSuffix}
        </Text>
        <Pressable onPress={() => router.back()} accessibilityRole="button" hitSlop={12}>
          <Text style={[arText(fontSize.preview), styles.center, { color: colors.accent }]}>{ar.code.wrongNumber}</Text>
        </Pressable>

        <View style={styles.code}>
          <CodeInput value={code} length={CODE_LENGTH} status={status} />
        </View>

        {seconds > 0 ? (
          <Text style={[arText(fontSize.caption), styles.center, { color: colors.textSecondary }]}>{ar.code.resendIn(mmss)}</Text>
        ) : (
          <Pressable onPress={() => setSeconds(RESEND_SECONDS)} accessibilityRole="button" hitSlop={12}>
            <Text style={[arText(fontSize.caption), styles.center, { color: colors.accent }]}>{ar.code.resend}</Text>
          </Pressable>
        )}
      </View>

      <PhoneKeypad
        onDigit={onDigit}
        onBackspace={() => status === 'idle' && setCode(code.slice(0, -1))}
        backspaceLabel={ar.phone.backspace}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: { direction: 'ltr', flexDirection: 'row', paddingHorizontal: 6, paddingTop: 8 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 36, gap: 12 },
  illustration: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  center: { textAlign: 'center' },
  description: { paddingHorizontal: 8 },
  bold: { fontWeight: '700' },
  code: { marginVertical: 16 },
});
