import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  useFonts,
} from '@expo-google-fonts/inter';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TabBar, TabButton } from '@/components/tab-bar';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <Tabs>
        <TabSlot style={{ flex: 1 }} />
        <TabList asChild>
          <TabBar>
            <TabTrigger name="index" href="/" asChild>
              <TabButton label="Home" />
            </TabTrigger>
            <TabTrigger name="records" href="/records" asChild>
              <TabButton label="Records" />
            </TabTrigger>
            <TabTrigger name="upload" href="/upload" asChild>
              <TabButton label="Upload" />
            </TabTrigger>
            <TabTrigger name="profile" href="/profile" asChild>
              <TabButton label="Profile" />
            </TabTrigger>
          </TabBar>
        </TabList>
      </Tabs>
    </SafeAreaProvider>
  );
}
