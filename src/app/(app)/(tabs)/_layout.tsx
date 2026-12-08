import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { CircleUser, Settings } from 'lucide-react-native';

import { Avatar } from '@/components/avatar';
import { ChatsTabIcon } from '@/components/chats-tab-icon';
import { FloatingTabBar } from '@/components/floating-tab-bar';
import { ME, meFullName } from '@/data/me';
import { ar } from '@/i18n/ar';
import { unreadChatsCount } from '@/store/chat-selectors';
import { useChatStore } from '@/store/chat-store';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <FloatingTabBar {...props} />}>
      <Tabs.Screen
        name="index"
        options={{ title: ar.tabs.chats, tabBarIcon: (props) => <ChatsTabBarIcon {...props} /> }}
      />
      <Tabs.Screen
        name="contacts"
        options={{ title: ar.tabs.contacts, tabBarIcon: ({ color, size }) => <CircleUser size={size} color={color} strokeWidth={1.8} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: ar.tabs.settings, tabBarIcon: ({ color, size }) => <Settings size={size} color={color} strokeWidth={1.8} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: ar.tabs.profile, tabBarIcon: ({ size }) => <Avatar id={ME.id} name={meFullName} size={size} /> }}
      />
    </Tabs>
  );
}

/** Double-bubble Chats icon with the unread-chats badge (a number, so the selector result is stable). */
function ChatsTabBarIcon({ focused, color, size }: { focused: boolean; color: ColorValue; size: number }) {
  const unread = useChatStore((s) => unreadChatsCount(s.chats));
  return <ChatsTabIcon focused={focused} color={color} size={size} badge={unread} />;
}
