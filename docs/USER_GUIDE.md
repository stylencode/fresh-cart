# FreshCart user guide

How to use FreshCart, screen by screen. For local setup and deployment see [BUILD_AND_DEPLOY.md](BUILD_AND_DEPLOY.md).

## Overview

FreshCart is a shared grocery app: one household shares a product catalog, a pantry and shopping lists, and every change syncs to every member's phone in real time. It runs in the browser at [fresh-cart-beta-steel.vercel.app](https://fresh-cart-beta-steel.vercel.app) and installs to the home screen as an app.

| Concept | What it is | Where it lives |
| --- | --- | --- |
| Household | The group that shares everything below. One owner, any number of members, joined with an 8-character code. | Household tab |
| Catalog | The master list of products: name, photo, price, category, unit and pack size. Lists and the pantry only use catalog products. | Household → Catalog |
| Pantry | Optional stock tracker. Each item is Full, Running Low or Out of Stock. | Lists tab → Pantry tile |
| Shopping list | A trip to one store on one date, grouped by aisle. | Lists tab |
| In-Store mode | The list while you shop: check items off, see the running total. | In-Store tab |
| Completed trip | A list after checkout. Its spend counts toward the monthly budget and the Expenses chart. | Lists tab (amber card), Expenses |

```mermaid
flowchart LR
  Catalog -- add items --> List[Shopping list]
  List -- shop --> Store[In-Store check-off]
  Store -- done --> Checkout[Complete checkout]
  Checkout -- bought items set to Full --> Pantry
  Pantry -- low and out items added to new lists --> List
  Checkout -- spend saved --> Expenses[Budget, Expenses]
```

With the Pantry on, the app runs as a loop: low items start the next list, and completing a trip marks what you bought as Full again.

**Navigation.** Three tabs sit at the bottom of every screen: **Lists** (home), **In-Store** (opens the list you last used, or the first open list) and **Household** (settings, members, catalog, expenses). An amber **Offline** banner appears at the top when there is no signal; edits made offline sync when the connection returns.


The guide follows the order a new person meets the app, in eight chapters. Each numbered step is one action on one screen, so each can become one step of the onboarding tour (see the tour script table at the end of this section).

## 1. Sign up and sign in

Screen: **Sign In** (shown whenever nobody is signed in).

1. Open the app and tap **Create Account**.
2. Enter your full name, email and a password of at least 6 characters, then tap **Create Account**. Or tap **Continue with Google** instead.
3. Next time, use the **Sign In** tab with the same email and password.
4. Forgot the password? Type your email, tap **Forgot?** next to the password label, and follow the reset email.

Google sign-in opens a pop-up. If an in-app browser (for example inside Instagram or Messenger) blocks it, open the site in Safari or Chrome, or use email and password.

## 2. Create or join a household

Screen: **Welcome** (shown right after the first sign-in, until you belong to a household). You need a connection for this step.

1. To start fresh, stay on **Create household**, type a name such as "The Lin Family" (or leave it blank for "\<first name> Household") and tap **Create household**.
2. To join someone else's, tap **Join with code**, type the 8-character code they sent you and tap **Join household**.
3. A new household comes with the full default catalog, a $500 monthly budget, eight common stores and the Pantry turned on. All of these can be changed later.

Signed in with the wrong account? Tap **Signed in as … · Sign out** at the bottom.

## 3. Invite household members

Screen: **Household** tab → **Household Members** card.

1. Find the **Join code** box under the member list.
2. Tap **Share** to send "Join my FreshCart household … with this code" through your phone's share sheet, or tap **Copy** and paste it anywhere.
3. The other person installs or opens FreshCart, creates an account and enters the code on the Welcome screen (chapter 2, step 2).
4. They appear in **Household Members** as Member. You are listed as Owner.
5. Owner only: tap **Generate a new code** if a code leaked. The old code stops working; existing members stay.

Anyone with the code can join and edit every list, so share it only with people in your home. A member (not the owner) can tap **Leave household** at the bottom of the Household tab.

## 4. Set up the household

Screen: **Household** tab.

