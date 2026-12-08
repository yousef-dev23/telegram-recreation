import { Image, type ImageSource } from 'expo-image';
import { Bookmark } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { resolveImage } from '@/data/assets';
import { useTheme } from '@/theme/use-theme';
import { initials, PEER_COLORS, peerColor } from '@/utils/peer-color';

type Props = {
  id: string;
  name: string;
  size: number;
  source?: ImageSource | number;
  /** Stored image key (`asset:avatar/…`) or URI; falls back to initials when it cannot be resolved. */
  uri?: string;
  /** Saved Messages: white bookmark on the blue peer gradient instead of initials. */
  saved?: boolean;
  /** Green online dot at the bottom-end, ringed with `ringColor` (the surface behind the avatar). */
  online?: boolean;
  ringColor?: string;
};

/** Photo avatar, or Telegram's peer-color gradient circle with white initials. */
export function Avatar({ id, name, size, source: given, uri, saved = false, online = false, ringColor }: Props) {
  const source = given ?? resolveImage(uri);
  const round = { width: size, height: size, borderRadius: size / 2 };
  const color = saved ? PEER_COLORS[5] : peerColor(id);
  const circle = source ? (
    <Image source={source} style={round} contentFit="cover" accessibilityLabel={name} />
  ) : (
    <View
      style={[styles.circle, round, { backgroundImage: `linear-gradient(180deg, ${color.top}, ${color.bottom})` }]}
      accessibilityLabel={name}
    >
      {saved ? (
        <Bookmark size={Math.round(size * 0.44)} color="#FFFFFF" strokeWidth={2} />
      ) : (
        <Text style={[styles.initials, { fontSize: Math.round(size * 0.38) }]} maxFontSizeMultiplier={1} numberOfLines={1}>
          {initials(name)}
        </Text>
      )}
    </View>
  );
  // Always the same tree, with or without the dot: when `online` flipped (selecting an online contact in
  // New Group hides the dot), React reused the outer View for the gradient circle and Android drew the newly
  // added backgroundImage without the rounded clip, so the avatar turned square (device QA 2026-12-05).
  return (
    <View style={round}>
      {circle}
      {online ? <OnlineDot size={size} ringColor={ringColor} /> : null}
    </View>
  );
}

function OnlineDot({ size, ringColor }: { size: number; ringColor?: string }) {
  const { colors } = useTheme();
  const dot = Math.max(10, Math.round(size * 0.28));
  return (
    <View
      style={[
        styles.dot,
        {
          width: dot,
          height: dot,
          borderRadius: dot / 2,
          borderWidth: Math.max(2, Math.round(dot * 0.18)),
          borderColor: ringColor ?? colors.bg,
          backgroundColor: colors.online,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  initials: { color: '#FFFFFF', fontWeight: '700', textAlign: 'center' },
  // Physical bottom-right (Telegram Android's position). `right` is used, not `end`, so the dot does
  // not move when the avatar sits inside an RTL row (nothing flips implicitly).
  dot: { position: 'absolute', bottom: 0, right: 0 },
});
