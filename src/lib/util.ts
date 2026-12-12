import type { Category, Product, ShoppingList } from './types'

export const CATEGORIES: Category[] = [
  'Fruits',
  'Vegetables',
  'Meat',
  'Seafood',
  'Frozen',
  'Breakfast',
  'Dairy',
  'Drinks',
  'Cans & Jars',
  'Grains & Pasta',
  'Baking',
  'Snacks',
  'Bakery',
  'Seasoning',
  'Sauces',
  'Personal Care',
  'Cleaning',
  'Paper Products',
]
export const UNITS = ['pcs', 'lbs', 'oz', 'bunch', 'carton', 'bag'] as const

/** Stores a new household starts with. Each household can add or remove stores. */
export const DEFAULT_STORES = ['King Soopers', 'Safeway', 'Walmart', 'Target', 'Costco', 'Sprouts', 'Whole Foods', "Trader Joe's"]

/** One icon per category, shown on filter chips and on products without a photo. */
export const CATEGORY_ICONS: Record<Category, string> = {
  Fruits: '🍎',
  Vegetables: '🥦',
  Meat: '🥩',
  Seafood: '🐟',
  Frozen: '🧊',
  Breakfast: '🥣',
  Dairy: '🧀',
  Drinks: '🥤',
  'Cans & Jars': '🥫',
  'Grains & Pasta': '🍝',
  Baking: '🧁',
  Snacks: '🍿',
  Bakery: '🥖',
  Seasoning: '🧂',
  Sauces: '🍯',
  'Personal Care': '🧴',
  Cleaning: '🧽',
  'Paper Products': '🧻',
}

/** Thin left-edge stripe that marks a product row's category without a filled label. */
export const categoryStripe: Record<Category, string> = {
  Fruits: 'border-l-rose-400',
  Vegetables: 'border-l-emerald-500',
  Meat: 'border-l-red-500',
  Seafood: 'border-l-cyan-500',
  Frozen: 'border-l-sky-400',
  Breakfast: 'border-l-yellow-400',
  Dairy: 'border-l-blue-400',
  Drinks: 'border-l-teal-400',
  'Cans & Jars': 'border-l-orange-400',
  'Grains & Pasta': 'border-l-amber-400',
  Baking: 'border-l-pink-400',
  Snacks: 'border-l-fuchsia-400',
  Bakery: 'border-l-amber-600',
  Seasoning: 'border-l-lime-500',
  Sauces: 'border-l-orange-600',
  'Personal Care': 'border-l-violet-400',
  Cleaning: 'border-l-indigo-400',
  'Paper Products': 'border-l-slate-400',
}

/** Text color matching each category's stripe, for small aisle labels. */
export const categoryText: Record<Category, string> = {
  Fruits: 'text-rose-600',
  Vegetables: 'text-emerald-700',
  Meat: 'text-red-600',
  Seafood: 'text-cyan-700',
  Frozen: 'text-sky-600',
  Breakfast: 'text-yellow-700',
  Dairy: 'text-blue-600',
  Drinks: 'text-teal-700',
  'Cans & Jars': 'text-orange-600',
  'Grains & Pasta': 'text-amber-700',
  Baking: 'text-pink-600',
  Snacks: 'text-fuchsia-600',
  Bakery: 'text-amber-800',
  Seasoning: 'text-lime-700',
  Sauces: 'text-orange-700',
  'Personal Care': 'text-violet-600',
  Cleaning: 'text-indigo-600',
  'Paper Products': 'text-slate-600',
}

/** Categories from before the 18-section catalog, mapped to their closest new category. */
const LEGACY_CATEGORIES: Record<string, Category> = {
  Produce: 'Vegetables',
  'Dairy & Eggs': 'Dairy',
  'Meat & Seafood': 'Meat',
  Pantry: 'Cans & Jars',
  Beverages: 'Drinks',
}

export function normalizeCategory(raw: unknown): Category {
  if (typeof raw === 'string') {
    if ((CATEGORIES as string[]).includes(raw)) return raw as Category
    if (raw in LEGACY_CATEGORIES) return LEGACY_CATEGORIES[raw]
  }
  return 'Cans & Jars'
}

/** What one price buys: the pack size if set, otherwise the unit. */
export const perLabel = (p: Pick<Product, 'packSize' | 'unit'>) => p.packSize?.trim() || p.unit

/** e.g. "$3.99 / 6-pack" */
export const priceLabel = (p: Pick<Product, 'price' | 'packSize' | 'unit'>) => `${money(p.price)} / ${perLabel(p)}`

export const money = (n: number) => `$${n.toFixed(2)}`

export function todayIso(): string {
  const now = new Date()
  const offsetMs = now.getTimezoneOffset() * 60000
  return new Date(now.getTime() - offsetMs).toISOString().split('T')[0]
}

function parseIso(iso: string): Date {
  return new Date(`${iso}T00:00:00`)
}

