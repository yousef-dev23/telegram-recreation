import { useLocalSearchParams } from 'expo-router';

import { MediaViewerScreen } from '@/screens/media/media-viewer-screen';

// Screen 11 (viewer/[chatId]?messageId=…). A message id instead of the plan's `index`, so the photo
// stays the same if a new photo arrives while the viewer is open.
export default function ViewerRoute() {
  const { chatId, messageId } = useLocalSearchParams<{ chatId: string; messageId?: string }>();
  return <MediaViewerScreen chatId={chatId ?? ''} messageId={messageId} />;
}
