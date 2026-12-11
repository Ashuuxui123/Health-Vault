import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, SkyGradient, Spacing, Type } from '@/constants/theme';

/** Stand-in for tabs that are not built yet. */
export function PlaceholderScreen({ title }: { title: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={SkyGradient.colors}
        locations={SkyGradient.locations}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.content, { paddingTop: insets.top + Spacing.lg }]}>
        <Text style={Type.greeting}>{title}</Text>
        <Text style={[Type.meta, { color: Colors.textOnDarkSoft }]}>Coming soon.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.screen, gap: Spacing.xs },
});
