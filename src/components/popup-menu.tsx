import type { LucideIcon } from 'lucide-react-native';
import { Fragment } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radii } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';

export type PopupMenuItem = {
  key: string;
  label: string;
  icon: LucideIcon;
  onPress: () => void;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  /** Item groups, separated by a grey band. */
  groups: PopupMenuItem[][];
};

/**
 * Telegram v13 popup menu anchored to the top-end ⋮ button. RTL rows: icon right, label
 * right-aligned. The menu closes before the item's action runs.
 */
export function PopupMenu({ visible, onClose, groups }: Props) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <Pressable style={[styles.scrim, { backgroundColor: colors.menuScrim }]} onPress={onClose} accessibilityLabel="close" />
      <View
        style={[
          styles.card,
          {
            top: insets.top + 8,
            backgroundColor: colors.surfaceElevated,
            boxShadow: isDark ? undefined : '0px 4px 16px rgba(0,0,0,0.14)',
            borderWidth: isDark ? 1 : 0,
            borderColor: 'rgba(255,255,255,0.05)',
          },
        ]}
        accessibilityRole="menu"
      >
        {groups.map((group, index) => (
          <Fragment key={group[0]?.key ?? index}>
            {index > 0 ? <View style={[styles.band, { backgroundColor: colors.bgGrouped }]} /> : null}
            {group.map(({ key, label, icon: Icon, onPress }) => (
              <Pressable
                key={key}
                onPress={() => {
                  onClose();
                  onPress();
                }}
                accessibilityRole="menuitem"
                accessibilityLabel={label}
                android_ripple={{ color: colors.ripple }}
                style={styles.item}
              >
                <Icon size={24} color={colors.textPrimary} strokeWidth={1.8} />
                <Text style={[arText(16), { color: colors.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </Fragment>
        ))}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill },
  card: {
    position: 'absolute',
    right: 8,
    minWidth: 200,
    borderRadius: radii.card,
    overflow: 'hidden',
    paddingVertical: 4,
  },
  band: { height: 8 },
  item: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    paddingStart: 18,
    paddingEnd: 28,
    gap: 20,
  },
});
