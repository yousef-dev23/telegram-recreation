import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';
import { RtlView } from './rtl-view';

export type DialogAction = { label: string; onPress: () => void };

type Props = {
  visible: boolean;
  onDismiss: () => void;
  children: ReactNode;
  /** First action is laid out at the right (RTL start), e.g. [Edit, Yes] → تعديل right, نعم left. */
  actions: DialogAction[];
};

/** Android-style dialog: rounded card on a scrim, text buttons, RTL. */
export function ConfirmDialog({ visible, onDismiss, children, actions }: Props) {
  const { colors } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onDismiss}>
      <Pressable style={[styles.scrim, { backgroundColor: colors.scrim }]} onPress={onDismiss} accessibilityLabel="close">
        <Pressable style={[styles.card, { backgroundColor: colors.surface }]} onPress={() => {}}>
          {children}
          <RtlView style={styles.actions}>
            {actions.map((a) => (
              <Pressable
                key={a.label}
                onPress={a.onPress}
                accessibilityRole="button"
                android_ripple={{ color: colors.ripple }}
                style={styles.action}
              >
                <Text style={[arText(17), { color: colors.accent }]}>{a.label}</Text>
              </Pressable>
            ))}
          </RtlView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** Body helpers so callers keep the reference layout: RTL question, LTR value. */
export function DialogMessage({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <RtlView>
      <Text style={[arText(16), { color: colors.textSecondary }]}>{children}</Text>
    </RtlView>
  );
}

export function DialogLtrValue({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.ltr}>
      <Text style={[styles.value, { color: colors.textPrimary }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, justifyContent: 'center', paddingHorizontal: 26 },
  card: { borderRadius: 18, paddingTop: 24, paddingHorizontal: 26, paddingBottom: 10, gap: 10 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18, marginHorizontal: -10 },
  action: { paddingHorizontal: 10, paddingVertical: 10, borderRadius: 8, overflow: 'hidden' },
  ltr: { direction: 'ltr' },
  value: { fontSize: 19, fontWeight: '700' },
});
