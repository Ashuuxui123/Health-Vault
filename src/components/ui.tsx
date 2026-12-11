/**
 * Shared building blocks for the Upload, Records and Record screens: buttons,
 * chips, form fields, the sky background, headers and bottom sheets.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassView } from '@/components/glass-view';
import { ChevronDownIcon, ChevronLeftIcon } from '@/components/line-icons';
import {
  Card,
  Colors,
  Fonts,
  Layout,
  PrimaryButton as PrimaryButtonStyle,
  Radius,
  Shadows,
  SkyGradient,
  Spacing,
} from '@/constants/theme';

export function SkyBackground() {
  return (
    <LinearGradient
      colors={SkyGradient.colors}
      locations={SkyGradient.locations}
      style={StyleSheet.absoluteFill}
    />
  );
}

/** Round frosted button on the sky gradient (back, close, share, more). */
export function GlassIconButton({
  label,
  onPress,
  children,
  badge,
  dark,
}: {
  label: string;
  onPress?: () => void;
  children: ReactNode;
  badge?: number;
  dark?: boolean;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6}>
      {dark ? (
        <View style={[styles.iconButton, styles.iconButtonDark]}>{children}</View>
      ) : (
        <GlassView variant="button" style={styles.iconButton}>
          {children}
        </GlassView>
      )}
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/** Back button, centred title and up to two buttons on the right. */
export function ScreenHeader({
  title,
  onBack,
  backIcon,
  right,
  dark,
}: {
  title: string;
  onBack?: () => void;
  backIcon?: ReactNode;
  right?: ReactNode;
  dark?: boolean;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerSide}>
        <GlassIconButton
          label="Back"
          dark={dark}
          onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.navigate('/')))}>
          {backIcon ?? <ChevronLeftIcon color={Colors.white} size={20} strokeWidth={2.2} />}
        </GlassIconButton>
      </View>
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>
      <View style={[styles.headerSide, { alignItems: 'flex-end' }]}>
        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>{right}</View>
      </View>
    </View>
  );
}

type ButtonProps = {
  label: string;
  onPress?: () => void;
  icon?: ReactNode;
  disabled?: boolean;
  busy?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
};

/** Blue gradient pill (Figma "Choose Files", "Save to Vault"). */
export function PrimaryButton({ label, onPress, icon, disabled, busy, style, small }: ButtonProps) {
  const height = small ? 44 : 52;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy }}
      style={({ pressed }) => [
        { borderRadius: height / 2, opacity: disabled ? 0.5 : pressed ? 0.9 : 1 },
        PrimaryButtonStyle.shadow,
        style,
      ]}>
      <LinearGradient
        colors={PrimaryButtonStyle.colors}
        style={[styles.button, { height, borderRadius: height / 2 }]}>
        {busy ? <ActivityIndicator color={Colors.white} /> : icon}
        <Text style={[styles.buttonText, { color: Colors.white }]}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

/** White pill (Figma "Upload another", "Cancel"), navy pill, or red pill. */
export function SecondaryButton({
  label,
  onPress,
  icon,
  disabled,
  busy,
  style,
  small,
  tone = 'light',
}: ButtonProps & { tone?: 'light' | 'navy' | 'danger' | 'grey' }) {
  const height = small ? 44 : 52;
  const bg =
    tone === 'navy'
      ? Colors.navy
      : tone === 'danger'
        ? '#E5484D'
        : tone === 'grey'
          ? '#EEF1F5'
          : Colors.white;
  const fg = tone === 'navy' || tone === 'danger' ? Colors.white : Colors.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { height, borderRadius: height / 2, backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        tone === 'light' && Shadows.cardSmall,
        style,
      ]}>
      {busy ? <ActivityIndicator color={fg} /> : icon}
      <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/** Selectable pill. Selected chips are navy, as in the filter sheet. */
export function Chip({
  label,
  selected,
  onPress,
  onRemove,
  icon,
  tone = 'navy',
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  icon?: ReactNode;
  tone?: 'navy' | 'blue';
}) {
  const selectedBg = tone === 'blue' ? Colors.blue : Colors.navy;
  return (
    <Pressable
      onPress={onPress ?? onRemove}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        selected
          ? { backgroundColor: selectedBg, borderColor: selectedBg }
          : { backgroundColor: Colors.white, borderColor: Colors.border },
      ]}>
      {icon}
      <Text style={[styles.chipText, { color: selected ? Colors.white : Colors.text }]}>{label}</Text>
      {onRemove ? <Text style={[styles.chipText, { color: Colors.white, marginLeft: 2 }]}>✕</Text> : null}
    </Pressable>
  );
}

