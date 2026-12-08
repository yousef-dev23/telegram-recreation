import { router } from 'expo-router';
import {
  BatteryMedium,
  Camera,
  CircleHelp,
  CircleUserRound,
  EllipsisVertical,
  Folder,
  Globe,
  KeyRound,
  Laptop,
  LogOut,
  MessageCircleQuestion,
  MessageSquareText,
  PieChart,
  Search,
  Volume2,
  type LucideIcon,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { tabBarSpace } from '@/components/floating-tab-bar';
import { GroupedCard, SectionHeader } from '@/components/grouped-card';
import { HeaderPill } from '@/components/screen-header';
import { ListRow } from '@/components/list-row';
import { PopupMenu, type PopupMenuItem } from '@/components/popup-menu';
import { getCountry } from '@/data/countries';
import { ME, meFullName } from '@/data/me';
import { ar } from '@/i18n/ar';
import { useAuthStore } from '@/store/auth-store';
import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { showPending } from '@/utils/pending';
import { formatInternational } from '@/utils/phone';
import { SETTINGS_SECTIONS, profileLine, type SettingsRowKey } from './settings-model';

/** Tile colors and icons. */
const ROWS: Record<SettingsRowKey, { icon: LucideIcon; color: string }> = {
  account: { icon: CircleUserRound, color: '#2EA6F0' },
  chat: { icon: MessageSquareText, color: '#F5A623' },
  privacy: { icon: KeyRound, color: '#46C34E' },
  notifications: { icon: Volume2, color: '#EF4B56' },
  data: { icon: PieChart, color: '#3D7FF2' },
  folders: { icon: Folder, color: '#2EA6F0' },
  devices: { icon: Laptop, color: '#2EB9D0' },
  power: { icon: BatteryMedium, color: '#F27A2A' },
  language: { icon: Globe, color: '#A65BEA' },
  ask: { icon: MessageCircleQuestion, color: '#F5A623' },
  faq: { icon: CircleHelp, color: '#2EA6F0' },
};

const SECTION_TITLES = { account: ar.settings.sectionAccount, settings: ar.settings.sectionSettings, help: ar.settings.sectionHelp } as const;

/**
 * Screen 19: Settings. My avatar, name, sample
 * phone number and username; settings in labeled sections with colored tiles. Chat Settings opens
 * Chat Appearance (20); the other sections are outside the assignment and say so. ⋮ → Log out.
 */
export function SettingsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const countryIso = useAuthStore((s) => s.countryIso);
  const phoneDigits = useAuthStore((s) => s.phoneDigits);
  const signOut = useAuthStore((s) => s.signOut);
  const [menuOpen, setMenuOpen] = useState(false);

  const phone = formatInternational(getCountry(countryIso), phoneDigits);
  const onRow = (key: SettingsRowKey) => (key === 'chat' ? router.push('/appearance') : showPending(ar.settings.pending));
  const menu: PopupMenuItem[][] = [[{ key: 'logout', label: ar.common.logOut, icon: LogOut, onPress: signOut }]];

  return (
    <View style={[styles.root, { backgroundColor: colors.bgGrouped }]}>
      <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
        <View />
        <HeaderPill
          actions={[
            { key: 'search', icon: Search, label: ar.settings.search, onPress: () => showPending(ar.settings.pending) },
            { key: 'more', icon: EllipsisVertical, label: ar.common.more, onPress: () => setMenuOpen(true) },
          ]}
        />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: tabBarSpace(insets.bottom) + 16 }} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View>
            <Avatar id={ME.id} name={meFullName} size={110} />
            <Pressable
              onPress={() => showPending(ar.settings.pending)}
              accessibilityRole="button"
              accessibilityLabel={ar.settings.setPhoto}
              style={[styles.camera, { backgroundColor: colors.accent, borderColor: colors.bgGrouped }]}
            >
              <Camera size={18} color="#FFFFFF" strokeWidth={2.2} />
            </Pressable>
          </View>
          <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1} maxFontSizeMultiplier={1.2} accessibilityRole="header">
            {meFullName}
          </Text>
          <Text style={[styles.line, { color: colors.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
            {profileLine(phone, ME.username)}
          </Text>
        </View>

        {SETTINGS_SECTIONS.map((section) => (
          <GroupedCard key={section.key} style={styles.card}>
            <SectionHeader title={SECTION_TITLES[section.key]} />
            {section.rows.map((key) => (
              <ListRow
                key={key}
                label={ar.settings.rows[key].title}
                subtitle={ar.settings.rows[key].subtitle}
                icon={ROWS[key].icon}
                tileColor={ROWS[key].color}
                onPress={() => onRow(key)}
              />
            ))}
          </GroupedCard>
        ))}
      </ScrollView>
      <PopupMenu visible={menuOpen} onClose={() => setMenuOpen(false)} groups={menu} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
  header: { direction: 'ltr', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8, paddingBottom: 4 },
  hero: { alignItems: 'center', paddingHorizontal: 16, paddingBottom: 6 },
  camera: { position: 'absolute', right: -2, bottom: -2, width: 38, height: 38, borderRadius: 19, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 26, lineHeight: 34, fontWeight: weight.bold, marginTop: 12, textAlign: 'center' },
  line: { fontSize: 15, lineHeight: 21, textAlign: 'center' },
  card: { marginTop: 14 },
});
