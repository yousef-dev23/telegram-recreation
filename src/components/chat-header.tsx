import { ArrowLeft, BellOff, EllipsisVertical } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ar } from '@/i18n/ar';
import { sizes, weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { Avatar } from './avatar';
import { HeaderButton } from './header-button';

type Props = {
  title: string;
  /** Unmodified title for initials and accessibility. */
  plainTitle: string;
  subtitle?: string;
  subtitleHighlighted?: boolean;
  avatarId: string;
  avatarUri?: string;
  saved?: boolean;
  muted?: boolean;
  onBack: () => void;
  onMore: () => void;
  /** Opens the profile / info screen. Without it the pill is not pressable (Saved Messages). */
  onPress?: () => void;
};

/**
 * Floating conversation header: back circle, a pill with avatar + title +
 * status, and ⋮. Tapping the pill opens the contact profile / group or channel info (screens 8,
 * 12, 16). Without `onPress` (Saved Messages) it is a plain view with no ripple, so it does not look tappable.
 * LTR header: avatar on the left of the pill, title and status left-aligned next to it, as in the reference.
 */
export function ChatHeader({ title, plainTitle, subtitle, subtitleHighlighted, avatarId, avatarUri, saved, muted, onBack, onMore, onPress }: Props) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const floating = {
    backgroundColor: colors.surfaceElevated,
    boxShadow: isDark ? undefined : '0px 2px 8px rgba(0,0,0,0.08)',
    borderWidth: isDark ? 1 : 0,
    borderColor: 'rgba(255,255,255,0.04)',
  };
  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 6 }]} pointerEvents="box-none">
      <HeaderButton icon={ArrowLeft} onPress={onBack} accessibilityLabel={ar.common.back} />
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={[plainTitle, subtitle].filter(Boolean).join('، ')}
        accessibilityHint={onPress ? ar.profile.openProfile : undefined}
        android_ripple={onPress ? { color: colors.ripple } : undefined}
        style={[styles.pill, floating]}
      >
        <Avatar id={avatarId} uri={avatarUri} name={plainTitle} size={40} saved={saved} />
        <View style={styles.text}>
          <View style={styles.titleLine}>
            <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
              {title}
            </Text>
            {muted ? <BellOff size={14} color={colors.textTertiary} strokeWidth={2} accessibilityLabel={ar.chat.muted} /> : null}
          </View>
          {subtitle ? (
            <Text
              style={[styles.subtitle, { color: subtitleHighlighted ? colors.accent : colors.textSecondary }]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </Pressable>
      <HeaderButton icon={EllipsisVertical} onPress={onMore} accessibilityLabel={ar.common.more} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 0, left: 0, right: 0, direction: 'ltr', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingBottom: 6 },
  pill: { flex: 1, height: sizes.headerButton, borderRadius: sizes.headerButton / 2, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', paddingStart: 4, paddingEnd: 14, gap: 10 },
  text: { flex: 1, minWidth: 0 },
  titleLine: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  // LTR pill: 'left' is a real left edge; Arabic and Latin titles start next to the avatar (reference).
  title: { flexShrink: 1, fontSize: 16, lineHeight: 21, fontWeight: weight.bold, textAlign: 'left' },
  subtitle: { fontSize: 13, lineHeight: 17, textAlign: 'left' },
});
