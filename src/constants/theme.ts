/**
 * Health Vault design tokens.
 *
 * Source of truth: Figma file "Mobile UI Recreations" (v9sbbcgzwA7bdCpNy3EvhQ),
 * hi-fi frame "Health Vault / Home" (18:425), plus the design conventions in
 * the project handoff brief. Every spacing/size value sits on a 2px grid.
 */
import type { TextStyle, ViewStyle } from 'react-native';

/** 2px base grid. Use `grid(n)` for one-off values: grid(5) === 10. */
export const GRID = 2;
export const grid = (n: number) => n * GRID;

export const Colors = {
  // Navy palette
  navy: '#0F2345',
  navyAlt: '#002147',
  navyLink: '#122243', // "See all" / "View all" links
  navyDeep: '#07142F', // dark feature bands
  navyChart: '#1A3150',
  navyChartAlt: '#1E4E8C',
  blueAccent: '#3B7BC8', // quick-action icons
  blueGlow: '#4F95EA', // active tab glow
  slate: '#4D5B6B', // card labels, outline icons
  slateSearch: 'rgba(51, 71, 91, 0.74)', // #33475BBD
  slateSearchIcon: '#33475B',
  mint: '#EEF8F9',

  // Text
  text: '#000000',
  textSecondary: '#4D4D4D',
  textTertiary: '#656565',
  textInactive: '#878787',
  textOnDark: '#FFFFFF',
  textOnDarkMuted: 'rgba(255, 255, 255, 0.85)', // #FFFFFFD9
  textOnDarkSoft: 'rgba(255, 255, 255, 0.95)', // #FFFFFFF2

  // Status
  danger: '#EF4444',
  dangerText: '#DC2F3C',
  success: '#15803D',
  successBright: '#22A55B',
  warning: '#F59E0B',
  warningBg: '#FDF3D7',
  warningText: '#8A4B08',

  // Upload, Records and Record screens
  blue: '#1F6FEB', // links, selected state, progress
  blueSoft: '#E6EFFC',
  border: '#E3E8EF',
  hairline: '#EDF0F4',
  fieldBg: '#FFFFFF',
  placeholder: '#9AA4B2',
  viewerBg: '#111827',

  // Welcome screen
  ink: '#0D1B2A',
  textLegal: '#6B7280',

  // Chart bars
  chartLight: '#7C9CC4',
  chartLightAlt: '#7FA8DA',

  // Record type tiles
  tileBlood: '#F0DAE7',
  tileScan: '#BDE4FB',

  white: '#FFFFFF',
  background: '#F6F8FB',
} as const;

/** Home screen sky gradient (top to bottom). */
export const SkyGradient = {
  colors: ['#4681B4', '#95BBE2', '#E4ECF4', '#F4F7FA', '#F6F8FB'] as const,
  locations: [0, 0.3, 0.55, 0.75, 1] as const,
};

/** Welcome & sign-in sky gradient (Figma 68:2271). */
export const WelcomeGradient = {
  colors: ['#4681B4', '#8FB6DF', '#E1EAF4', '#F3F6FA', '#F6F8FB'] as const,
  locations: [0, 0.2, 0.4, 0.6, 1] as const,
};

/** Primary call-to-action button (Figma "Continue with Face ID"). */
export const PrimaryButton = {
  colors: ['#3B8BF5', '#1566E0'] as const,
  shadow: {
    shadowColor: '#1466E0',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 18,
    elevation: 6,
  },
} as const;

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  /** Side padding of every screen (content width 358 on a 390 frame). */
  screen: 16,
  /** Gap between Home sections (Figma hi-fi uses 24). */
  section: 24,
  /** Section title to its content. */
  sectionTitle: 12,
  /** Gap between cards in a row. */
  cardGap: 16,
  cardGapTight: 8,
} as const;

export const Radius = {
  sm: 8,
  md: 16,
  lg: 24,
  pill: 32,
  round: 999,
} as const;

export const Fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
} as const;

export const Type = {
  greeting: { fontFamily: Fonts.regular, fontSize: 27, color: Colors.textOnDark },
  hero: { fontFamily: Fonts.semiBold, fontSize: 40, color: Colors.textOnDark },
  eyebrow: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    letterSpacing: 0.96,
    textTransform: 'uppercase',
  },
  sectionTitle: { fontFamily: Fonts.medium, fontSize: 18, color: Colors.text },
  statValue: { fontFamily: Fonts.medium, fontSize: 32, lineHeight: 40, color: Colors.text },
  cardTitle: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.text },
  label: { fontFamily: Fonts.medium, fontSize: 12, color: Colors.text },
  link: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    letterSpacing: 0.48,
    color: Colors.navyLink,
  },
  meta: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.textSecondary },
  metaSmall: { fontFamily: Fonts.regular, fontSize: 10, color: Colors.textSecondary },
  tab: { fontFamily: Fonts.medium, fontSize: 12 },
  badge: { fontFamily: Fonts.semiBold, fontSize: 10, color: Colors.white },
} satisfies Record<string, TextStyle>;

/** Frosted glass surfaces. Pair with <GlassView>, which adds the blur. */
export const Glass = {
  /** Round icon buttons on the sky gradient. */
  button: {
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    borderColor: 'rgba(255, 255, 255, 0.4)',
    borderWidth: 1,
    blur: 8,
  },
  /** Search field. */
  field: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderColor: Colors.white,
    borderWidth: 1,
    blur: 8,
  },
  /** Bottom tab bar. */
  bar: {
    backgroundColor: 'rgba(255, 255, 255, 0.77)',
    borderColor: Colors.white,
    borderWidth: 1,
    blur: 16,
  },
} as const;

/** Frosted white cards. */
export const Card = {
  backgroundColor: 'rgba(255, 255, 255, 0.92)',
  borderColor: Colors.white,
  borderWidth: 1,
} as const;

const shadowColor = '#1E3A5F';

export const Shadows = {
  /** Stat cards: 0 8 12 #1E3A5F @ 8%. */
  card: {
    shadowColor,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  /** Small cards: 0 6 8 #1E3A5F @ 6%. */
  cardSmall: {
    shadowColor,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  /** Tab bar: 0 10 30 #1E3A5F @ 12%. */
  bar: {
    shadowColor,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 30,
    elevation: 8,
  },
  /** Active tab: 0 2 6 #1E3A5F @ 10%. */
  activeTab: {
    shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
} satisfies Record<string, ViewStyle>;

export const Layout = {
  frameWidth: 390,
  contentWidth: 358,
  iconButton: 40,
  tabBarHeight: 60,
  healthAiButton: 64,
} as const;
