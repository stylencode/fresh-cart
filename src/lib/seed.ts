import type { Category, Unit } from './types'

export interface SeedProduct {
  name: string
  category: Category
  unit: Unit
  price: number
  emoji: string
}

/** Starter catalog added to every new household. Users can edit or delete any of these. */
export const SEED_PRODUCTS: SeedProduct[] = [
  { name: 'Organic Honeycrisp Apples', category: 'Produce', unit: 'lbs', price: 3.49, emoji: '🍎' },
  { name: 'Whole Organic Milk', category: 'Dairy & Eggs', unit: 'carton', price: 5.49, emoji: '🥛' },
  { name: 'Artisan Sourdough Loaf', category: 'Bakery', unit: 'pcs', price: 6.25, emoji: '🍞' },
  { name: 'Pasture-Raised Eggs (12ct)', category: 'Dairy & Eggs', unit: 'carton', price: 6.99, emoji: '🥚' },
  { name: 'Hass Avocados', category: 'Produce', unit: 'bag', price: 4.99, emoji: '🥑' },
  { name: 'Wild Atlantic Salmon Fillet', category: 'Meat & Seafood', unit: 'lbs', price: 13.99, emoji: '🐟' },
  { name: 'Extra Virgin Olive Oil', category: 'Pantry', unit: 'oz', price: 11.5, emoji: '🫒' },
  { name: 'Organic Baby Spinach', category: 'Produce', unit: 'bag', price: 3.99, emoji: '🥬' },
  { name: 'Cold Brew Coffee Concentrate', category: 'Beverages', unit: 'oz', price: 8.99, emoji: '☕' },
  { name: 'Heirloom Cherry Tomatoes', category: 'Produce', unit: 'pcs', price: 4.29, emoji: '🍅' },
  { name: 'Grass-Fed Ribeye Steak', category: 'Meat & Seafood', unit: 'lbs', price: 16.5, emoji: '🥩' },
  { name: 'Sparkling Blood Orange Soda', category: 'Beverages', unit: 'pcs', price: 5.79, emoji: '🍊' },
]
