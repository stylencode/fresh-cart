import type { Category, CategoryColor, DefaultCategoryId, Product, ShoppingList } from './types'

/** Categories a new household starts with. Each household can add, edit or delete categories. */
export const DEFAULT_CATEGORIES: (Category & { id: DefaultCategoryId })[] = [
  { id: 'Fruits', name: 'Fruits', icon: '🍎', color: 'rose' },
  { id: 'Vegetables', name: 'Vegetables', icon: '🥦', color: 'emerald' },
  { id: 'Meat', name: 'Meat', icon: '🥩', color: 'red' },
  { id: 'Seafood', name: 'Seafood', icon: '🐟', color: 'cyan' },
  { id: 'Frozen', name: 'Frozen', icon: '🧊', color: 'sky' },
  { id: 'Breakfast', name: 'Breakfast', icon: '🥣', color: 'yellow' },
  { id: 'Dairy', name: 'Dairy', icon: '🧀', color: 'blue' },
  { id: 'Drinks', name: 'Drinks', icon: '🥤', color: 'teal' },
  { id: 'Cans & Jars', name: 'Cans & Jars', icon: '🥫', color: 'orange' },
  { id: 'Grains & Pasta', name: 'Grains & Pasta', icon: '🍝', color: 'amber' },
  { id: 'Baking', name: 'Baking', icon: '🧁', color: 'pink' },
  { id: 'Snacks', name: 'Snacks', icon: '🍿', color: 'fuchsia' },
  { id: 'Bakery', name: 'Bakery', icon: '🥖', color: 'brown' },
  { id: 'Seasoning', name: 'Seasoning', icon: '🧂', color: 'lime' },
  { id: 'Sauces', name: 'Sauces', icon: '🍯', color: 'rust' },
  { id: 'Personal Care', name: 'Personal Care', icon: '🧴', color: 'violet' },
  { id: 'Cleaning', name: 'Cleaning', icon: '🧽', color: 'indigo' },
  { id: 'Paper Products', name: 'Paper Products', icon: '🧻', color: 'slate' },
]
export const UNITS = ['pcs', 'lbs', 'oz', 'bunch', 'carton', 'bag'] as const

/** Stores a new household starts with. Each household can add or remove stores. */
export const DEFAULT_STORES = ['King Soopers', 'Safeway', 'Walmart', 'Target', 'Costco', 'Sprouts', 'Whole Foods', "Trader Joe's"]

/** Classes for each category color: row stripe, small aisle label and picker swatch. */
export const CATEGORY_COLORS: Record<CategoryColor, { stripe: string; text: string; swatch: string }> = {
  rose: { stripe: 'border-l-rose-400', text: 'text-rose-600', swatch: 'bg-rose-400' },
  emerald: { stripe: 'border-l-emerald-500', text: 'text-emerald-700', swatch: 'bg-emerald-500' },
  red: { stripe: 'border-l-red-500', text: 'text-red-600', swatch: 'bg-red-500' },
  cyan: { stripe: 'border-l-cyan-500', text: 'text-cyan-700', swatch: 'bg-cyan-500' },
  sky: { stripe: 'border-l-sky-400', text: 'text-sky-600', swatch: 'bg-sky-400' },
  yellow: { stripe: 'border-l-yellow-400', text: 'text-yellow-700', swatch: 'bg-yellow-400' },
  blue: { stripe: 'border-l-blue-400', text: 'text-blue-600', swatch: 'bg-blue-400' },
  teal: { stripe: 'border-l-teal-400', text: 'text-teal-700', swatch: 'bg-teal-400' },
  orange: { stripe: 'border-l-orange-400', text: 'text-orange-600', swatch: 'bg-orange-400' },
  amber: { stripe: 'border-l-amber-400', text: 'text-amber-700', swatch: 'bg-amber-400' },
  pink: { stripe: 'border-l-pink-400', text: 'text-pink-600', swatch: 'bg-pink-400' },
  fuchsia: { stripe: 'border-l-fuchsia-400', text: 'text-fuchsia-600', swatch: 'bg-fuchsia-400' },
  brown: { stripe: 'border-l-amber-600', text: 'text-amber-800', swatch: 'bg-amber-600' },
  lime: { stripe: 'border-l-lime-500', text: 'text-lime-700', swatch: 'bg-lime-500' },
  rust: { stripe: 'border-l-orange-600', text: 'text-orange-700', swatch: 'bg-orange-600' },
  violet: { stripe: 'border-l-violet-400', text: 'text-violet-600', swatch: 'bg-violet-400' },
  indigo: { stripe: 'border-l-indigo-400', text: 'text-indigo-600', swatch: 'bg-indigo-400' },
  slate: { stripe: 'border-l-slate-400', text: 'text-slate-600', swatch: 'bg-slate-400' },
}

/** Categories from before the 18-section catalog, mapped to their closest new category. */
const LEGACY_CATEGORIES: Record<string, DefaultCategoryId> = {
  Produce: 'Vegetables',
  'Dairy & Eggs': 'Dairy',
  'Meat & Seafood': 'Meat',
  Pantry: 'Cans & Jars',
  Beverages: 'Drinks',
}

/** Categories saved on the household. Households that never edited theirs have none saved and get the defaults. */
export function parseCategories(raw: unknown): Category[] {
  if (!Array.isArray(raw)) return DEFAULT_CATEGORIES
  const seen = new Set<string>()
  const list: Category[] = []
  for (const c of raw as Partial<Category>[]) {
    if (!c || typeof c.id !== 'string' || typeof c.name !== 'string' || seen.has(c.id)) continue
    seen.add(c.id)
    list.push({
      id: c.id,
      name: c.name,
      icon: typeof c.icon === 'string' && c.icon ? c.icon : '🛒',
      color: c.color && Object.hasOwn(CATEGORY_COLORS, c.color) ? c.color : 'slate',
    })
  }
  return list.length > 0 ? list : DEFAULT_CATEGORIES
}

/** The household category a product belongs to. Anything unknown lands in a category that exists, so no product is hidden. */
export function resolveCategoryId(raw: unknown, categories: Category[]): string {
  const has = (id: string) => categories.some((c) => c.id === id)
  if (typeof raw === 'string') {
    if (has(raw)) return raw
    if (Object.hasOwn(LEGACY_CATEGORIES, raw) && has(LEGACY_CATEGORIES[raw])) return LEGACY_CATEGORIES[raw]
  }
  return has('Cans & Jars') ? 'Cans & Jars' : categories[0].id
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
