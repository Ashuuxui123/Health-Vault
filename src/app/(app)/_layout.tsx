import { Stack } from 'expo-router';
import { View } from 'react-native';

import { ToastHost } from '@/components/toast';

/** Signed-in area: the tabs, plus full-screen steps that hide the tab bar. */
export default function AppLayout() {
  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="upload/scan" options={{ animation: 'fade', presentation: 'fullScreenModal' }} />
        <Stack.Screen name="upload/files" />
        <Stack.Screen name="upload/review" />
        <Stack.Screen name="record/[id]/index" />
        <Stack.Screen name="record/[id]/edit" />
        <Stack.Screen name="record/[id]/view" options={{ animation: 'fade', presentation: 'fullScreenModal' }} />
      </Stack>
      <ToastHost aboveTabBar />
    </View>
  );
}
