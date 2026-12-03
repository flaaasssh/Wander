# WANDER — competitive implementation roadmap

**Updated:** 2026-11-30  
**Repository:** `flaaasssh/Wander`  
**Source of truth:** `main` at audit commit `d833950ab1d9339f273dba2b7e93f70f16aeac23`  
**North star:** *See it. Save it. Go there — together.*

> Status is based on inspection of repository files, not verified physical-device testing. This document does not claim features have been implemented merely because a section or feature branch exists. Roadmap stages are proposed implementation order, not committed release dates.

## 1. Product strategy & competitor benchmarks

WANDER should bridge **discovery → source-aware save → trustworthy geolocation → personal map → collaborative trip → on-trip reference** in one coherent, mobile-first flow.

| Benchmark | Present competitor capabilities (checked 2026-11-30) | WANDER design response |
| --- | --- | --- |
| **Wanderlog** (wanderlog.com) | Shared itineraries, transport routes, hotel/reservation organisation, budgets and route optimisation | Match the essential editor (invite, ordered stops, travel time, booking cards), then win on discovery-to-trip speed |
| **Mapstr** (en.mapstr.com) | Save/tag places, private/public maps, followed creators and layered recommendations | Faster, source-attributed saving with explicit privacy and recommendation provenance |
| **Mindtrip** (mindtrip.ai) | AI trip planning, creator publishing and destination guides | Editable creator maps with attributed social links, optional recommendations/affiliate disclosures; never hallucinate facts |
| **Stippl** (stippl.io) | Trip boards, shared lists, itineraries, social inspiration imports | Connect discovery inbox, group shortlist and day itinerary in one user flow |
| **TravelTrail** (App Store) | Instagram/TikTok imports, place detection, day routes, booking/confirmation tools | Make parsing auditable: show evidence, uncertain matches and human confirmation; import locations from more than one post |
| **Polarsteps** (polarsteps.com) | Travel timeline, beautiful maps, travel memories, granular privacy | Delightful photo-first journey mode and optional post-trip scrapbook, without default background tracking |

**Product metrics (targets, to validate):** 0 unintended horizontal overflow at 320/375/390/430 px; >95% of source-link import flows reach a reviewable inbox record; a verified place can be saved to a collection in ≤3 taps after share; invited collaborator can add a place to an existing trip without losing source attribution; all private objects protected by RLS tests.

**Direct evidence:** https://wanderlog.com/ ; https://en.mapstr.com/ ; https://mindtrip.ai/creator-program ; https://www.stippl.io/ ; https://apps.apple.com/gb/app/traveltrail-holiday-planner/id6479203686 ; https://www.polarsteps.com/news/polarsteps-launches-summer-2026-release-new-tools-for-planning-privacy-and-sharing

## 2. Audited repository: built, partial or missing

| Area | Status on audited `main` | Evidence / gap |
| --- | --- | --- |
| Discover and website navigation | **Built for prototype** | `app/index.tsx`, `src/ui.tsx`, `app/_layout.tsx`: imagery, filters, sections; uses sample locations/content |
| iPhone responsive UI | **Incomplete / defect reported** | `src/ui.tsx` and screens use fixed `minWidth`, large flex children; reported phone-sized overflow; no dedicated viewport assertions |
| Map | **Web implementation; native missing** | `app/map.web.tsx` uses MapLibre and glow/clusters; `app/map.tsx` explicitly offers native list fallback |
| Saved favourites, follows, history | **Local prototype** | `src/store.tsx` persists to `wander-v02` using AsyncStorage; no account sync |
| Inbox and collections | **Local prototype** | `app/inbox.tsx`, `src/discovery.ts`: paste URL/text, strip tracking, dedupe, manual exact-place confirmation |
| Native sharing | **Scaffolded, unverified** | `src/ShareReceiver.native.tsx`, `expo-share-intent`, `app.json`; requires actual EAS iOS/Android build and share-sheet test |
| Automatic video/multi-location extraction | **Missing** | No compliant licensed ingestion / extraction provider or provenance confidence/evidence system |
| Creator profiles | **Demo only** | `app/creators.tsx`, `app/creator/[id].tsx` use seeded fictional people from `src/data.ts`; no verification/real creator management |
| Trips and bookings | **Local partial** | `src/Trips.tsx` supports trip dates/manual accommodation/cost/cancellation deadline; no itinerary stops or group edits |
| Auth, database, moderation | **Missing** | No Supabase/backend/auth schema or RLS; seed `src/data.ts` contains six demo places |
| Testing and deployment | **Some foundations** | `tests/navigation.spec.js`, GitHub Actions browser smoke/typecheck/Pages; no full accessibility, responsive, native or collaboration testing |
| Paid placements/affiliate links | **Concept only** | Recommendation seed `sponsored` field exists; no payments, sponsorship workflow, checkout or disclosure enforcement |
| Photo identity | **Separate proposed PR, not counted as main** | `feature/photo-identity` exists independently; review/merge separately after validation |