1. **Monthly Budget**: type an amount (at least $10) and tap **Save**. The Lists tab compares this month's completed trips against it.
2. **Stores**: remove stores you never visit with the × on each chip, and add your own (for example "H Mart") with **Add**. These are the choices when you create a list.
3. **Enable Home Pantry Module**: leave it on to track staples and have low items added to new lists automatically. Turn it off for plain lists.
4. **Catalog** and **Expenses** buttons under your name open those screens (chapters 5 and 8).
5. **Sign Out** is at the bottom.

## 5. Build the catalog

Screen: **Household** → **Catalog** (Product Catalog).

1. Browse by category: products are grouped under large category headers (Fruits, Vegetables, Meat, Seafood, Frozen, Breakfast, Dairy, Drinks, Cans & Jars, Grains & Pasta, Baking, Snacks, Bakery, Seasoning, Sauces, Personal Care, Cleaning, Paper Products). These are the starting categories; you can change them (see **Edit categories** below).
2. Narrow the list with **Search master catalog…** or tap a category chip in the scrolling row. **All** clears the filter. To change the categories themselves, tap **Edit categories** above the chips: **Add category** creates one with a name, icon and color, and tapping a category lets you rename, restyle or delete it. Deleting a category that has products asks which category they should move to. Changes apply to everyone in the household.
3. If the **Default catalog available** card shows, tap **Load default catalog** to add the everyday products you don't have yet, with photos and prices. Old sample products are removed unless a list uses them.
4. Tap **Add Product** to create your own. Fill in the name, price in dollars, category, **Sold by** (pcs, lbs, oz, bunch, carton, bag) and **Pack size** (what the price buys, such as "6-pack" or "12 oz box"). The preview card at the top shows how it will look.
5. Add a photo three ways: **Upload photo** (camera, photo library or a computer file; it is cropped square and shrunk automatically), **Choose photo** (search the photos already in the catalog), or paste an image link. **Remove photo** clears it. Products without a photo show their category icon.
6. Tap **Save to Product Database**.
7. To change a product, tap **Edit** on its row, change fields and tap **Update Product**. **Delete** removes it from the catalog, every list and the pantry.

## 6. Track the pantry (optional)

Screen: **Lists** tab → the **🧺 Pantry** tile on the green budget card. The amber badge counts Running Low items and the red badge counts Out of Stock items.

1. Under **Add Item to Pantry**, pick a product (the menu is grouped by category) and tap **+ Add**.
2. Tap an item's status to cycle it: **Full** → **Running Low** → **Out of Stock** → Full.
3. Tap the trash icon to stop tracking an item.
4. You rarely need to add items by hand: everything you check off on a trip is added to the pantry as Full when you complete checkout (chapter 8).

If the Pantry is turned off in Household, the tile is dimmed and the Pantry screen offers **Go to Settings**.

## 7. Make a shopping list

Screen: **Lists** tab.

1. Tap **New List**.
2. Name it (for example "Sunday Brunch Prep"), pick the **Store** and the **List Date**.
3. Read the green note: with the Pantry on, every Running Low and Out of Stock item is added to the new list automatically.
4. Tap **Create List**. The list opens right away in In-Store mode.
5. In the **Add item from Product Catalog…** box, type part of a name or a category and tap **+ Add** on a result. Items not in the catalog have to be added there first.
6. Use **−** and **+** to set quantity, and the trash icon to remove an item.
7. Tap the pencil at the top right to rename the list or change its date.
8. Back on the Lists tab, each list card shows its store, date, item count, items left and estimated total. The trash icon deletes a list after a confirmation.
9. Open lists always stay at the top. Completed trips are shown one month at a time; use the arrows beside the month name to move between months.
10. Tap the archive icon on a card to put a list away. **Archived** at the top shows everything you archived, and the same icon there restores a list. Archived trips still count in your budget and in Expenses.

## 8. Shop and complete the trip

Screen: **In-Store** tab (or tap any list card).

