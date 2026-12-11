import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** True once `.env.local` has the Supabase URL and publishable key. */
export const isSupabaseConfigured = Boolean(url && key);

/**
 * The one Supabase client for the app. It is null until the keys are set, so
 * the sign-in screen can explain what is missing instead of crashing.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, key!, {
      auth: {
        // AsyncStorage needs `window` on web; during static rendering there is
        // none, so let supabase-js fall back to memory there.
        storage: Platform.OS === 'web' && typeof window === 'undefined' ? undefined : AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

/** Name of the private Storage bucket that holds every user's files. */
export const RECORDS_BUCKET = 'records';
