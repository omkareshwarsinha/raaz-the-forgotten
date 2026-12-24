# Security Report

## Scope: donation backend (Supabase) + clients
- **No service-role/secret keys anywhere in client code** (verified by test: game + admin panel grep clean).
- Anon/publishable key is public by design. Protection = PostgreSQL **Row Level Security**:
  - `donations`: anon INSERT only (status forced `pending`); SELECT/UPDATE/DELETE only for authenticated users in `admins` table via `is_admin()` (security-definer).
  - Storage bucket `donations` is **private**: public INSERT for proof uploads; SELECT/UPDATE only admin; admin reads via short-lived signed URLs (600s).
- Admin panel: Supabase Auth email+password; public sign-ups must be disabled (SETUP.md step). Session tokens in localStorage (standard for static panels; use a strong unique password).
- Form hygiene: IG regex, amount > 0, consent checkbox, maxlengths. Screenshot is optional (UTR preferred = less PII).
- Payment destination UPI `osinh8781@okaxis` is public-by-design (receiving QR).

## Known limits / recommendations
- Anon INSERT endpoint can be spammed until volume grows; add Cloudflare Turnstile later (free) if spam appears.
- RLS policies must actually be applied: run `supabase/schema.sql` fully, then disable public sign-ups — until then the backend is local-demo mode (entries stay on-device).
- Monthly: open Supabase dashboard once (free projects pause after ~7 days idle; GitHub Actions keep-alive possible later).
- Delete old screenshots after verification (admin Delete does row + object).

## Secrets checklist
- [x] No service_role in repo/clients/APK assets
- [x] No passwords/keys in code (admin config stored only in browser localStorage, entered by owner)
- [x] Private bucket for payment proofs
- [ ] Supabase project created + schema applied (owner action, SETUP.md)
