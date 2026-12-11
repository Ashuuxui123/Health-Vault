import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card, Colors, Fonts, Radius, Shadows, SkyGradient, Spacing, Type } from '@/constants/theme';

type Props = {
  title: string;
  subtitle?: string;
  action?: { label: string; onPress: () => void };
};

/** Stand-in for tabs that are not built yet. */
export function PlaceholderScreen({ title, subtitle = 'Coming soon.', action }: Props) {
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
        <Text style={[Type.meta, { color: Colors.textOnDarkSoft }]}>{subtitle}</Text>
        {action ? (
          <Pressable
            accessibilityRole="button"
            onPress={action.onPress}
            style={({ pressed }) => [styles.action, pressed && { opacity: 0.8 }]}>
            <Text style={styles.actionLabel}>{action.label}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.screen, gap: Spacing.xs },
  action: {
    ...Card,
    ...Shadows.cardSmall,
    alignSelf: 'flex-start',
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    height: 44,
    borderRadius: Radius.lg,
    justifyContent: 'center',
  },
  actionLabel: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.navy },
});