1. Items are grouped by aisle in store order, with unchecked items first in each aisle.
2. Tap an item as it goes in the cart. The dark card shows **In Cart Running Total** (checked items) and **Est. Total** (everything), plus how many items are left. Everyone in the household sees the checks live, so two people can split the store.
3. When you're done, tap **Complete Checkout & Save Receipt**. If items are still unchecked you're asked to confirm; unchecked items don't count toward spend or restock the pantry.
4. The trip's spend (the checked total) is saved, the list locks and turns amber with a **Completed** tag, and every checked item is set to Full in the pantry (added as Full if it wasn't tracked).
5. Made a mistake? Open the list and tap **Undo Checkout & Restore Pantry**. The list unlocks and each pantry item goes back to the exact status it had.
6. See spending in **Household** → **Expenses**: total completed spend, a bar chart by **Month** or **Date** (tap a bar for its total), and the list of completed trips. The Lists tab's budget card shows this month's spend against the monthly budget.

## Install FreshCart on a phone

- **iPhone (Safari):** open the site, tap Share, then **Add to Home Screen**.
- **Android (Chrome):** open the site, open the menu, then **Install app** or **Add to Home Screen**.

Open it once with a connection so the app and your data are saved for offline use. Updates install themselves (see [PWA auto-update](BUILD_AND_DEPLOY.md#pwa-auto-update)).

## Tour script

One row per tour step, in order. The target is the element the tour would highlight.

| # | Screen | Target | Tour text |
| --- | --- | --- | --- |
| 1 | Welcome | Create / Join tabs | Start a household, or join one with a code from your family. |
| 2 | Lists | Budget card | This month's spend against your budget. |
| 3 | Lists | Pantry tile | Your staples. Badges count what's low or out. |
| 4 | Lists | New List button | Plan a trip. Low pantry items are added for you. |
| 5 | In-Store | Add item box | Search the catalog to add groceries. |
| 6 | In-Store | First item row | Tap to check it off as it goes in the cart. |
| 7 | In-Store | Running total card | What's in the cart so far, and the estimate for the whole list. |
| 8 | In-Store | Complete Checkout button | Save the trip. Bought items refill the pantry. |
| 9 | Household | Join code box | Share this code so others can join. |
| 10 | Household | Stores card | The stores you pick from when you make a list. |
| 11 | Catalog | Add Product button | Add anything the default catalog is missing, with a photo. |
| 12 | Expenses | Bar chart | Completed trips by month or date. |

## Screen index

The app has ten screens and states. The Figma artboard uses the same names.

| Screen | Route | Source file | Reached from |
| --- | --- | --- | --- |
| Sign In / Create Account | any, signed out | `src/pages/Login.tsx` | Opening the app signed out |
| Welcome (create or join household) | any, no household | `src/pages/Onboarding.tsx` | First sign-in |
| Lists (home) | `/` | `src/pages/Dashboard.tsx` | Lists tab |
| New List form | `/` | `src/pages/Dashboard.tsx` | New List button |
| In-Store (list) | `/list/:id` | `src/pages/ListPage.tsx` | In-Store tab, a list card |
| Completed list | `/list/:id` | `src/pages/ListPage.tsx` | After Complete Checkout |
| Home Pantry | `/pantry` | `src/pages/Pantry.tsx` | Pantry tile |
| Household & Settings | `/household` | `src/pages/Household.tsx` | Household tab, avatar on Lists |
| Product Catalog (+ Add Product form, photo picker) | `/catalog` | `src/pages/Catalog.tsx`, `src/components/PhotoPicker.tsx` | Household → Catalog |
| Expenses | `/expenses` | `src/pages/Expenses.tsx` | Household → Expenses |

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Yellow "Firebase isn't configured yet" box | The six `VITE_FIREBASE_*` variables are missing for this environment. Add them (Production and Preview on Vercel) and redeploy. |
| Google sign-in fails with unauthorized domain | Add the domain to Firebase → Authentication → Authorized domains. |
| Google pop-up does nothing | An in-app browser blocked it. Open in Safari or Chrome, or use email and password. |
| "Can't reach the FreshCart database" on Welcome | No connection, Firestore not created yet, or stale offline data on the device. |
| "That join code was not accepted" | Code mistyped or regenerated by the owner. Ask for the current code. |
| "No matching product" when adding to a list | The product isn't in the catalog. Add it in Household → Catalog first. |
| A completed list can't be edited | Checkout locks it. Tap Undo Checkout & Restore Pantry to unlock. |
| Phone still shows the old version | Close FreshCart fully and reopen it; it updates on open. |
| Two people changed the same thing offline | The last change to sync wins. Checking off different items never conflicts. |

