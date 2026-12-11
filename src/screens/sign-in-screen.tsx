import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MailIcon, ShieldCheckIcon } from '@/components/icons';
import {
  Card,
  Colors,
  Fonts,
  PrimaryButton,
  Radius,
  Spacing,
  WelcomeGradient,
} from '@/constants/theme';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const mascot = require('@/assets/images/welcome/mascot.png');

const POINTS = [
  'Private to your account',
  'Ask questions about your reports',
  'Share with doctors in one tap',
];

/** welcome: the Figma frame. signIn / signUp: same frame with the email form in place of the points. */
type Step = 'welcome' | 'signIn' | 'signUp';

/**
 * Welcome & sign in (Figma 68:2271).
 *
 * The Figma frame offers Face ID and phone number. Face ID can only unlock an
 * account that already exists on the device, and phone sign-in needs a paid
 * SMS provider, so the first sign-in uses email and password. The two buttons
 * keep the Figma styles.
 */
export function SignInScreen() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>('welcome');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: 'error' | 'info' } | null>(null);

  const isForm = step !== 'welcome';
  const isSignUp = step === 'signUp';

  function go(next: Step) {
    setMessage(null);
    setStep(next);
  }

  async function submit() {
    if (!supabase) return;
    const trimmed = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(trimmed)) {
      setMessage({ text: 'Enter a valid email address.', tone: 'error' });
      return;
    }
    if (password.length < 8) {
      setMessage({ text: 'Use a password of at least 8 characters.', tone: 'error' });
      return;
    }

    setBusy(true);
    setMessage(null);
    const result = isSignUp
      ? await supabase.auth.signUp({ email: trimmed, password })
      : await supabase.auth.signInWithPassword({ email: trimmed, password });
    setBusy(false);

    if (result.error) {
      setMessage({ text: friendlyError(result.error.message), tone: 'error' });
    } else if (isSignUp && !result.data.session) {
      // Email confirmation is turned on in Supabase.
      setMessage({ text: 'Check your email to confirm your account, then sign in.', tone: 'info' });
      setStep('signIn');
    }
    // On success the auth listener swaps this screen for Home.
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={WelcomeGradient.colors}
        locations={WelcomeGradient.locations}
        style={StyleSheet.absoluteFill}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingTop: insets.top + 40, paddingBottom: insets.bottom + Spacing.xl },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Image
            source={mascot}
            style={isForm ? styles.mascotSmall : styles.mascot}
            contentFit="contain"
            accessibilityIgnoresInvertColors
          />
          <Text style={styles.title}>Health Vault</Text>
          <Text style={styles.subtitle}>
            {isForm
              ? isSignUp
                ? 'Create your account to keep your records safe.'
                : 'Welcome back. Sign in to see your records.'
              : 'All your medical records, safe and organized in one place.'}
          </Text>

          {isForm ? (
            <View style={styles.form}>
              <Field
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
              />
              <Field
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                secureTextEntry
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                textContentType={isSignUp ? 'newPassword' : 'password'}
                onSubmitEditing={submit}
              />
            </View>
          ) : (
            <View style={styles.points}>
              {POINTS.map((point) => (
                <View key={point} style={styles.point}>
                  <ShieldCheckIcon />
                  <Text style={styles.pointText}>{point}</Text>
                </View>
              ))}
            </View>
          )}

          {message ? (
            <Text
              style={[styles.message, message.tone === 'error' && { color: Colors.danger }]}
              accessibilityLiveRegion="polite">
              {message.text}
            </Text>
          ) : null}

          <View style={styles.spacer} />

          {!isSupabaseConfigured ? (
            <Text style={styles.setupNote}>
              Supabase is not connected yet. Add your keys to .env.local (see
              docs/supabase-setup.md) and restart the app.
            </Text>
          ) : null}

          {step === 'welcome' ? (
            <>
              <PrimaryCta
                label="Continue with email"
                icon={<MailIcon />}
                onPress={() => go('signUp')}
                disabled={!isSupabaseConfigured}
              />
              <SecondaryCta label="I already have an account" onPress={() => go('signIn')} disabled={!isSupabaseConfigured} />
            </>
          ) : (
            <>
              <PrimaryCta
                label={isSignUp ? 'Create account' : 'Sign in'}
                onPress={submit}
                busy={busy}
              />
              <SecondaryCta
                label={isSignUp ? 'I already have an account' : 'Create a new account'}
                onPress={() => go(isSignUp ? 'signIn' : 'signUp')}
              />
              <Pressable accessibilityRole="button" onPress={() => go('welcome')} hitSlop={8}>
                <Text style={styles.back}>Back</Text>
              </Pressable>
            </>
          )}

          <Text style={styles.legal}>By continuing you agree to the Terms and Privacy Policy.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function Field(props: React.ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      autoCapitalize="none"
      autoCorrect={false}
      placeholderTextColor={Colors.textInactive}
      style={styles.field}
      {...props}
    />
  );
}

function PrimaryCta({
  label,
  icon,
  onPress,
  busy,
  disabled,
}: {
  label: string;
  icon?: ReactNode;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy, disabled }}
      onPress={onPress}
      disabled={busy || disabled}
      style={({ pressed }) => [
        styles.primaryShadow,
        (pressed || disabled) && { opacity: disabled ? 0.5 : 0.85 },
      ]}>
      <LinearGradient colors={PrimaryButton.colors} style={styles.button}>
        {busy ? (
          <ActivityIndicator color={Colors.white} />
        ) : (
          <>
            {icon}
            <Text style={[styles.buttonLabel, { color: Colors.white }]}>{label}</Text>
          </>
        )}
      </LinearGradient>
    </Pressable>
  );
}

function SecondaryCta({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        styles.secondary,
        (pressed || disabled) && { opacity: disabled ? 0.5 : 0.85 },
      ]}>
      <Text style={[styles.buttonLabel, { color: Colors.navy }]}>{label}</Text>
    </Pressable>
  );
}

function friendlyError(message: string) {
  if (/invalid login credentials/i.test(message)) return 'That email and password do not match.';
  if (/already registered/i.test(message)) return 'This email already has an account. Sign in instead.';
  if (/email not confirmed/i.test(message)) return 'Confirm your email first, using the link we sent.';
  if (/network|fetch/i.test(message)) return 'No connection. Check your internet and try again.';
  return message;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: Spacing.screen,
  },
  mascot: { width: 230, height: 230 },
  mascotSmall: { width: 140, height: 140 },
  title: { fontFamily: Fonts.semiBold, fontSize: 32, color: Colors.ink },
  subtitle: {
    width: 290,
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 21,
    color: Colors.slate,
    textAlign: 'center',
  },
  points: { alignSelf: 'stretch', gap: 10, paddingTop: 10 },
  point: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  pointText: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.ink },
  form: { alignSelf: 'stretch', gap: 10, paddingTop: 10 },
  field: {
    ...Card,
    height: 52,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.ink,
  },
  message: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.slate,
    textAlign: 'center',
  },
  spacer: { flex: 1, minHeight: Spacing.lg },
  setupNote: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.danger,
    textAlign: 'center',
  },
  primaryShadow: { alignSelf: 'stretch', borderRadius: 26, ...PrimaryButton.shadow },
  button: {
    alignSelf: 'stretch',
    height: 54,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    overflow: 'hidden',
  },
  secondary: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: Colors.white,
    shadowColor: '#1E3A5F',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 2,
  },
  buttonLabel: { fontFamily: Fonts.semiBold, fontSize: 15 },
  back: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.navyLink },
  legal: {
    width: 300,
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 15,
    color: Colors.textLegal,
    textAlign: 'center',
  },
});
