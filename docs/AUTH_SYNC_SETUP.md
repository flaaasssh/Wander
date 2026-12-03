# WANDER M1 — account and cloud sync setup

This first change adds a **proposed private-data schema** on a new branch. **It does not connect the live app to Supabase yet** or change existing local user data.

## Why now?

The phone layout fix remains a separate workstream. M1's backend contract can be developed in parallel without changing current Expo screens.

## Owner actions to connect a test project

1. Create a new [Supabase](https://supabase.com/) project; start with its free tier. Keep billing details, service role key and database password private.
2. Record the **Project URL** and **publishable/anon key**. The publishable/anon key is meant for browser/mobile clients with strict RLS; do not share service role or secret keys.
3. Set up email sign-in or magic-link authentication and app redirect URLs for development and production. Test an end-to-end session, sign-out and expired link handling.
4. Apply `supabase/migrations/202611300001_account_foundation.sql` to a **test project** first.
5. Verify ownership and isolation with two distinct accounts, attempted cross-account reads/updates, anonymous requests and malformed inputs. Test every policy before using real user data.
6. Then integrate a typed Supabase client in a separate PR. Provide an env example, never commit real credentials.

## Architecture decisions

- Keep existing Expo/Expo Router and web map.
- Keep AsyncStorage `wander-v02` and local trips `wander-trips-v1` untouched until a proven, recoverable migration exists.
- Signed-out visitors browse public demo content without accounts. **Never upload local personal data without asking and showing the scope**.
- Initial save sync uses one row per user/place, so repeats are idempotent.
- Existing six-place demo IDs are temporary **text IDs**, not production canonical UUID IDs. Migrate to canonical verified places before public launch.
- Imported links remain private; sharing a trip should never expose unrelated personal bookmarks or source text.
- Collections and link records are private by default and owned by the account.
- Don't expose user secrets in GitHub, JavaScript bundles or client logs.

## Next PR checklist

- [ ] Expo-safe authentication client and redirects (web + native)
- [ ] Auth page: create account / sign in / sign out / reset flow
- [ ] Cloud save/remove and collection sync with optimistic states
- [ ] Explicit first-login one-time import prompt with count/preview
- [ ] Idempotent local-to-cloud migration, recoverable offline errors and progress state
- [ ] End-to-end dual-account privacy tests and schema smoke tests
- [ ] Cross-device sync test, anonymous fallback and migration rollback plan

## Branch coordination

This work lives on `feature/auth-sync`. The current iPhone overflow fix, `feature/my-wander`, `feature/inbox` and other branches must not be overwritten. Shared `src/store.tsx` contracts should be reviewed and merged into main before updating multiple feature screens.
