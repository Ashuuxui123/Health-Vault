# Health Vault

A personal health records app built with Expo (React Native + TypeScript) and Expo Router.

## Run it

```bash
npm install
cp .env.example .env.local   # then paste your Supabase URL and publishable key
npx expo start          # press i / a / w for iOS, Android or web
```

First time? Follow [docs/supabase-setup.md](docs/supabase-setup.md) to create
the free Supabase project and get the two keys.

Checks:

```bash
npm run typecheck       # tsc --noEmit
npm run lint            # expo lint
npx expo export --platform web
```

## Layout

- `src/app/` — routes (Expo Router). `_layout.tsx` loads Inter and shows
  `sign-in` until there is a session, then `(app)/`, whose layout defines the
  bottom tabs: Home, Records, Upload, Profile.
- `src/lib/` — Supabase client, auth session (`useAuth`, `signOut`), and the
  `FileStorage` interface for uploaded documents.
- `supabase/migrations/` — database tables, row-level security and the private
  `records` storage bucket.
- `src/constants/theme.ts` — design tokens: navy palette, Inter type scale,
  2px grid spacing, radii, glass and card surfaces, shadows.
- `src/components/` — `GlassView`, `TabBar`, icons, trend bars, Home cards.
- `src/screens/` — screen implementations (`home-screen.tsx`).
- `src/data/` — placeholder data until Supabase is wired up.
- `assets/images/home/` — illustrations exported from the Figma Home frame.

Design source: Figma file `v9sbbcgzwA7bdCpNy3EvhQ`, frame "Health Vault / Home" (18:425).
