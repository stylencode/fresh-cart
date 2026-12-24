# FreshCart

A shared grocery-list app: aisle-grouped in-store mode, product catalog, optional pantry tracking,
trip caps, monthly budget, expenses chart, and household sharing with a join code.

**Docs:** [User guide](docs/USER_GUIDE.md) · [Build and deploy guide](docs/BUILD_AND_DEPLOY.md)

**Stack:** React + TypeScript (Vite) · Tailwind CSS v4 · Firebase Auth + Firestore (offline cache on) · PWA · Vercel

---

## 1. Create the Firebase project (about 10 minutes)

1. Go to <https://console.firebase.google.com> → **Add project**. Name it (e.g. `freshcart`). You can turn Google Analytics off.
2. **Build → Authentication → Get started.** On the *Sign-in method* tab enable:
   - **Email/Password**
   - **Google** (pick a support email)
3. **Build → Firestore Database → Create database.**
   - Choose **Production mode**.
   - Pick a region close to you (it cannot be changed later).
4. **Firestore → Rules tab:** delete what's there, paste the entire contents of `firestore.rules` from this project, and click **Publish**.
5. **Project settings (gear icon) → General → Your apps → Web (`</>`)**. Register an app (skip Firebase Hosting).
   Copy the `firebaseConfig` values; you need six of them for the next step.

## 2. Run it locally (optional)

Needs Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local     # then paste the six Firebase values into .env.local
npm run dev
```

Open the printed `http://localhost:5173`. `localhost` is already an authorized domain in Firebase Auth.

## 3. Put it on GitHub

```bash
git init
git add .
git commit -m "FreshCart"
# create an empty repo on github.com, then:
git remote add origin https://github.com/<you>/freshcart.git
git branch -M main
git push -u origin main
```

`.env.local` is git-ignored, so your keys are not uploaded.

## 4. Deploy on Vercel

1. <https://vercel.com/new> → import the GitHub repo. Vercel auto-detects **Vite**; leave the defaults
   (build `npm run build`, output `dist`).
2. Before deploying, open **Environment Variables** and add all six, with the same names as `.env.example`:
   `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`,
   `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
3. Click **Deploy**.
4. **Important — authorize the domain:** in Firebase → Authentication → **Settings → Authorized domains**,
   add your Vercel domain (e.g. `freshcart-abc.vercel.app`, plus any custom domain). Without this, sign-in fails on the live site.

Every `git push` to `main` redeploys automatically. If you change an environment variable, redeploy for it to take effect.

## 5. Install on your phone

- **iPhone (Safari):** open the site → Share → **Add to Home Screen**.
- **Android (Chrome):** open the site → menu → **Install app** / **Add to Home Screen**.

Open it once with a connection first so the app and your data are cached for offline use.

---

## How it works

**Households.** The first user creates a household and gets an 8-character join code (Household tab).
Others sign up and enter the code to join. Everyone in a household shares the catalog, lists and pantry.
Firestore security rules (`firestore.rules`) make a household's data readable and writable only by its members.

**Data layout (Firestore)**

```
users/{uid}                     { householdId }
joinCodes/{code}                { householdId }
households/{hid}                { name, ownerId, joinCode, monthlyBudget, pantryEnabled, stores,
                                  categories: [{ id, name, icon, color }] }
  members/{uid}                 { name, email, role }
  products/{id}                 { name, category (a category id), unit, price, emoji, imageUrl }
  lists/{id}                    { title, store, date, receiptSaved, actualSpend, archived,
                                  items: { [productId]: { quantity, checked } }, checkoutSnapshot }
  pantry/{productId}            { status, qtyNote, expiresIn }
```

List items are stored as a map so two people checking off different items at once don't overwrite each other.

**Offline.** Firestore's persistent cache is enabled in `src/lib/firebase.ts`. Lists open and can be edited with no signal;
changes sync when you reconnect. An "Offline" banner shows at the top. Creating a household or joining one needs a connection.

**Checkout behavior.** *Complete Checkout* records the total of the **checked** items as the trip's spend and sets the pantry
status of checked items to *Full*. Unchecked items are not counted (you're asked to confirm). *Undo* restores each pantry item's
previous status exactly. The dashboard's monthly budget counts completed trips dated in the current month.

## Changes from the prototype

- Removed Apple sign-in and "Continue as Guest" (Apple needs a paid developer account; guests can't share a household).
- Product photos are no longer hot-linked from Unsplash; the starter catalog uses emoji. You can still paste an image URL per product.
- Household invites are real join codes instead of a fake "invited" row.
- Pantry picker is a native dropdown (better on phones).
- You can delete lists (with confirmation), catalog products, and leave a household.

## Useful commands

```bash
npm run dev         # local dev server
npm run build       # type-check + production build into dist/
npm run preview     # serve the production build locally
python3 scripts/make-icons.py   # regenerate PWA icons (needs Pillow)
```

To deploy rules from the command line instead of pasting them: `npm i -g firebase-tools && firebase login && firebase use <project-id> && firebase deploy --only firestore:rules`.

## Costs and limits

Firebase's free Spark plan covers a family-sized app comfortably (Firestore: 50k reads / 20k writes per day).
Spark has no automatic project pausing for inactivity. If you ever upgrade to pay-as-you-go, set a budget alert in Google Cloud.

## Known limits

- If two people edit the same field offline, the last change to sync wins.
- iOS Safari can clear a home-screen app's local cache if it's unused for weeks; your data is safe in Firestore and reloads on next open.
- Google sign-in uses a pop-up. If an in-app browser blocks it, use email/password.
