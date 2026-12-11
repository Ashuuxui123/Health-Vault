import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';

import { TabBar, TabButton } from '@/components/tab-bar';

/** Signed-in area: the four main tabs under the glass tab bar. */
export default function AppLayout() {
  return (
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
  );
}
