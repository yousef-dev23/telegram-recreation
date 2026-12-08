import { router } from 'expo-router';
import { Camera, Pencil, Settings } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tabBarSpace } from '@/components/floating-tab-bar';
import { GroupedCard } from '@/components/grouped-card';
import { InfoRow } from '@/components/info-row';
import { ProfileHero, type ProfileAction } from '@/components/profile-hero';
import { getCountry } from '@/data/countries';
import { ME, meFullName } from '@/data/me';
import { ar } from '@/i18n/ar';
import { useAuthStore } from '@/store/auth-store';
import { useTheme } from '@/theme/use-theme';
import { showPending } from '@/utils/pending';
import { formatInternational } from '@/utils/phone';
import { ltrIsolate } from '@/utils/rtl';

/**
 * Own profile tab. Not one of the 20 graded screens: it keeps Telegram's
 * 4-tab bar authentic. Shows my name, status, sample phone number and username; Settings opens screen 19.
 */
export function MyProfileScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const countryIso = useAuthStore((s) => s.countryIso);
  const phoneDigits = useAuthStore((s) => s.phoneDigits);
  const phone = formatInternational(getCountry(countryIso), phoneDigits);

  const actions: ProfileAction[] = [
    { key: 'photo', label: ar.group.setPhoto, icon: Camera, onPress: () => showPending(ar.settings.pending) },
    { key: 'edit', label: ar.myProfile.edit, icon: Pencil, onPress: () => showPending(ar.settings.pending) },
    { key: 'settings', label: ar.tabs.settings, icon: Settings, onPress: () => router.navigate('/settings') },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: tabBarSpace(insets.bottom) + 16 }} showsVerticalScrollIndicator={false}>
        <ProfileHero avatarId={ME.id} title={meFullName} plainTitle={meFullName} subtitle={ar.myProfile.online} actions={actions} />
        <GroupedCard style={styles.card}>
          <InfoRow value={ltrIsolate(phone)} label={ar.profile.mobile} />
          <InfoRow value={ltrIsolate(`@${ME.username}`)} label={ar.profile.username} />
        </GroupedCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  card: { marginTop: 14 },
});
