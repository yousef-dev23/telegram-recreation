import { useLocalSearchParams } from 'expo-router';

import { ChannelInfoScreen } from '@/screens/profile/channel-info-screen';

// Screen 17: Channel Information. `fromChat=1` when opened from the feed header.
export default function ChannelInfoRoute() {
  const { id, fromChat } = useLocalSearchParams<{ id: string; fromChat?: string }>();
  return <ChannelInfoScreen chatId={id ?? ''} fromChat={fromChat === '1'} />;
}
