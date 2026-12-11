# Setting up Supabase (one time, about 10 minutes)

Supabase is the app's backend: it handles sign-in, stores the documents and
keeps the database. One free Supabase project serves you and every friend who
installs the app. Each person only ever sees their own records and files.

## 1. Create the account and project

1. Go to **https://supabase.com** and click **Start your project**.
2. Sign up with GitHub (easiest) or email.
3. Click **New project**.
   - **Name:** `health-vault`
   - **Database password:** click **Generate a password** and save it in your
     password manager. The app never needs it, but you may later.
   - **Region:** pick the one closest to you and your friends (for India,
     **Mumbai** / `ap-south-1`).
   - **Plan:** Free.
4. Click **Create new project** and wait a minute or two while it starts.

## 2. Create the tables and the private file bucket

1. In the left sidebar open **SQL Editor**, then click **New query**.
2. Open [`supabase/migrations/20261211000000_initial_schema.sql`](../supabase/migrations/20261211000000_initial_schema.sql)
   in this repo, copy all of it, and paste it into the editor.
3. Click **Run**. It should finish with "Success. No rows returned".
   Running it twice is harmless.
4. Check: **Table Editor** now lists `profiles`, `records`, `folders`,
   `providers`, `medical_ids`, `share_links` and `ai_usage`, and
   **Storage** lists a bucket called `records` marked private.

### 2b. Run the second update (records with several pages)

Do this once, after step 2 (it is also needed if you set things up before
December 12):

1. **SQL Editor > New query**.
2. Copy all of [`supabase/migrations/20261212000000_records_files_and_folders.sql`](../supabase/migrations/20261212000000_records_files_and_folders.sql),
   paste it and click **Run**. It should say "Success. No rows returned".
3. Check: **Table Editor** now also lists `record_files`.

## 3. Turn off email confirmation (recommended for now)

By default Supabase emails a confirmation link to every new account. The free
email sender only sends a few emails an hour, and the link opens a web page
rather than the app, so friends would get stuck.

1. Open **Authentication** in the sidebar, then **Sign In / Providers**.
2. Click **Email**.
3. Turn **Confirm email** off and click **Save**.

Leave **Enable Email provider** and **Allow new users to sign up** on.

## 4. Copy the two keys into the app

1. Open **Project Settings** (the gear at the bottom of the sidebar), then
   **API Keys**.
2. Copy the **Publishable key** (it starts with `sb_publishable_`).
3. Copy the **Project URL**. It is shown on the project's home page
   (**Connect** button) and under **Project Settings > Data API**. It looks
   like `https://abcdefghijkl.supabase.co`.
4. In the `health-vault` folder on your computer, copy `.env.example` to a new
   file called **`.env.local`** and paste the two values:

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://abcdefghijkl.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

5. Restart the app (`npx expo start`, then press `r`).

`.env.local` is ignored by git, so it never ends up on GitHub. The publishable
key is designed to live inside the app; the row-level security rules are what
keep each person's data private.

**Never** paste the **secret key** (`sb_secret_...`) or the old
`service_role` key into the app or into any file in the repo. Those bypass all
privacy rules. Only server code (the AI function, later) uses them, as a
Supabase secret.

## 5. Try it

Open the app, tap **Continue with email**, and create an account. You land on
Home. Open **Profile** to see the email you signed in with, and **Sign out**
to return to the welcome screen. In Supabase, **Authentication > Users** now
lists your account and **Table Editor > profiles** has a row for it.

## When you build the APK for friends

`.env.local` is only read on your computer. For an EAS build, add the same two
variables to the build, for example:

```
npx eas-cli@latest env:create --name EXPO_PUBLIC_SUPABASE_URL --value https://abcdefghijkl.supabase.co --environment preview --visibility plaintext
npx eas-cli@latest env:create --name EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY --value sb_publishable_... --environment preview --visibility plaintext
```

We will set this up together when we make the first APK.

## What comes later

- **Health AI:** a Supabase Edge Function holds the Anthropic API key as a
  secret, with a daily limit per user (tracked in `ai_usage`) and an optional
  "use my own key" setting.
- **Google Drive storage:** the app saves files through one storage interface
  (`src/lib/file-storage.ts`), and each record remembers which backend holds
  its file, so Drive can be added as an option without moving existing files.
