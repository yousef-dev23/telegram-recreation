import { Mic, Paperclip, SendHorizontal, Smile } from 'lucide-react-native';
import { useRef, type ComponentRef, type ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ar } from '@/i18n/ar';
import { sizes } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { showPending } from '@/utils/pending';
import { containsArabic } from '@/utils/rtl';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  placeholder?: string;
};

const MAX_INPUT_HEIGHT = 136; // ≈ 6 lines at 16sp

/**
 * Message composer: a pill with emoji · input · paperclip, and a round accent
 * button that is a mic while the field is empty and a send button once there is text. LTR container.
 *
 * Alignment follows the text, as Telegram's field does: the placeholder sits on the left (reference),
 * text containing Arabic is right-aligned (`textAlign: 'right'` in an LTR parent = arTextInLtr(), V8),
 * Latin text stays left-aligned. Multi-line input grows to ~6 lines, then scrolls (V7).
 */
export function Composer({ value, onChangeText, onSend, placeholder = ar.chat.placeholder }: Props) {
  const { colors, isDark } = useTheme();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const canSend = value.trim().length > 0;
  const arabic = containsArabic(value);

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.pill,
          {
            backgroundColor: colors.composer,
            boxShadow: isDark ? undefined : '0px 1px 6px rgba(0,0,0,0.10)',
          },
        ]}
      >
        <IconButton
          label={ar.chat.emoji}
          onPress={() => {
            input.current?.focus();
            showPending(ar.pending.emoji);
          }}
        >
          <Smile size={25} color={colors.textSecondary} strokeWidth={1.8} />
        </IconButton>
        <TextInput
          ref={input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.accent}
          cursorColor={colors.accent}
          multiline
          maxFontSizeMultiplier={1.3}
          accessibilityLabel={placeholder}
          style={[
            styles.input,
            { color: colors.textPrimary, textAlign: arabic ? 'right' : 'left', writingDirection: arabic ? 'rtl' : 'ltr' },
          ]}
        />
        <IconButton label={ar.chat.attach} onPress={() => showPending(ar.pending.attachments)}>
          <Paperclip size={23} color={colors.textSecondary} strokeWidth={1.8} style={styles.clip} />
        </IconButton>
      </View>
      <Pressable
        onPress={canSend ? onSend : () => showPending(ar.pending.voice)}
        accessibilityRole="button"
        accessibilityLabel={canSend ? ar.chat.send : ar.chat.voice}
        android_ripple={{ color: 'rgba(255,255,255,0.25)', borderless: true, radius: sizes.headerButton / 2 }}
        style={[styles.action, { backgroundColor: colors.accent }]}
      >
        {canSend ? <SendHorizontal size={22} color="#FFFFFF" strokeWidth={2.2} /> : <Mic size={24} color="#FFFFFF" strokeWidth={2} />}
      </Pressable>
    </View>
  );
}

function IconButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{ color: colors.ripple, borderless: true, radius: 20 }}
      style={styles.icon}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { direction: 'ltr', flexDirection: 'row', alignItems: 'flex-end', gap: 6, paddingHorizontal: 8 },
  pill: { flex: 1, minHeight: sizes.headerButton, borderRadius: sizes.headerButton / 2, flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 2 },
  icon: { width: 44, height: sizes.headerButton, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, fontSize: 16, lineHeight: 22, minHeight: sizes.headerButton, maxHeight: MAX_INPUT_HEIGHT, paddingTop: 13, paddingBottom: 13, paddingHorizontal: 4 },
  clip: { transform: [{ rotate: '45deg' }] },
  action: { width: sizes.headerButton, height: sizes.headerButton, borderRadius: sizes.headerButton / 2, alignItems: 'center', justifyContent: 'center' },
});
