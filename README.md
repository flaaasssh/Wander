# WANDER — Travel discovery platform (v0.2)

A mobile-first React Native + Expo SDK 54 prototype for a creator-powered destination recommendation network.

**Current status:** demo application with local data and illustrative creator profiles. This is not a live recommendations service. Recommendation counts, profiles and place endorsements are examples.

## Requirements

- Node.js 22 LTS (or Node 20.19.4+)
- npm
- Expo / EAS account for cloud native builds
- For iOS distribution: Apple Developer credentials and registered testing devices when required

## Run locally

```bash
git clone https://github.com/flaaasssh/Wander.git
cd Wander
npm install
npx expo install --fix
npm run typecheck
npx expo-doctor
npm run web
```

Use `npm start` for the Expo server, `npm run android` with an Android emulator or compatible device, and `npm run ios` with a macOS simulator. For SDK 54, use a compatible Expo Go client or an EAS development build. **Commit the generated package-lock.json** after the first successful dependency installation, and switch CI to `npm ci`.

## Screens

- Discover: destination search, category filters, recommended places
- Map: schematic Koh Samui map with glow/pin modes driven by unique, non-sponsored recommendation counts
- Creators: fictional creator/local/traveller profiles
- Contribute: local-only recommendations, visit declaration, sponsorship disclosure, optional original source link
- My Wander: saved locations, viewed history, following and settings
- Dynamic place and creator detail pages

## EAS builds

Edit `app.json` to replace both `com.example.wander` placeholder identifiers with unique Android package and iOS bundle identifiers.

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build:configure
npx eas-cli@latest build --profile preview --platform android
```

For iOS use `--platform ios`; for production use `--profile production`. `eas init` links your Expo account and sets a project ID. Never commit credentials, tokens, signing keys or private user data.

## Architecture

- `app/`: Expo Router pages
- `src/data.ts`: seed places and illustrative recommendations
- `src/store.tsx`: persisted local demo state
- `src/ui.tsx`: common UI elements and theme
- `eas.json`: build profiles
- `AGENTS.md`: AI/developer guidance
- `ROADMAP.md`: production plan
- `.github/workflows/check.yml`: dependency, type and web-export checks

Canonical places and contributor recommendations are separate. The count avoids duplicate recommenders and excludes sponsored entries. Claimed visits aren't independently verified.

## Limitations

The map uses approximate coordinates on an illustrative shape, **not real tiles or a geospatial heat layer**. There is no backend authentication, public submission, cloud sync, social-content extraction, verification or moderation yet. Local storage is for demonstration only.

**Validation:** this source was uploaded to GitHub and verified in the repository. npm dependency installation and execution on web/mobile have not yet been validated in this environment. Run the commands above and use the GitHub Actions results as an initial check.

## Live browser preview (GitHub Pages)

Automated web deployment is configured in `.github/workflows/deploy-web.yml`. After enabling Pages once, pushing to `main` builds the Expo web app and deploys it automatically.

1. Open https://github.com/flaaasssh/Wander/settings/pages
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Check https://github.com/flaaasssh/Wander/actions for the **Publish web preview** workflow.
4. After a successful deployment, visit https://flaaasssh.github.io/Wander/

GitHub Pages serves a static browser demo; it does not run backend services or publish native iOS/Android builds. `app.config.js` applies the `/Wander` base URL only when `GITHUB_PAGES=true` during the hosted export; native routing remains unchanged. The SPA fallback copies `index.html` to `404.html` to support refreshing deep links.
