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

## Instagram, TikTok and other shared discoveries

### Free iPhone share-sheet route (available on the website)

No Apple Developer subscription is needed for the Safari/Shortcuts route. On an iPhone, set up **Save to WANDER** once:

1. In Apple Shortcuts, create a shortcut named Save to WANDER. Enable **Show in Share Sheet**, accepting URLs and Text.
2. Add **URL Encode**, using Shortcut Input as its input.
3. Add a **Text** action with `https://flaaasssh.github.io/Wander/share/index.html#wander-share=` followed immediately by the URL Encoded Text variable.
4. Add **Open URLs**, using the Text action's output. Save the shortcut.
5. In Instagram or TikTok, open the system share sheet and choose **Save to WANDER** when the source app exposes a URL or text. Safari opens the inbox with the shared content ready to import. If the shortcut is not offered by that app, Copy link and paste it in the inbox instead.

The setup steps and URL prefix are available inside Discovery Inbox. The hand-off page carries the original shared text in a URL fragment, passes it to the inbox in same-tab session storage, removes the fragment, and asks the user to import before committing it. It never accesses an Instagram account or downloads a post. Safari and standalone home-screen web apps can have separate storage; sign into the same WANDER account and sync the private workspace if using different browser contexts.

### Review and save

Paste a link, caption or note, or import through the shortcut/native share receiver. Common tracking parameters and supported Instagram Reel URL variants are deduplicated. Explicit place names and known aliases/hashtags produce candidates from the existing catalogue, but no location is silently confirmed. If a link lacks a caption, add a place-name clue or search the catalogue. Unknown places remain in the inbox or become **private pins** only after the user confirms a name, destination and valid decimal coordinates. The original source stays attached; pins can be included in personal collections and trips. A user can explicitly share a private pin with a Collab trip, including its coordinate note and original source.

**Native iOS/Android:** SDK 54 `expo-share-intent` captures URLs and text from the installed app's system share extension, where supported by the source app. WANDER routes the app to its inbox and waits for local persistence before resetting the native intent. A clean iOS config prebuild has generated the extension target and App Group entitlements successfully; this is not a signed device build or share-sheet acceptance test. Expo Go and an ordinary GitHub Pages website do not register a native iOS share-extension target.

### Native development build setup

Replace `com.example.wander` in `app.json` with unique package/bundle IDs, connect EAS, then:

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build:configure
npx eas-cli@latest build --profile development --platform android
```

For iOS use `--platform ios` and configure Apple developer credentials. **Important:** SDK 54 uses `expo-share-intent` 5.x; its author documents an Xcode/patch-package workaround required on some SDK 54 iOS build configurations. The current SDK 54 prebuild passed without a patch, but treat the iOS extension as unverified until a physical-device signed build confirms it. Never ship it based only on a passing browser build.

## Stored data

WANDER preserves its previous AsyncStorage key `wander-v02` and upgrades it to include Inbox and Collections fields. Supabase accounts, personal bookmarks and owner-only workspace sync are implemented. The private workspace (including user-confirmed pins) syncs manually from My Profile → Settings; automatic workspace sync and real-device two-account testing remain outstanding. Import deduplication uses canonical source URL; different links to the same hotel remain separate source records, while a place has one canonical location ID. Matching is conservative: a place is suggested only if explicitly named or mentioned by a known alias in shared text or title, otherwise it remains unassigned. Users must confirm locations.

## Architecture

- `src/discovery.ts`: canonical links, conservative match rules and model types
- `src/store.tsx`: persistence, dedupe, save, collection management
- `app/inbox.tsx`: reviewable discovery inbox and collections
- `src/ShareRoot.native.tsx`, `src/ShareReceiver.native.tsx`: native share integration
- `public/share/index.html`: free iPhone Shortcut hand-off to Discovery Inbox
- `app/+native-intent.tsx`: route native share URLs to Inbox
- `app/map.web.tsx`: browser map and illustrated recommendation density
- `ROADMAP.md`: product priorities 1–6

### Boundaries

This is a demo: fictional creator endorsements and counts, approximate place coordinates, no permissions-based Instagram content API, no backend ingestion, no place geocoder and authenticated private data, no production content moderation. Sharing content into WANDER must comply with the source app's sharing availability and licensing. Keep user-contributed data private until authentication, server validation and moderation are built.