export function formatDate(iso: string): string {
  const d = parseIso(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7)
}

export function formatMonth(key: string): string {
  const d = parseIso(`${key}-01`)
  if (Number.isNaN(d.getTime())) return key
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

export function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning,'
  if (h < 18) return 'Good afternoon,'
  return 'Good evening,'
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/** Totals for a list: estimated total of every item, and of the checked (in-cart) items. */
export function listTotals(list: ShoppingList, products: Map<string, Product>) {
  let totalEst = 0
  let checkedEst = 0
  let count = 0
  let unchecked = 0
  for (const [pid, item] of Object.entries(list.items)) {
    const p = products.get(pid)
    if (!p) continue
    const line = p.price * item.quantity
    totalEst += line
    count += 1
    if (item.checked) checkedEst += line
    else unchecked += 1
  }
  return { totalEst, checkedEst, count, unchecked }
}

/** What a completed list counts as spent. */
export function listSpend(list: ShoppingList, products: Map<string, Product>): number {
  if (list.receiptSaved && typeof list.actualSpend === 'number') return list.actualSpend
  return listTotals(list, products).checkedEst
}

export function friendlyAuthError(code: string): string {
  if (code.startsWith('auth/requests-from-referer-')) {
    return 'This site is blocked by the Firebase API key restrictions. Add this domain to the key in Google Cloud console.'
  }
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-login-credentials':
      return 'Email or password is incorrect.'
    case 'auth/email-already-in-use':
      return 'An account with that email already exists. Try signing in.'
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.'
    case 'auth/missing-password':
      return 'Enter a password.'
    case 'auth/invalid-email':
    case 'auth/missing-email':
      return 'That email address does not look right.'
    case 'auth/user-disabled':
      return 'This account has been disabled.'
    case 'auth/too-many-requests':
    case 'auth/quota-exceeded':
      return 'Too many attempts. Wait a moment and try again.'
    case 'auth/network-request-failed':
      return 'No connection. Check your signal and try again.'
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/user-cancelled':
      return ''
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in window. Allow pop-ups and try again.'
    case 'auth/unauthorized-domain':
      return 'This site is not an authorized domain. Add it in Firebase console under Authentication > Settings > Authorized domains.'
    case 'auth/operation-not-allowed':
      return 'This sign-in method is turned off. Enable it in Firebase console under Authentication > Sign-in method.'
    case 'auth/admin-restricted-operation':
      return 'New sign-ups are turned off for this app in Firebase Authentication settings.'
    case 'auth/configuration-not-found':
      return 'Firebase Authentication is not set up for this project yet. Open Authentication in Firebase console and click Get started.'
    case 'auth/invalid-api-key':
    case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
      return 'The Firebase API key is invalid. Check VITE_FIREBASE_API_KEY in your environment variables, then redeploy.'
    case 'auth/app-not-authorized':
      return 'This app is not authorized to use Firebase Authentication with this API key.'
    case 'auth/internal-error':
      return 'Firebase had an internal error. Please try again.'
    default:
      return code ? `Something went wrong (${code}). Please try again.` : 'Something went wrong. Please try again.'
  }
}

/**
 * Firestore writes only resolve once the server confirms them, which never happens while offline.
 * The app updates instantly from the local cache, so writes are fire-and-forget; if the server
 * later rejects one (e.g. permissions), surface it through a window event the Toast listens for.
 */
export function track(p: Promise<unknown>): void {
  p.catch((err) => {
    console.error('Write failed', err)
    window.dispatchEvent(new CustomEvent('freshcart:write-error', { detail: err }))
  })
}

/** Rejects with a Firestore-style 'deadline-exceeded' error if the promise takes longer than ms. */
export function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(Object.assign(new Error('Timed out waiting for the server'), { code: 'deadline-exceeded' })), ms)
    p.then(
      (v) => {
        clearTimeout(t)
        resolve(v)
      },
      (e) => {
        clearTimeout(t)
        reject(e)
      },
    )
  })
}

/** Plain-language message for Firestore errors during household setup. */
export function friendlyHouseholdError(err: unknown, action: 'create' | 'join'): string {
  const { code = '', message = '' } = (err ?? {}) as { code?: string; message?: string }
  switch (code) {
    case 'unavailable':
    case 'deadline-exceeded':
    case 'failed-precondition':
      return "Can't reach the FreshCart database. Check your connection. If you are online, the Firestore database may not be created in Firebase yet, or this device has old offline data."
    case 'not-found':
      return 'The Firestore database for this app does not exist yet. Create it in Firebase console under Firestore Database.'
    case 'permission-denied':
      return action === 'join'
        ? 'That join code was not accepted. Ask for a fresh code and try again.'
        : 'Firebase refused to save the household. Check that the Firestore security rules are published.'
    default:
      return code ? `${message || 'Something went wrong.'} (${code})` : message || 'Something went wrong. Please try again.'
  }
}
