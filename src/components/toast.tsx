/**
 * Short confirmation at the bottom of the screen ("Moved to Cardiology",
 * "Record deleted · Undo"). Call `showToast` from anywhere; <ToastHost> draws it.
 */
import { useEffect, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StatusDot } from '@/components/line-icons';
import { Colors, Fonts, Layout, Spacing } from '@/constants/theme';

type Toast = { id: number; message: string; action?: { label: string; onPress: () => void } };

let current: Toast | null = null;
const listeners = new Set<() => void>();
let seq = 0;

function emit() {
  listeners.forEach((l) => l());
}

export function showToast(message: string, action?: Toast['action']) {
  seq += 1;
  current = { id: seq, message, action };
  emit();
}

function hide(id: number) {
  if (current?.id === id) {
    current = null;
    emit();
  }
}

export function ToastHost({ aboveTabBar }: { aboveTabBar?: boolean }) {
  const toast = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => current,
  );
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => hide(toast.id), toast.action ? 6000 : 3000);
    return () => clearTimeout(t);
  }, [toast]);

  if (!toast) return null;
  const bottom = Math.max(insets.bottom, Spacing.lg) + (aboveTabBar ? Layout.tabBarHeight + Spacing.xl : Spacing.sm);
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom }]}>
      <View style={styles.toast} accessibilityLiveRegion="polite" accessibilityRole="alert">
        <StatusDot tone="ok" size={18} />
        <Text style={styles.text} numberOfLines={2}>
          {toast.message}
        </Text>
        {toast.action ? (
          <Pressable
            onPress={() => {
              toast.action?.onPress();
              hide(toast.id);
            }}
            hitSlop={8}
            accessibilityRole="button">
            <Text style={styles.action}>{toast.action.label}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: Spacing.screen, right: Spacing.screen, alignItems: 'center' },
  toast: {
    width: '100%',
    maxWidth: 420,
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: Colors.navy,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  text: { flex: 1, fontFamily: Fonts.medium, fontSize: 14, color: Colors.white },
  action: { fontFamily: Fonts.semiBold, fontSize: 14, color: '#8DB8F5' },
});
