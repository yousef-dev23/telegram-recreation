import { useLocalSearchParams } from 'expo-router';

import { SharedMediaScreen } from '@/screens/media/shared-media-screen';
import type { SharedMediaTab } from '@/utils/open-chat';

const TABS: readonly SharedMediaTab[] = ['media', 'files', 'links'];

// Screen 10 (media/[chatId]?tab=media|files|links). Unknown tab → media.
export default function SharedMediaRoute() {
  const { chatId, tab } = useLocalSearchParams<{ chatId: string; tab?: string }>();
  const initialTab = TABS.find((t) => t === tab) ?? 'media';
  return <SharedMediaScreen chatId={chatId ?? ''} initialTab={initialTab} />;
}
