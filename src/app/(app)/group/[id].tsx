import { useLocalSearchParams } from 'expo-router';

import { GroupInfoScreen } from '@/screens/profile/group-info-screen';

// Screen 13: Group Information. `fromChat=1` when opened from the group's header.
export default function GroupInfoRoute() {
  const { id, fromChat } = useLocalSearchParams<{ id: string; fromChat?: string }>();
  return <GroupInfoScreen chatId={id ?? ''} fromChat={fromChat === '1'} />;
}
