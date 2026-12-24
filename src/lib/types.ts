/** Ids of the built-in categories. A built-in keeps its id even after a household renames it. */
export type DefaultCategoryId =
  | 'Fruits'
  | 'Vegetables'
  | 'Meat'
  | 'Seafood'
  | 'Frozen'
  | 'Breakfast'
  | 'Dairy'
  | 'Drinks'
  | 'Cans & Jars'
  | 'Grains & Pasta'
  | 'Baking'
  | 'Snacks'
  | 'Bakery'
  | 'Seasoning'
  | 'Sauces'
  | 'Personal Care'
  | 'Cleaning'
  | 'Paper Products'
export type CategoryColor =
  | 'rose' | 'emerald' | 'red' | 'cyan' | 'sky' | 'yellow' | 'blue' | 'teal' | 'orange' | 'amber'
  | 'pink' | 'fuchsia' | 'brown' | 'lime' | 'rust' | 'violet' | 'indigo' | 'slate'

export interface Category {
  /** Stored on products, so renaming a category never touches the products in it */
  id: string
  name: string
  icon: string
  color: CategoryColor
}

export type Unit = 'pcs' | 'lbs' | 'oz' | 'bunch' | 'carton' | 'bag'
export type PantryStatus = 'Full' | 'Running Low' | 'Out of Stock'

export interface Product {
  id: string
  name: string
  /** Id of a category in the household's list */
  category: string
  unit: Unit
  price: number
  /** What the price buys, e.g. "6-pack" or "12 oz box". Empty means one unit. */
  packSize: string
  imageUrl: string
}

export interface ListItem {
  quantity: number
  checked: boolean
}

export interface PantryUpdateSnapshot {
  productId: string
  prevStatus: PantryStatus
  prevQtyNote: string
  /** true when the pantry entry did not change at checkout, so nothing needs restoring */
  wasUnchanged?: boolean
  /** true when checkout created this pantry entry, so undo removes it */
  wasAdded?: boolean
}

export interface ShoppingList {
  id: string
  title: string
  store: string
  /** ISO date yyyy-mm-dd, editable by the user, used for expense grouping */
  date: string
  receiptSaved: boolean
  actualSpend: number | null
  items: Record<string, ListItem>
  checkoutSnapshot: { pantryUpdates: PantryUpdateSnapshot[] } | null
  createdAt: number
  /** Hidden from the Lists screen. Completed lists still count in Expenses. */
  archived: boolean
}

export interface PantryEntry {
  productId: string
  status: PantryStatus
  qtyNote: string
  expiresIn: string
}

export interface Household {
  id: string
  name: string
  ownerId: string
  joinCode: string
  monthlyBudget: number
  pantryEnabled: boolean
  /** Stores this household shops at, editable on the Household screen */
  stores: string[]
  /** Product categories in aisle order, editable on the Catalog screen */
  categories: Category[]
}

export interface Member {
  uid: string
  name: string
  email: string
  role: 'owner' | 'member'
}
