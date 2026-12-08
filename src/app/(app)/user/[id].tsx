import { useLocalSearchParams } from 'expo-router';

import { ContactProfileScreen } from '@/screens/profile/contact-profile-screen';

// Screen 9 (user/[id]). `fromChat=1` when opened from that contact's chat header.
export default function UserRoute() {
  const { id, fromChat } = useLocalSearchParams<{ id: string; fromChat?: string }>();
  return <ContactProfileScreen userId={id ?? ''} fromChat={fromChat === '1'} />;
}
