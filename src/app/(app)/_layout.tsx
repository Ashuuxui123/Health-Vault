import { Stack } from 'expo-router';

/** Signed-in area: the tabs, plus full-screen steps that hide the tab bar. */
export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="upload/scan" options={{ animation: 'fade', presentation: 'fullScreenModal' }} />
      <Stack.Screen name="upload/files" />
      <Stack.Screen name="upload/review" />
    </Stack>
  );
}