## 3. Implementation phases (dependency-ordered)

### P0. Mobile foundations and reliability — MUST COMPLETE FIRST

**Outcome:** usable WANDER on narrow screens; all key controls functional, no data loss.

- [ ] Fix fixed-width/min-width overflow on Discover, Map, Cards, Creator, Inbox, Contribute, Mine, Trips and Place screens; responsive card columns and typography.
- [ ] One-column mobile layouts; safe-area + keyboard handling; sensible bottom tabs, 44–48px touch targets; long names and landscape orientation.
- [ ] Browser tests at **320, 375, 390, 430, 768, 1280 px**. For every route assert `document.documentElement.scrollWidth <= window.innerWidth`; check images, nav, filters, save/remove, inbox and errors.
- [ ] Manual iPhone Safari/PWA and Android Chrome QA; Chrome emulation is not native-device validation.
- [ ] Add loading/error/empty states, image fallback, keyboard accessibility and reduced-motion support.
- [ ] Keep sample/demo labelling and distinct desktop layouts; do not inadvertently change map provider licensing.

**Acceptance:** zero unexpected horizontal overflow at target widths; critical user journeys pass CI and manual QA; page opens on both platforms; no regression in desktop checks.

**Primary work:** shared `src/ui.tsx`, `app/_layout.tsx`; screen-specific owners review. Start a short-lived `fix/mobile-responsive` from the *latest* main.

### P1. Accounts, canonical places and cloud sync

**Outcome:** one user account and personal map across devices; safe foundations for collaboration.

- [ ] Choose production Supabase project + environments; configure auth via PKCE/magic links initially, optional Apple/Google later; Expo secure session storage for native and suitable browser storage for web.
- [ ] PostgreSQL/PostGIS schema; stable canonical `place_id`, aliases, verification status, coordinates, source metadata; no reliance on the 6 demo IDs as production identities.
- [ ] Tables `profiles`, `places`, `recommendations`, `saved_places`, `collections`, `collection_places`, `follows`, `inbox_items`, `source_links`, `audit_log`.
- [ ] Implement least-privilege row-level security per user; private by default; never use service-role keys in app/client; server validation, rate limiting and report/delete/export.
- [ ] One-time local AsyncStorage migration with dedupe, backup, idempotency and safe recovery if offline; never silently erase `wander-v02` or `wander-trips-v1`.
- [ ] Optimistic saves and offline queued writes with conflict resolution and reassuring sync status; design account deletion and GDPR export.

**Acceptance:** sign up/sign out; save on device A and view on B; anonymous users can browse demo public data; one user cannot read/write another's private records (automated RLS tests); offline data survives and syncs on reconnection.

**Dependency:** P0; backend contract shared across all sections before individual branches adopt it.

### P2. Social import, place resolution and source trust

**Outcome:** a creator's shared URL becomes a verifiable, privately saved place or reviewable unresolved item.

