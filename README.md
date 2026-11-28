# WANDER v0.4 — Travel discovery inbox and native sharing

WANDER is a creator-powered travel discovery prototype built with React Native, Expo SDK 54, Expo Router and React Native Web.

**Website:** https://flaaasssh.github.io/Wander/  
**Discovery Inbox:** https://flaaasssh.github.io/Wander/inbox

## Development

```bash
git clone https://github.com/flaaasssh/Wander.git
cd Wander
npm install
npx expo install --check
npm run typecheck
npm run web
```

Node 22 LTS recommended. GitHub Actions checks the website and deploys it to GitHub Pages.

## How to save a link

**On the website:** My Wander → Discovery Inbox, or directly /inbox. Paste a permitted link or note. WANDER saves its source URL with its original metadata if provided, removes common tracking parameters, detects duplicate source links and allows you to select an existing canonical place and collection. Unknown places stay in the inbox until confirmed. WANDER does **not** scrape the Instagram post or infer an unnamed hotel from the Reel URL.

**On iOS/Android:** The project has an `expo-share-intent` SDK 54 plugin and native receiver. On an installed development/preview build, supported applications can send a text URL using the system share sheet (e.g. Instagram → Share → WANDER, when Instagram exposes the link to other apps). Shared URLs flow into the same local Discovery Inbox. This **cannot** work in Expo Go or a GitHub Pages website. Instagram Stories and private posts might not offer accessible share URLs.

### Native development build setup

Replace `com.example.wander` in `app.json` with unique package/bundle IDs, connect EAS, then:

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build:configure
npx eas-cli@latest build --profile development --platform android
```

For iOS use `--platform ios` and configure Apple developer credentials. **Important:** SDK 54 uses `expo-share-intent` 5.x; its author documents an Xcode/patch-package workaround required on some SDK 54 iOS build configurations. Treat the iOS extension as unverified until a physical-device EAS build confirms it. Never ship it based only on a passing browser build.

## Stored data

WANDER preserves its previous AsyncStorage key `wander-v02` and upgrades it to include Inbox and Collections fields. No cloud account or cross-device sync yet. Import deduplication uses canonical source URL; different links to the same hotel remain separate source records, while a place has one canonical location ID. Matching is conservative: a place is suggested only if explicitly named in shared text, otherwise it remains unassigned. Users must confirm locations.

## Architecture

- `src/discovery.ts`: canonical links, conservative match rules and model types
- `src/store.tsx`: persistence, dedupe, save, collection management
- `app/inbox.tsx`: reviewable discovery inbox and collections
- `src/ShareRoot.native.tsx`, `src/ShareReceiver.native.tsx`: native share integration
- `src/ShareRoot.web.tsx`, `src/ShareReceiver.web.tsx`: no-op web adapters
- `app/map.web.tsx`: browser map and illustrated recommendation density
- `ROADMAP.md`: product priorities 1–6

### Boundaries

This is a demo: fictional creator endorsements and counts, approximate place coordinates, no permissions-based Instagram content API, no backend ingestion, no place geocoder and no cloud identity. Sharing content into WANDER must comply with the source app's sharing availability and licensing. Keep user-contributed data private until authentication, server validation and moderation are built.
