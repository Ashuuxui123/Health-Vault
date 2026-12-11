import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { TabListProps, TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps, ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { GlassView } from '@/components/glass-view';
import { CloudUploadIcon, FolderIcon, HomeIcon, ProfileIcon } from '@/components/icons';
import { Colors, Layout, Radius, Shadows, Spacing, Type } from '@/constants/theme';
import { HomeImages } from '@/data/home';

/** Space to leave under scroll content so the floating bar never covers it. */
export const TAB_BAR_CLEARANCE = Layout.tabBarHeight + Spacing.xxl + Spacing.sm;

type IconComponent = ComponentType<{ size?: number; color?: string }>;

export const TAB_ICONS: Record<string, IconComponent> = {
  Home: HomeIcon,
  Records: FolderIcon,
  Upload: CloudUploadIcon,
  Profile: ProfileIcon,
};

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & {
  label: keyof typeof TAB_ICONS;
};

/** One tab. The active tab gets a soft blue glow and a glassy pill. */
export function TabButton({ label, isFocused, ref, ...props }: TabButtonProps) {
  const Icon = TAB_ICONS[label];
  return (
    <Pressable
      ref={ref}
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={label}
      style={[styles.tab, isFocused && styles.tabActive]}>
      {isFocused && (
        <>
          <ActiveGlow />
          <LinearGradient
            colors={['rgba(214, 228, 243, 0.2)', 'rgba(238, 243, 249, 0.2)']}
            style={[StyleSheet.absoluteFill, { borderRadius: 26 }]}
          />
        </>
      )}
      <Icon size={20} color={isFocused ? Colors.white : Colors.slate} />
      <Text style={[Type.tab, { color: isFocused ? Colors.white : Colors.textInactive }]}>{label}</Text>
    </Pressable>
  );
}

/** Blurred blue ellipse (Figma: 75×43, #4F95EA→#5F9EE9 at 76%, blur 17). */
function ActiveGlow() {
  return (
    <View pointerEvents="none" style={styles.glow}>
      <Svg width={120} height={88}>
        <Defs>
          <RadialGradient id="tabGlow" cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={Colors.blueGlow} stopOpacity={0.76} />
            <Stop offset="0.45" stopColor="#5F9EE9" stopOpacity={0.6} />
            <Stop offset="1" stopColor="#5F9EE9" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={60} cy={44} rx={60} ry={44} fill="url(#tabGlow)" />
      </Svg>
    </View>
  );
}

/**
 * Floating bottom navigation: a frosted pill of tabs plus the Health AI button.
 * Rendered by <TabList asChild>, so it receives the tab triggers as children.
 */
export function TabBar({ children, style, ...props }: TabListProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      {...props}
      style={[styles.container, { bottom: Math.max(insets.bottom, Spacing.lg) + Spacing.xs }]}
      pointerEvents="box-none">
      <View style={[styles.barShadow, Shadows.bar]}>
        <GlassView variant="bar" style={styles.bar}>
          {children}
        </GlassView>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Ask Health AI" style={styles.ai}>
        <Image source={HomeImages.healthAi} style={styles.aiImage} contentFit="contain" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    alignSelf: 'center',
    maxWidth: Layout.contentWidth + Spacing.screen * 2,
    paddingHorizontal: Spacing.screen,
    width: '100%',
    marginHorizontal: 'auto',
  },
  barShadow: { borderRadius: Radius.pill },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.pill,
  },
  tab: {
    width: 64,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xxs,
  },
  tabActive: {
    width: 'auto',
    paddingHorizontal: Spacing.xl,
    ...Shadows.activeTab,
  },
  glow: {
    position: 'absolute',
    width: 120,
    height: 88,
    left: '50%',
    top: '50%',
    marginLeft: -60,
    marginTop: -46,
  },
  ai: { width: Layout.healthAiButton, height: Layout.healthAiButton },
  aiImage: { position: 'absolute', left: -24, top: -14, width: 112, height: 112 },
});