export function Toggle({
  value,
  onValueChange,
  label,
}: {
  value: boolean;
  onValueChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      accessibilityLabel={label}
      trackColor={{ false: '#D5DBE3', true: Colors.blue }}
      thumbColor={Colors.white}
      {...(Platform.OS === 'web' ? { activeThumbColor: Colors.white } : {})}
    />
  );
}

export function FieldLabel({ children }: { children: string }) {
  return <Text style={styles.fieldLabel}>{children}</Text>;
}

export function TextField({ style, ...props }: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={Colors.placeholder}
      {...props}
      style={[styles.field, props.multiline && styles.fieldMultiline, style]}
    />
  );
}

/** Looks like a field; opens a picker when pressed. */
export function SelectField({
  value,
  placeholder,
  icon,
  trailing,
  onPress,
  label,
}: {
  value?: string | null;
  placeholder: string;
  icon?: ReactNode;
  trailing?: ReactNode;
  onPress: () => void;
  label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.field, styles.select]}>
      {icon}
      <Text
        style={[styles.selectText, { color: value ? Colors.text : Colors.placeholder }]}
        numberOfLines={1}>
        {value || placeholder}
      </Text>
      {trailing ?? <ChevronDownIcon size={18} color={Colors.textSecondary} />}
    </Pressable>
  );
}

/** White frosted card used for lists and forms. */
export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.panel, Shadows.cardSmall, style]}>{children}</View>;
}

/**
 * Bottom sheet over a dimmed screen. `title` and `onCancel` give it the
 * Figma header ("Move to folder ... Cancel").
 */
export function Sheet({
  visible,
  onClose,
  title,
  cancelLabel = 'Cancel',
  children,
  footer,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  cancelLabel?: string | null;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.sheetRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, Spacing.lg) + Spacing.sm }]}>
          <View style={styles.handle} />
          {title || cancelLabel ? (
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle} numberOfLines={2}>
                {title}
              </Text>
              {cancelLabel ? (
                <Pressable onPress={onClose} hitSlop={8} accessibilityRole="button">
                  <Text style={styles.sheetCancel}>{cancelLabel}</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
          {children}
          {footer}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** One tappable row in a sheet or list panel. */
export function ListRow({
  icon,
  title,
  subtitle,
  right,
  onPress,
  danger,
  last,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string | null;
  right?: ReactNode;
  onPress?: () => void;
  danger?: boolean;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.listRow, !last && styles.listRowBorder, pressed && { opacity: 0.7 }]}>
      {icon ? <View style={styles.listIcon}>{icon}</View> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.listTitle, danger && { color: Colors.dangerText }]}>{title}</Text>
        {subtitle ? <Text style={styles.listSubtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </Pressable>
  );
}

export function Radio({ selected }: { selected: boolean }) {
  return (
    <View style={[styles.radio, selected && styles.radioOn]}>
      {selected ? <Text style={styles.radioTick}>✓</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    width: Layout.iconButton,
    height: Layout.iconButton,
    borderRadius: Layout.iconButton / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonDark: { backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  badge: {
    position: 'absolute',
    right: -3,
    top: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: Fonts.semiBold, fontSize: 10, color: Colors.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.screen,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  headerSide: { width: 88 },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: Fonts.semiBold,
    fontSize: 17,
    color: Colors.white,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
  },
  buttonText: { fontFamily: Fonts.semiBold, fontSize: 16 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: Radius.round,
    borderWidth: 1,
  },
  chipText: { fontFamily: Fonts.medium, fontSize: 14 },
  fieldLabel: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.textSecondary, marginBottom: 6 },
  field: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.fieldBg,
    paddingHorizontal: 14,
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.text,
  },
  fieldMultiline: { minHeight: 80, paddingTop: 12, textAlignVertical: 'top' },
  select: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  selectText: { flex: 1, fontFamily: Fonts.medium, fontSize: 15 },
  panel: {
    ...Card,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  sheetRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(7, 20, 47, 0.45)' },
  sheet: {
    backgroundColor: '#F7F9FC',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: Spacing.xl - 4,
    paddingTop: Spacing.sm,
    gap: Spacing.lg,
    maxHeight: '88%',
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: '#C9D0DA' },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.md },
  sheetTitle: { flex: 1, fontFamily: Fonts.semiBold, fontSize: 20, color: Colors.text },
  sheetCancel: { fontFamily: Fonts.medium, fontSize: 15, color: Colors.blue },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
  },
  listRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.hairline },
  listIcon: { width: 24, alignItems: 'center' },
  listTitle: { fontFamily: Fonts.medium, fontSize: 15, color: Colors.text },
  listSubtitle: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.textTertiary },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#B8C0CC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { backgroundColor: Colors.navy, borderColor: Colors.navy },
  radioTick: { color: Colors.white, fontSize: 12, fontFamily: Fonts.semiBold, lineHeight: 14 },
});
