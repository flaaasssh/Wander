# WANDER — section-based development workflow

WANDER is one application and one repository. We maintain a stable **main** branch for the integrated product, global visual language and live GitHub Pages deployment.

## Workspaces / Git branches

| Branch | Scope | Main application files |
|---|---|---|
| `main` | Integrated release and shared styling, colours, typography, navigation, dependencies, backend contracts | `src/ui.tsx`, `app/_layout.tsx`, `src/store.tsx`, `package.json`, `app.config.js` |
| `feature/discover` | Destination imagery, search, editorial feed, recommendation cards | `app/index.tsx` and relevant components |
| `feature/map` | English-first vector map, heat/glow, clustering, pin presentation | `app/map.web.tsx`, `app/map.tsx` |
| `feature/creators` | Creator directory, public profiles, collections and personal maps | `app/creators.tsx`, `app/creator/[id].tsx` |
| `feature/contribute` | Add recommendations, import submissions and validation UI | `app/contribute.tsx` |
| `feature/inbox` | Shared-link ingestion, matching, personal collections, native share extension | `app/inbox.tsx`, `src/discovery.ts`, `src/Share*.*` |
| `feature/my-wander` | Saved places, follows, history, personal settings | `app/mine.tsx` |

## How changes work

1. **Global changes** (brand palette, navigation, typography, package or Expo version, shared APIs and schema) start from `main` and should be reviewed for their effect on every screen.
2. **Section changes** are made on that section's `feature/...` branch and submitted as a pull request into `main`. Check GitHub Actions before merging.
3. The website at https://flaaasssh.github.io/Wander/ deploys **only from main**. Feature branches do not automatically appear there.
4. After changes merge into main, section branches **do not update by themselves**. Pull the latest main into any active feature branch before starting the next change (`git fetch origin && git switch feature/map && git merge origin/main`) or recreate a new feature branch from main for each task. Avoid accumulating divergent long-lived branches.
5. When two sections need to change the same component or schema, define the shared interface on main first and communicate the contract across sections.
6. Each feature branch contains the **whole app**, not just that screen. The branch name indicates its work scope; tab navigation is the in-app user interface.

## ChatGPT project conversations

Use a separate conversation within the WANDER ChatGPT Project for each stream (Main/Global, Discover, Map, Creators, Contribute, Inbox, My Wander). These are *conversation workspaces*, not Git branches and do not synchronize changes automatically. Include the target branch in each request, and link to the relevant PR/commit in the Main chat when ready.

## Example

```bash
git clone https://github.com/flaaasssh/Wander.git
cd Wander
git fetch origin
git switch feature/map
git merge origin/main
# edit and test
npm install
npm run typecheck
git add .
git commit -m "Improve map markers and filtering"
git push origin feature/map
# Open a pull request into main using GitHub
```

Production data, secrets, credentials and creator permissions must never be committed into branches. Follow `AGENTS.md` and `ROADMAP.md`.
