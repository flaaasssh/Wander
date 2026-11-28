# Production roadmap

1. Validate SDK 54 build and navigation on web, Android and iOS; add automated interaction tests and lockfile.
2. Shared database: Supabase/Postgres + PostGIS, auth, profiles, canonical locations, recommendation records, content references, collections, follows, moderation and audit history. Enforce row-level security and unique contributor/place recommendation constraints. Add geographic hierarchy, duplicate matching and new-place requests.
3. Map: licensed geographic tiles, viewport queries, clustering, count-driven heat layer, category filters, zoom and creator-specific maps. Separate raw counts from trust ranking and sponsored content.
4. Creator onboarding: social identity verification, editable profiles, curated collections, permitted embeds and approved source ingestion. Human confirmation of extracted locations; no unrestricted scraping.
5. Community: moderation queue, report/correct/archive, freshness, credibility, local expert verification, privacy controls and deletion. Public contributions only after validation.
6. Thailand beta: permissioned creator partnerships, real destination data, quality review, analytics and feedback. No fabricated endorsements.
7. Commercial: labelled sponsorships, affiliate links subject to terms, premium profiles and collections; legal and privacy review before launch.
