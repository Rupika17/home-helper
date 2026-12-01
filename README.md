# 🏠 Home Helper (React + TypeScript + Vite + Supabase)

Shared household app: pantry, expiry reminders, shopping list, garbage calendar (PDF / .ics import), reminders.

## 1. Supabase (backend)
1. Create a free project at https://supabase.com
2. **SQL Editor** → paste all of `supabase/schema.sql` → **Run**
   (tables, Row Level Security, `create_household` / `join_household` RPC functions, Realtime)
3. **Authentication → Providers**: Email is on by default.
   For quick testing you can switch off "Confirm email"; otherwise users confirm by email.
4. **Project Settings → API**: copy the *Project URL* and the *anon public* key.

## 2. Run locally
```bash
cp .env.example .env      # paste the URL and anon key
npm install
npm run dev
```

## 3. CodeSandbox
Upload this folder (or the zip) via **Create → Import project**, choose the Vite template.
Add the two variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in a `.env` file in the sandbox.

## 4. Family sharing
1. The first person signs up and taps **Create** (household).
2. On **Home → Household** they see the **invite code**.
3. Family members sign up, choose **Join**, and enter the code.
4. Everyone now sees the same data, live (Supabase Realtime).

## Tech
- React, TypeScript, Vite, HTML5, CSS3 (media queries), JavaScript Date API
- Supabase Auth, PostgreSQL, Row Level Security, JS client, RPC, Realtime
- PDF.js (`pdfjs-dist`), `.ics` parsing, Browser Notification API, npm

## iOS and Android app (Capacitor)
```bash
npm install
npx cap add android      # once
npx cap add ios          # once (needs a Mac)
npm run cap:android      # builds the web app, syncs, opens Android Studio
npm run cap:ios          # builds the web app, syncs, opens Xcode
```
After any code change run `npm run cap:sync` again. Reminders are scheduled as local notifications on the phone.
