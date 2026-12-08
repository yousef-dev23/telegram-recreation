import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { Avatar } from './avatar';

export type ProfileAction = { key: string; label: string; icon: LucideIcon; onPress: () => void };

type Props = {
  avatarId: string;
  avatarUri?: string;
  title: string;
  /** Unmodified title for initials and accessibility. */
  plainTitle: string;
  subtitle?: string;
  subtitleHighlighted?: boolean;
  /** Extra line under the title (e.g. a verified badge); optional. */
  badge?: ReactNode;
  actions: ProfileAction[];
};

/**
 * Profile top block shared by Contact Profile (9), Group Information (13) and Channel Information (17):
 * large avatar, centered name and status, and a row of white action tiles.
 * The tile row is NOT mirrored, as in Telegram (first action on the left).
 */
export function ProfileHero({ avatarId, avatarUri, title, plainTitle, subtitle, subtitleHighlighted, badge, actions }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <Avatar id={avatarId} uri={avatarUri} name={plainTitle} size={110} />
      <View style={styles.titleLine}>
        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={2} maxFontSizeMultiplier={1.2} accessibilityRole="header">
          {title}
        </Text>
        {badge}
      </View>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: subtitleHighlighted ? colors.accent : colors.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {subtitle}
        </Text>
      ) : null}
      <View style={styles.tiles}>
        {actions.map((a) => (
          <ActionTile key={a.key} action={a} />
        ))}
      </View>
    </View>
  );
}

function ActionTile({ action }: { action: ProfileAction }) {
  const { colors } = useTheme();
  const Icon = action.icon;
  return (
    <Pressable
      onPress={action.onPress}
      accessibilityRole="button"
      accessibilityLabel={action.label}
      android_ripple={{ color: colors.ripple }}
      style={[styles.tile, { backgroundColor: colors.surface }]}
    >
      <Icon size={26} color={colors.textPrimary} strokeWidth={1.9} />
      <Text style={[styles.tileLabel, { color: colors.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
        {action.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: 12, paddingTop: 4 },
  titleLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14, paddingHorizontal: 24 },
  // Centered: alignment is direction-independent, Arabic and Latin names both sit in the middle.
  title: { fontSize: 24, lineHeight: 32, fontWeight: weight.bold, textAlign: 'center', flexShrink: 1 },
  subtitle: { fontSize: 15, lineHeight: 21, marginTop: 2, textAlign: 'center' },
  tiles: { direction: 'ltr', flexDirection: 'row', gap: 10, alignSelf: 'stretch', marginTop: 20 },
  tile: { flex: 1, minHeight: 74, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 4, overflow: 'hidden' },
  tileLabel: { fontSize: 14, lineHeight: 19, textAlign: 'center' },
});