- [ ] Keep web paste/share and existing URL canonicalisation/dedupe. Add saved-source states: unprocessed, candidates, review, confirmed, failed.
- [ ] Test iOS/Android native share extension in actual EAS builds. Verify share text/URLs only; handle permissions and unsupported sources gracefully. Do not promise Instagram video access from a URL.
- [ ] Use official platform APIs/approved previews only where permitted; never assume private social media/media is accessible or licensed. Initial product supports user-entered captions/text and manual match.
- [ ] Search canonical places by name, nearby area and alias; show candidate evidence, confidence, map, photographer/source; require user confirmation; allow new-place request and rejection of mismatches.
- [ ] Support posts referring to multiple **explicitly identified** places, with review of each, one canonical place per saved pin, multiple source links per place.
- [ ] Prevent arbitrary external URLs becoming executable content; validate protocols, enforce SSRF controls if server fetch added, detect duplicates and rate-limit uploads; support source removal and creator attribution.

**Acceptance:** valid Instagram, TikTok, YouTube and website links save safely; uncertain/unsupported content goes to review, not a fictional location; imported item retains canonical URL/source attribution; repeated import deduplicates; privacy/security tests pass.

**Dependency:** P1 source and place schema. Delivery split: safe link workflow first; media understanding is later, permissioned research and development.

### P3. Collaborative trips — core MVP

**Outcome:** friends create a shared trip, bring in personal places, vote and agree on a realistic itinerary.

- [ ] Tables `trips`, `trip_members` (owner/editor/viewer), `trip_invitations` (expiring token), `trip_places`, `trip_days`, `itinerary_stops`, `trip_votes`, `trip_activity`, `trip_bookings`.
- [ ] Create trip, set dates/destination, invite by private link/email, accept/decline, remove member, leave trip, transfer owner, edit permissions, revoke invitations.
- [ ] Each member imports selected personal saved places into a shared suggestion pool; personal map remains private unless explicitly shared.
- [ ] Day-by-day drag/reorder stops, statuses (suggested, shortlisted, confirmed), notes, scheduling and local timezone-aware times; link to canonical place and source.
- [ ] Votes and lightweight comments; show who proposed a place, whose source, duplicates, and conflicts; compare estimated travel times where available without inventing route metrics.
- [ ] Realtime updates + optimistic edits with conflict rules; activity/history with undo for accidental changes; edit/delete protected by RLS and role checks.
- [ ] Create/read/edit trip on phone and browser; support degraded offline read and delayed sync.

**Acceptance:** owner invites two accounts; both can view and contribute according to permissions; votes sync; itinerary changes appear on both; private saved pins aren't leaked; two simultaneous reorder operations have deterministic resolution; link revocation works; bookings from old local Trips survive migration.

**Dependency:** P1 identity and P2 canonical place refs (P2 automatic extraction is NOT required to start).

### P4. Native maps, creator network and trust graph

- [ ] Mobile-native interactive map (appropriate licensed native MapLibre provider or equivalent) with web parity, clustered recommendation glow, filtering, selection and accessibility.
- [ ] Claimed creator accounts, real profile verification workflow, original source links, collections and user-controlled map sharing.
- [ ] Reputation and trust signals: count independent verified recommendations, freshness, friend overlap; keep paid/affiliate/boosted items explicitly separated from organic placement.
- [ ] Moderation queue for new places, duplicate merge, false claims, spam and rights complaints.
- [ ] Rightfully licensed photos and map tiles with service-level/attribution review; avoid fake reviews and pretend creator endorsements.

**Acceptance:** creator profile → recommended map → save → trip; verified source chain shown; sponsored placements disclose the relationship; no demo endorsements in production.

### P5. On-trip excellence and monetisation (post-MVP)

