export type Category =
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
export type Unit = 'pcs' | 'lbs' | 'oz' | 'bunch' | 'carton' | 'bag'
export type PantryStatus = 'Full' | 'Running Low' | 'Out of Stock'

export interface Product {
  id: string
  name: string
  category: Category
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
}

export interface Member {
  uid: string
  name: string
  email: string
  role: 'owner' | 'member'
}
