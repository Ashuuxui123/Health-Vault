import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Glass } from '@/constants/theme';

type GlassVariant = keyof typeof Glass;

type Props = {
  variant?: GlassVariant;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/**
 * Frosted glass surface: a blur layer under a translucent white fill and a
 * hairline white border. Pass layout (size, radius, padding) through `style`.
 */
export function GlassView({ variant = 'button', style, children }: Props) {
  const { blur, backgroundColor, borderColor, borderWidth } = Glass[variant];
  return (
    <View style={[styles.base, { borderColor, borderWidth }, style]}>
      <BlurView intensity={blur * 4} tint="light" style={styles.layer} />
      <View style={[styles.layer, { backgroundColor }]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  // zIndex 0 makes a stacking context so the -1 layers stay inside it; on web
  // this keeps plain children (like an <svg>) painted above the blur layers.
  base: { overflow: 'hidden', zIndex: 0 },
  layer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: -1 },
});
