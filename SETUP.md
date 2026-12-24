# RAAZ: The Forgotten — Setup (Supabase + GitHub Pages + APK)

## 1. Supabase (donations backend) — 10 min, free
1. https://supabase.com par sign up (GitHub login easiest). **New project** banao (naam: `raaz`), free plan, region paas wala.
2. Left menu **SQL Editor → New query** → `supabase/schema.sql` ka poora content paste → **Run**.
3. **Authentication → Users → Add user**: apna email + mazboot password, **Auto Confirm User** tick karke banao.
4. SQL Editor mein chalao (email apna daal ke):
   `insert into public.admins (user_id) select id from auth.users where email = 'APNA_EMAIL';`
5. **Authentication → Sign In / Providers** → **Allow new users to sign up = OFF**.
6. **Project Settings → API** se **Project URL** aur **Publishable key** (sb_publishable_...) copy karo.

## 2. Game mein connect karo
`RAAZ_The_Forgotten.html` mein search karo: `const SUPABASE_URL=''` → URL aur key bhar do.
- Web version: file host kar do, bas.
- APK: dobara build — `cd android-app && ./build.sh` (Termux tools: aapt2, javac, d8, apksigner, zip, android-36 jar).
- Jab tak khali hai, form **demo mode** mein device (localStorage) mein save hoga — koi data loss nahi, bas admin panel tak nahi aayega.

## 3. Admin panel (GitHub Pages)
1. Repo GitHub par push karo (is folder mein git ready hai) → **Settings → Pages → Source: Deploy from branch → main / (root)**.
2. Panel URL: `https://omkareshwarsinha.github.io/raaz-the-forgotten/admin/`
3. Pehle **Supabase URL + Publishable key** bhar ke Save karo (browser mein save hota hai), phir admin email/password se login.
4. Flow: **Verify** (GPay mein UTR match) → **Caption copy** → Instagram par @omnintell story post karke donor ko mention → **Story posted**.

## 4. Yaad rakho
- Free Supabase project ~7 din idle par pause ho jata hai → hafte mein ek baar dashboard khol lena (ya baad mein keep-alive Action set karenge).
- QR/UPI: `osinh8781@okaxis` (Om Sinh). Sirf @omnintell brand dikhta hai — personal IG kabhi nahi.
- Portal (CrazyGames/Poki) build bhejoge to Support modal hata dena — unke rules bahar ke payment/link ban karte hain.
- Age/payment account: jahan adult signature chahiye wahan parent/guardian ke saath karo.

## 5. Files
| File | Kaam |
|---|---|
| `RAAZ_The_Forgotten.html` | poora game (v3) |
| `RAAZ_The_Forgotten.apk` | Android app (signed, offline) |
| `admin/index.html` | admin panel |
| `supabase/schema.sql` | database + security rules |
| `docs/` | audit, architecture, tests, security reports |
| `backup/` | untouched original + hash |