- [ ] Reservation inbox (hotels, ferries, experiences, restaurants), attachment permission controls, cancellation alerts *after* permission + scheduler exist.
- [ ] Optional routes/travel time using licensed API and accurate availability; cost tracking in multiple currencies; offline itinerary bundles with expiry.
- [ ] Photo journals and memories inspired by Polarsteps (opt-in location tracking; background GPS never enabled by default).
- [ ] Affiliate deep links, creator conversion attribution and boosted discovery: explicit labelling, ranking policies, fraud/abuse rules and user preferences.
- [ ] Commercial hosting migration away from GitHub Pages prior to production SaaS, analytics and privacy consent, legal/UK GDPR compliance, operational budgets.

## 4. Suggested architecture and implementation contracts

**Keep existing Expo 54 + React Native / Expo Router, MapLibre web and GitHub Actions** while building the MVP. A major SDK upgrade or Next.js split should be an isolated tested project, not bundled with auth and collaboration.

**Backend:** Supabase PostgreSQL + PostGIS + Auth + RLS + Realtime + private object storage. All IDs UUIDs, UTC timestamps for events plus IANA timezone for scheduled stops; audited `created_by` / `updated_by`. Avoid location names as keys and do not derive trust scores from anonymous seed profiles.

**Permissions:** personal saved places & imported sources private by default; trip members see only shared trip entries and explicitly shared source metadata; public creator guides require opt-in publication. Privileged moderation and validation run server-side.

**Recommended event model:** `place.saved`, `source.imported`, `source.confirmed`, `trip.member_invited`, `trip.place_suggested`, `trip.place_voted`, `trip.stop_scheduled`, `trip.updated`; emit without exposing sensitive content.

**Observability:** error reporting, failed-import reasons, sync queue count, conversion funnels, aggregate performance. Do not log full private itinerary or tokens.

## 5. Branch ownership and integration (do not delete/rebase existing branches)

**Branches observed at audit:** `main`, `feature/discover`, `feature/map`, `feature/creators`, `feature/contribute`, `feature/inbox`, `feature/my-wander`, `feature/photo-identity`, `feature/visual-refresh`.

The branches are **not guaranteed up-to-date** with `main`. Integrate on short-lived branches from current `main`, with PRs and tests; synchronize long-lived feature branches via reviewed merges. Never overwrite work on another feature branch.

| Workstream | Owner scope | Suggested integration |
| --- | --- | --- |
| P0 responsive | Global + Discover/Map/Creators/Inbox/Mine | `fix/mobile-responsive` → PR to main |
| P1 auth + schema | Global shared API / data contracts | `feature/auth-sync` → PR, then section clients adapt |
| P2 social imports | Inbox + Contribute | `feature/inbox` informed by P1 contracts; separate PRs |
| P3 trip collaboration | My Wander + new Trips screens | new `feature/collab-trips` → PR after RLS |
| P4 map + creators | Map, Creators, Contribute | reconcile existing feature branches with main |
| Photo identity | Existing `feature/photo-identity` | Continue separate photo rights/licensing review before merging |

**Every PR gate:** `npm run typecheck`, Expo web export, browser interaction tests, responsive width tests, focused security/RLS tests (post-P1), all critical nav paths, manual iOS Safari & Android Chrome testing for releases. Native EAS builds + real devices are required before claiming native sharing works.

## 6. Milestone release definitions

- **M0 — Mobile quality:** all core screens and taps fit/navigate at iPhone widths; responsive CI.
- **M1 — Persistent personal map:** auth + source-aware data + safe local migration + account sync.
- **M2 — Social discovery:** web import flows with source attribution and verified/manual matching; native share separately validated.
- **M3 — Collaborative trip beta:** invite, shortlist, vote, day itinerary and permission tests for multiple users.
- **M4 — Trust & creator beta:** native map parity, real creators, moderation, provenance, no fake social proof.
- **M5 — Commercial travel assistant:** booking documents, accurate routing and offline features.

**Definition of a genuinely competitive first public release:** a new user can, on a real phone, save one discoverable location, log in on another device, add it to a trip, invite a friend, agree on a day, and retrieve the plan without losing data, seeing unverified source claims or encountering a horizontally clipped screen.
