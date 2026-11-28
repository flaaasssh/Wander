# WANDER v0.3 — Creator-powered travel discovery

Live preview: https://flaaasssh.github.io/Wander/

React Native + Expo SDK 54, TypeScript, Expo Router and a real browser map built using Leaflet/OpenStreetMap. Premium travel discovery UI with editorial imagery, creator profiles and recommendation-based discovery.

## Start

```bash
git clone https://github.com/flaaasssh/Wander.git
cd Wander
npm install
npx expo install --check
npm run typecheck
npm run web
```

Node 22 recommended. The GitHub Actions workflow checks TypeScript and web export after each push; GitHub Pages deploys the browser version automatically.

## Implemented
- Editorial Discover screen: hero photograph, filtering, responsive place cards.
- Browser geographic map: real OSM tiles, pan, zoom, Koh Samui and Phuket, glow/pin modes, category and contributor-type filters, clickable markers.
- Creator directory and enhanced example profiles, curated categories, content links and place listings.
- Place detail pages with individual recommendations and source disclosures.
- Contributions, saved places, follows and history stored locally using AsyncStorage.
- Responsive website using React Native Web, built from shared Expo project.

**Important limits:** v0.3 is a demonstration. Current creator identities and recommendation counts are fictional. Places are real but their displayed coordinates are approximate sample coordinates. The glow layer is a per-place geographical halo, not a sophisticated aggregated kernel-density heatmap. Leaflet is used **on web only**; the native Map tab provides a browseable place list until a native map adapter is added. There is no shared backend, authentication or live user submissions.

Editorial images in `src/media.ts` reference external Unsplash CDN content for prototype use. Replace with properly licensed and contributor-authorised media for production. OpenStreetMap tiles need usage-policy review; for real scale use a commercial or self-hosted tile provider. No social content is scraped.

## EAS
`app.json` and `eas.json` include Expo SDK 54 configuration. Replace `com.example.wander` placeholders, then:

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build:configure
npx eas-cli@latest build --profile preview --platform android
```

Use `--platform ios` for iOS (appropriate Apple Developer credentials required). Do not commit any credentials.

## Structure

- `app/` — screens and routes
- `app/map.web.tsx` — interactive browser map
- `app/map.tsx` — native browsing fallback
- `src/ui.tsx` — reusable visual design system
- `src/media.ts` — illustrative external photo URLs
- `src/store.tsx` — local demo state
- `src/data.ts` — seed place locations and recommendation records
- `ROADMAP.md` — production build sequence

## GitHub Pages

After pushing to main, `.github/workflows/deploy-web.yml` automatically exports and deploys the web version. The Pages source must be set to **GitHub Actions**. Deployment status: https://github.com/flaaasssh/Wander/actions

## Product principles

One canonical geographical place can have many independent contributors. A contributor's multiple content posts do not inflate a place's recommendation count. Sponsored recommendations are excluded from unlabelled popularity counts. Visit claims are distinct from verified visits. No recommendation should be attributed to a real influencer without evidence and permission.
