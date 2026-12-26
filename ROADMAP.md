# WANDER priorities (approved)

1. **English-first premium vector map:** replace raster OSM tiles with styled vector basemap, English labels, clustering, satellite and glow layers. Requires map provider terms and attribution; do not hard-code a secret service key.
2. **Discovery Inbox:** local, persistent ingestion of shared links and notes, canonical URL de-duplication, review queue, collection assignment — implementation in v0.4.
3. **Instagram-to-WANDER share:** native iOS share extension + Android share intent via SDK54-compatible library, source URL/text capture, create inbox item; requires EAS native builds and actual share sheet testing.
4. **Creator profiles and collections:** existing demo profiles and collection structure; production adds claimable accounts, verified identity, rights-based content embeds, shareable public links and multi-place collections.
5. **Shared place and recommendation database:** Supabase PostgreSQL + PostGIS, secure auth, location canonical IDs, review moderation, duplicate matching, attribution, per-user favourites and cross-device sync.
6. **Trust-ranked recommendation glow:** real unique recommenders per location, credible local/creator segments, recency weighting, separate sponsored labels, interactive hover/selection with explanation.

**Architecture recommendation:** Maintain Expo React Native for mobile, build a dedicated Next.js site for a creator-facing premium web experience when the UI/design needs justify the split, share schemas and server APIs in a monorepo. Consider upgrading from Expo SDK54 to SDK56+ in a separate tested migration branch; do not combine an untested framework upgrade with share extension roll-out.

Other launch work: licensed imagery, map tile licensing, Instagram platform policies, GDPR, moderation, creator recruitment, privacy controls, accessibility, analytics, real destination enrichment and performance.

## Personal travel space — December 2026

- Collections accept canonical places even when they have no social import; managing a collection does not remove the person’s bookmark. Existing imported membership is migrated.
- Trips, bookings and the Journey share one local state. Existing trip storage is migrated and kept compatible with Collab imports.
- Signed-in users can explicitly sync their private workspace from My Profile → Settings. The account-owner RLS policy and revision checks prevent cross-account access and stale overwrites; competing edits to the same record are rejected rather than silently merged. Saved places retain their separate automatic sync. Guest data is imported only on request. Registered account data is not shared with Collab unless the user chooses to share a trip.
- Remaining: authenticated two-device end-to-end tests with confirmed email, conflict-resolution UI, native share-sheet device testing, production creator claim and recommendation moderation.


## Instagram-first import

- Implemented text/link capture, iPhone Shortcut browser hand-off, explicit review, tracking cleanup, supported Instagram Reel variant deduplication and caption/alias suggestions. A link-only import is correctly marked as unidentified rather than treated as a location.
- Private pins accept user-confirmed coordinates, keep original source links, support collections and personal trips, and remain outside the shared recommendation catalogue. Collab shares the pin/source only when explicitly added.
- Native share extension prebuild generates the extension and application group. Remaining: signed Apple device build and real Instagram/TikTok system sharing test, registered-account cross-device testing and automatic sync, permissioned metadata extraction/vision, worldwide canonical place data and moderation. The iPhone shortcut is the no-cost bridge until native signing is available.
