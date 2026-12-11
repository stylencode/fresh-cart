# FreshCart build and deploy guide

FreshCart is a Vite + React + TypeScript app styled with Tailwind CSS v4, backed by Firebase Auth and Firestore, and deployed on Vercel from [github.com/stylencode/fresh-cart](https://github.com/stylencode/fresh-cart). Every push to `main` deploys production; every pull request gets its own preview URL.

## Local setup

Needs Node.js 20 or newer.

```bash
git clone https://github.com/stylencode/fresh-cart.git
cd fresh-cart
npm install
cp .env.example .env.local   # then fill in the six values below
npm run dev                  # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server with hot reload |
| `npm run typecheck` | TypeScript check only |
| `npm run build` | Type-check, then production build into `dist/` (this is what Vercel runs) |
| `npm run preview` | Serve the production build locally, service worker included |
| `python3 scripts/make-icons.py` | Regenerate the PWA icons (needs Pillow) |

## .env.local

The app reads six variables. Get them from Firebase console → Project settings → Your apps → Web app → SDK setup and configuration. `.env.local` is git-ignored, so the keys never reach GitHub. If any are missing, the sign-in screen shows a yellow "Firebase isn't configured yet" box.

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Restart `npm run dev` after editing the file; Vite reads it only at start-up.

## Firebase project

1. **Authentication → Sign-in method**: enable Email/Password and Google.
2. **Firestore Database**: created in Production mode.
3. **Firestore → Rules**: paste `firestore.rules` from the repo and Publish, or run `firebase deploy --only firestore:rules`. Publish again whenever a PR changes that file, because Vercel does not deploy rules.
4. **Authentication → Settings → Authorized domains**: `localhost` is there by default. Add every domain the app is served from (next section).

## Vercel environment variables

In Vercel → the fresh-cart project → Settings → Environment Variables, add all six `VITE_FIREBASE_*` variables with the same names as `.env.local`, and tick **both Production and Preview** for each. A variable set only for Production leaves every PR preview with the "Firebase isn't configured" box.

Vite bakes these values into the build, so after adding or changing one, redeploy (Deployments → ⋯ → Redeploy). Changing the variable alone does not update a live deployment.

## Authorized domains for previews

Google sign-in only works on domains listed in Firebase → Authentication → Settings → Authorized domains, and that list does not take wildcards. Email/password sign-in works on any domain.

| Domain | Add it? |
| --- | --- |
| `fresh-cart-beta-steel.vercel.app` (production) | Yes, once |
| A custom domain, if you add one | Yes, once |
| Branch preview, `fresh-cart-git-<branch>-<team>.vercel.app` | Yes, if you test Google sign-in on that branch. This URL stays the same for every push to the branch. |
| Per-commit preview, `fresh-cart-<hash>-<team>.vercel.app` | No. It changes on every push; use the branch URL instead. |

Find the exact branch URL on the PR's Vercel comment or in Vercel → Deployments → the deployment → Domains. If Google sign-in on a preview fails with "unauthorized domain", that domain is missing from the list.

## PWA auto-update

The app is a PWA built with `vite-plugin-pwa` in `autoUpdate` mode. Installed copies update themselves; nobody has to reinstall or clear the cache.

1. A new deploy publishes a new service worker (`sw.js`). `vercel.json` serves `sw.js`, `index.html` and the manifest with no-cache headers, so phones always see the latest one.
2. The app checks for a new version when it opens, every 30 minutes while open, and each time it comes back to the foreground (`src/main.tsx`).
3. The new service worker takes over at once (`skipWaiting`, `clientsClaim`), old caches are deleted, and the page reloads itself onto the new version.
4. Offline, the app keeps running the cached version and checks again when the connection returns.

Expect a phone to pick up a deploy the next time FreshCart is opened or brought back to the front. If one seems stuck, close the app fully and reopen it.

## PR → preview → merge

1. Create a branch from `main` and push your changes.
2. Open a pull request on GitHub. Vercel builds it and comments with a preview URL in about a minute.
3. Test the preview on a phone. Use email/password, or add the branch URL to Firebase authorized domains to test Google sign-in.
4. The preview talks to the same Firebase project as production, so anything you create there is real household data. Use a test household if the change is risky.
5. Each new push to the branch rebuilds the preview at the same branch URL.
6. When it looks right, merge the PR into `main`. Vercel deploys production automatically, and installed phones update themselves as described above.
7. If the PR changed `firestore.rules`, publish the rules in Firebase after merging.

A red Vercel check on the PR means `npm run build` failed; open the check's details for the TypeScript or build error, and run `npm run build` locally to reproduce it.

