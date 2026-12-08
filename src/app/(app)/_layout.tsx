import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Media Viewer fades in over black, like Telegram's photo viewer. */}
      <Stack.Screen name="viewer/[chatId]" options={{ animation: 'fade', contentStyle: { backgroundColor: '#000000' } }} />
    </Stack>
  );
}
