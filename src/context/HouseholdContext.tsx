import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocFromServer,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from './AuthContext'
import { OLD_SAMPLE_NAMES, SEED_PRODUCTS } from '../lib/seed'
import { DEFAULT_CATEGORIES, DEFAULT_STORES, listTotals, parseCategories, resolveCategoryId, track, withTimeout } from '../lib/util'
import type {
  Category,
  Household,
  Member,
  PantryEntry,
  PantryStatus,
  PantryUpdateSnapshot,
  Product,
  ShoppingList,
} from '../lib/types'

type ProductInput = Omit<Product, 'id'>

interface HouseholdState {
  /** false until we know whether this user already belongs to a household */
  ready: boolean
  household: Household | null
  members: Member[]
  products: Product[]
  productMap: Map<string, Product>
  /** This household's categories in aisle order. Never empty. */
  categories: Category[]
  categoryMap: Map<string, Category>
  lists: ShoppingList[]
  pantry: PantryEntry[]

  createHousehold: (name: string) => Promise<void>
  joinHousehold: (code: string) => Promise<void>
  leaveHousehold: () => void
  regenerateJoinCode: () => void
  updateSettings: (patch: Partial<Pick<Household, 'monthlyBudget' | 'pantryEnabled' | 'name' | 'stores'>>) => void

  /** Adds a category, or changes the one with this id. Returns its id. */
  saveCategory: (input: Omit<Category, 'id'>, id?: string) => string
  /** Deletes a category and moves its products to another one. */
  deleteCategory: (id: string, moveToId: string) => void

  saveProduct: (input: ProductInput, id?: string) => void
  deleteProduct: (id: string) => void
  /** Adds default catalog products this household doesn't have yet and removes the old unused samples. */
  loadDefaultCatalog: () => { added: number; removed: number }

  createList: (input: { title: string; store: string; date: string }) => string
  updateListDetails: (listId: string, patch: { title?: string; date?: string }) => void
  setListArchived: (listId: string, archived: boolean) => void
  deleteList: (listId: string) => void
  addItem: (listId: string, productId: string) => void
  changeQuantity: (listId: string, productId: string, delta: number) => void
  removeItem: (listId: string, productId: string) => void
  toggleItem: (listId: string, productId: string, checked: boolean) => void
  completeCheckout: (listId: string) => { spend: number; restocked: number }
  undoCheckout: (listId: string) => { reverted: number }

  addToPantry: (productId: string) => void
  setPantryStatus: (productId: string, status: PantryStatus) => void
  removeFromPantry: (productId: string) => void
}

const HouseholdContext = createContext<HouseholdState | null>(null)

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O/1/I
function makeJoinCode(): string {
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('')
}

/** How long to wait for the server before trusting an empty answer from the local cache. */
const SERVER_WAIT_MS = 10_000

const qtyNoteFor = (status: PantryStatus, unit: string) =>
  status === 'Full' ? `Stocked (${unit})` : status === 'Running Low' ? 'Low supply' : '0 remaining'

export function HouseholdProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const uid = user?.uid ?? null

  const [profileLoaded, setProfileLoaded] = useState(false)
  const [householdId, setHouseholdId] = useState<string | null>(null)
  const [household, setHousehold] = useState<Household | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [rawProducts, setRawProducts] = useState<Product[]>([])
  const [lists, setLists] = useState<ShoppingList[]>([])
  const [pantry, setPantry] = useState<PantryEntry[]>([])
  const [householdLoaded, setHouseholdLoaded] = useState(false)

  // 1) Which household does this user belong to?
  useEffect(() => {
    setProfileLoaded(false)
    setHouseholdId(null)
    if (!uid) return
    // On a new device the local cache is empty, so the first answer says "no household" before
    // the server has replied. Wait for the server (or a timeout) before trusting an empty profile,
    // otherwise a returning user is sent to onboarding and may create a second household.
    const fallback = window.setTimeout(() => setProfileLoaded(true), SERVER_WAIT_MS)
    const unsub = onSnapshot(
      doc(db, 'users', uid),
      { includeMetadataChanges: true },
      (snap) => {
        const id = (snap.data()?.householdId as string | undefined) ?? null
        if (!id && snap.metadata.fromCache) return
        // Creating or joining a household shows up here before the server has saved it. Until then the
        // server refuses to share the household's data, and a refused listener never retries.
        if (id && snap.metadata.hasPendingWrites) return
        setHouseholdId(id)
        setProfileLoaded(true)
      },
      (err) => {
        console.error('[FreshCart] profile listener failed', err)
        setProfileLoaded(true)
      },
    )
    return () => {
      window.clearTimeout(fallback)
      unsub()
    }
  }, [uid])

  // 2) Subscribe to everything in that household
  useEffect(() => {
    setHousehold(null)
    setMembers([])
    setRawProducts([])
    setLists([])
    setPantry([])
    setHouseholdLoaded(false)
    if (!householdId) return
    const base = `households/${householdId}`
    const fallback = window.setTimeout(() => setHouseholdLoaded(true), SERVER_WAIT_MS)
    const unsubs = [
      () => window.clearTimeout(fallback),
      onSnapshot(doc(db, base), { includeMetadataChanges: true }, (snap) => {
        const d = snap.data()
        // Same as above: an empty cache is not proof the household is gone.
        if ((!snap.exists() || !d) && snap.metadata.fromCache) return
        if (!snap.exists() || !d) {
          setHousehold(null)
        } else {
          setHousehold({
            id: snap.id,
            name: d.name ?? 'Household',
            ownerId: d.ownerId,
            joinCode: d.joinCode ?? '',
            monthlyBudget: typeof d.monthlyBudget === 'number' ? d.monthlyBudget : 500,
            pantryEnabled: d.pantryEnabled !== false,
            stores: Array.isArray(d.stores) ? (d.stores as unknown[]).filter((x): x is string => typeof x === 'string') : DEFAULT_STORES,
            categories: parseCategories(d.categories),
          })
        }
        setHouseholdLoaded(true)
      }, (err) => {
        console.error('[FreshCart] household listener failed', err)
        setHouseholdLoaded(true)
      }),
      onSnapshot(collection(db, `${base}/members`), (snap) => {
        setMembers(
          snap.docs.map((m) => ({
            uid: m.id,
            name: m.data().name ?? 'Member',
            email: m.data().email ?? '',
            role: m.data().role === 'owner' ? 'owner' : 'member',
          })),
        )
      }),
      onSnapshot(collection(db, `${base}/products`), (snap) => {
        const list = snap.docs.map((p): Product => {
          const d = p.data()
          return {
            id: p.id,
            name: d.name ?? 'Product',
            category: typeof d.category === 'string' ? d.category : '',
            unit: d.unit ?? 'pcs',
            price: typeof d.price === 'number' ? d.price : 0,
            packSize: typeof d.packSize === 'string' ? d.packSize : '',
            imageUrl: typeof d.imageUrl === 'string' ? d.imageUrl : '',
          }
        })
        list.sort((a, b) => a.name.localeCompare(b.name))
        setRawProducts(list)
      }),
      onSnapshot(collection(db, `${base}/lists`), (snap) => {
        const list = snap.docs.map((l) => {
          const d = l.data()
          return {
            id: l.id,
            title: d.title ?? 'Untitled list',
            store: d.store ?? '',
            date: d.date ?? '',
            receiptSaved: Boolean(d.receiptSaved),
            actualSpend: typeof d.actualSpend === 'number' ? d.actualSpend : null,
            items: (d.items ?? {}) as ShoppingList['items'],
            checkoutSnapshot: (d.checkoutSnapshot ?? null) as ShoppingList['checkoutSnapshot'],
            archived: d.archived === true,
            createdAt: d.createdAt?.toMillis?.() ?? Date.now(),
          } satisfies ShoppingList
        })
        list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt - a.createdAt))
        setLists(list)
      }),
      onSnapshot(collection(db, `${base}/pantry`), (snap) => {
        setPantry(
          snap.docs.map((p) => ({
            productId: p.id,
            status: (p.data().status ?? 'Full') as PantryStatus,
            qtyNote: p.data().qtyNote ?? '',
            expiresIn: p.data().expiresIn ?? '',
          })),
        )
      }),
    ]
    return () => unsubs.forEach((u) => u())
  }, [householdId])

  const categories = household?.categories ?? DEFAULT_CATEGORIES
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  const products = useMemo(
    () => rawProducts.map((p) => ({ ...p, category: resolveCategoryId(p.category, categories) })),
    [rawProducts, categories],
  )
  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])
  const hid = householdId
  const need = () => {
    if (!hid) throw new Error('No household')
    return hid
  }
  const listRef = (listId: string) => doc(db, `households/${need()}/lists/${listId}`)

  // ---- household lifecycle -------------------------------------------------
  /**
   * Creating or joining a household must reach the server. Without this check the write lands in
   * the offline cache only: the app looks fine on this device, but nobody else (and no other
   * device) ever sees the household.
   */
  const requireServer = async (uidToCheck: string) => {
    await withTimeout(getDocFromServer(doc(db, 'users', uidToCheck)), SERVER_WAIT_MS)
  }

  const createHousehold = useCallback(
    async (name: string) => {
      if (!user) throw new Error('Not signed in')
      await requireServer(user.uid)
      const newRef = doc(collection(db, 'households'))
      const code = makeJoinCode()
      const batch = writeBatch(db)
      batch.set(newRef, {
        name: name.trim() || 'My Household',
        ownerId: user.uid,
        joinCode: code,
        monthlyBudget: 500,
        pantryEnabled: true,
        stores: DEFAULT_STORES,
        createdAt: serverTimestamp(),
      })
      batch.set(doc(db, `households/${newRef.id}/members/${user.uid}`), {
        name: user.displayName || user.email?.split('@')[0] || 'Owner',
        email: user.email ?? '',
        role: 'owner',
        joinedAt: serverTimestamp(),
      })
      batch.set(doc(db, 'joinCodes', code), { householdId: newRef.id, createdAt: serverTimestamp() })
      for (const p of SEED_PRODUCTS) {
        batch.set(doc(collection(db, `households/${newRef.id}/products`)), { ...p })
      }
      batch.set(doc(db, 'users', user.uid), { householdId: newRef.id }, { merge: true })
      await withTimeout(batch.commit(), 20_000)
    },
    [user],
  )

  const joinHousehold = useCallback(
    async (rawCode: string) => {
      if (!user) throw new Error('Not signed in')
      const code = rawCode.trim().toUpperCase().replace(/\s|-/g, '')
      await requireServer(user.uid)
      const codeSnap = await withTimeout(getDocFromServer(doc(db, 'joinCodes', code)), SERVER_WAIT_MS)
      if (!codeSnap.exists()) throw new Error('That join code was not found. Check it and try again.')
      const targetId = codeSnap.data().householdId as string
      const batch = writeBatch(db)
      batch.set(doc(db, `households/${targetId}/members/${user.uid}`), {
        name: user.displayName || user.email?.split('@')[0] || 'Member',
        email: user.email ?? '',
        role: 'member',
        viaCode: code,
        joinedAt: serverTimestamp(),
      })
      batch.set(doc(db, 'users', user.uid), { householdId: targetId }, { merge: true })
      await withTimeout(batch.commit(), 20_000)
    },
    [user],
  )

  const leaveHousehold = useCallback(() => {
    if (!user || !hid) return
    const batch = writeBatch(db)
    batch.delete(doc(db, `households/${hid}/members/${user.uid}`))
    batch.set(doc(db, 'users', user.uid), { householdId: deleteField() }, { merge: true })
    track(batch.commit())
  }, [user, hid])

  const regenerateJoinCode = useCallback(() => {
    if (!household) return
    const code = makeJoinCode()
    const batch = writeBatch(db)
    batch.delete(doc(db, 'joinCodes', household.joinCode))
    batch.set(doc(db, 'joinCodes', code), { householdId: household.id, createdAt: serverTimestamp() })
    batch.update(doc(db, 'households', household.id), { joinCode: code })
    track(batch.commit())
  }, [household])

  const updateSettings: HouseholdState['updateSettings'] = useCallback(
    (patch) => {
      track(updateDoc(doc(db, 'households', need()), patch))
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hid],
  )

  // ---- categories --------------------------------------------------------------
  const saveCategory: HouseholdState['saveCategory'] = (input, id) => {
    const h = need()
    const savedId = id ?? doc(collection(db, 'households')).id
    const next = id ? categories.map((c) => (c.id === id ? { id, ...input } : c)) : [...categories, { id: savedId, ...input }]
    track(updateDoc(doc(db, 'households', h), { categories: next }))
    return savedId
  }

  const deleteCategory: HouseholdState['deleteCategory'] = (id, moveToId) => {
    const h = need()
    if (id === moveToId || !categoryMap.has(moveToId)) return
    const moving = products.filter((p) => p.category === id)
    // Firestore allows 500 writes per batch. The category itself goes in the last one, after its products have moved.
    for (let i = 0; i === 0 || i < moving.length; i += 450) {
      const batch = writeBatch(db)
      for (const p of moving.slice(i, i + 450)) batch.update(doc(db, `households/${h}/products/${p.id}`), { category: moveToId })
      if (i + 450 >= moving.length) batch.update(doc(db, 'households', h), { categories: categories.filter((c) => c.id !== id) })
      track(batch.commit())
    }
  }

  // ---- catalog -----------------------------------------------------------------
  const saveProduct: HouseholdState['saveProduct'] = (input, id) => {
    const col = `households/${need()}/products`
    if (id) track(updateDoc(doc(db, `${col}/${id}`), { ...input }))
    else track(setDoc(doc(collection(db, col)), input))
  }

  const deleteProduct: HouseholdState['deleteProduct'] = (id) => {
    const h = need()
    const batch = writeBatch(db)
    batch.delete(doc(db, `households/${h}/products/${id}`))
    batch.delete(doc(db, `households/${h}/pantry/${id}`))
    for (const l of lists) {
      if (l.items[id]) batch.update(doc(db, `households/${h}/lists/${l.id}`), { [`items.${id}`]: deleteField() })
    }
    track(batch.commit())
  }

  const loadDefaultCatalog: HouseholdState['loadDefaultCatalog'] = () => {
    const h = need()
    const key = (n: string) => n.trim().toLowerCase()
    const have = new Set(products.map((p) => key(p.name)))
    const inLists = new Set(lists.flatMap((l) => Object.keys(l.items)))
    const oldNames = new Set(OLD_SAMPLE_NAMES.map(key))
    const removable = products.filter((p) => oldNames.has(key(p.name)) && !inLists.has(p.id))
    const toAdd = SEED_PRODUCTS.filter((p) => !have.has(key(p.name)))

    // Firestore allows 500 writes per batch
    type Op = (b: ReturnType<typeof writeBatch>) => void
    const ops: Op[] = []
    for (const p of removable) {
      ops.push((b) => b.delete(doc(db, `households/${h}/products/${p.id}`)))
      ops.push((b) => b.delete(doc(db, `households/${h}/pantry/${p.id}`)))
    }
    // Bring back any default category the household deleted that these products need
    const restored = DEFAULT_CATEGORIES.filter((c) => !categoryMap.has(c.id) && toAdd.some((p) => p.category === c.id))
    if (restored.length > 0) ops.push((b) => b.update(doc(db, 'households', h), { categories: [...categories, ...restored] }))
    for (const p of toAdd) ops.push((b) => b.set(doc(collection(db, `households/${h}/products`)), { ...p }))
    for (let i = 0; i < ops.length; i += 450) {
      const batch = writeBatch(db)
      ops.slice(i, i + 450).forEach((op) => op(batch))
      track(batch.commit())
    }
    return { added: toAdd.length, removed: removable.length }
  }

  // ---- lists ----------------------------------------------------------------------
  const createList: HouseholdState['createList'] = ({ title, store, date }) => {
    const h = need()
    const newRef = doc(collection(db, `households/${h}/lists`))
    const items: Record<string, { quantity: number; checked: boolean }> = {}
    if (household?.pantryEnabled) {
      for (const entry of pantry) {
        if (entry.status !== 'Full' && productMap.has(entry.productId)) {
          items[entry.productId] = { quantity: 1, checked: false }
        }
      }
    }
    track(setDoc(newRef, {
      title,
      store,
      date,
      receiptSaved: false,
      actualSpend: null,
      items,
      checkoutSnapshot: null,
      createdAt: serverTimestamp(),
    }))
    return newRef.id
  }

  const updateListDetails: HouseholdState['updateListDetails'] = (listId, patch) => {
    track(updateDoc(listRef(listId), patch))
  }

  const setListArchived: HouseholdState['setListArchived'] = (listId, archived) => {
    track(updateDoc(listRef(listId), { archived }))
  }

  const deleteList: HouseholdState['deleteList'] = (listId) => {
    track(deleteDoc(listRef(listId)))
  }

  const addItem: HouseholdState['addItem'] = (listId, productId) => {
    const list = lists.find((l) => l.id === listId)
    const existing = list?.items[productId]
    track(
      updateDoc(listRef(listId), {
        [`items.${productId}`]: { quantity: (existing?.quantity ?? 0) + 1, checked: false },
      }),
    )
  }

  const changeQuantity: HouseholdState['changeQuantity'] = (listId, productId, delta) => {
    const list = lists.find((l) => l.id === listId)
    const existing = list?.items[productId]
    if (!existing) return
    const next = existing.quantity + delta
    if (next <= 0) track(updateDoc(listRef(listId), { [`items.${productId}`]: deleteField() }))
    else track(updateDoc(listRef(listId), { [`items.${productId}.quantity`]: next }))
  }

  const removeItem: HouseholdState['removeItem'] = (listId, productId) => {
    track(updateDoc(listRef(listId), { [`items.${productId}`]: deleteField() }))
  }

  const toggleItem: HouseholdState['toggleItem'] = (listId, productId, checked) => {
    // Field-level update so two people checking different items never overwrite each other
    track(updateDoc(listRef(listId), { [`items.${productId}.checked`]: checked }))
  }

  // ---- checkout --------------------------------------------------------------------
  const completeCheckout: HouseholdState['completeCheckout'] = (listId) => {
    const h = need()
    const list = lists.find((l) => l.id === listId)
    if (!list || list.receiptSaved) return { spend: 0, restocked: 0 }
    const { checkedEst } = listTotals(list, productMap)
    const spend = Number(checkedEst.toFixed(2))

    const batch = writeBatch(db)
    const snapshots: PantryUpdateSnapshot[] = []
    let restocked = 0
    if (household?.pantryEnabled) {
      // Everything bought (checked off) goes back to Full. Bought products that aren't in the
      // pantry yet are added as Full, so the pantry fills itself from real trips.
      const pantryById = new Map(pantry.map((e) => [e.productId, e]))
      for (const [productId, item] of Object.entries(list.items)) {
        if (!item.checked) continue
        const prod = productMap.get(productId)
        if (!prod) continue
        const ref = doc(db, `households/${h}/pantry/${productId}`)
        const entry = pantryById.get(productId)
        if (entry) {
          snapshots.push({
            productId,
            prevStatus: entry.status,
            prevQtyNote: entry.qtyNote,
            wasUnchanged: entry.status === 'Full',
          })
          batch.update(ref, { status: 'Full', qtyNote: `Restocked (${prod.packSize || prod.unit})` })
          if (entry.status !== 'Full') restocked += 1
        } else {
          snapshots.push({ productId, prevStatus: 'Full', prevQtyNote: '', wasAdded: true })
          batch.set(ref, { status: 'Full', qtyNote: `Stocked (${prod.packSize || prod.unit})`, expiresIn: '' })
          restocked += 1
        }
      }
    }
    batch.update(listRef(listId), {
      receiptSaved: true,
      actualSpend: spend,
      checkoutSnapshot: { pantryUpdates: snapshots },
    })
    track(batch.commit())
    return { spend, restocked }
  }

  const undoCheckout: HouseholdState['undoCheckout'] = (listId) => {
    const h = need()
    const list = lists.find((l) => l.id === listId)
    if (!list || !list.receiptSaved) return { reverted: 0 }
    const batch = writeBatch(db)
    let reverted = 0
    for (const snap of list.checkoutSnapshot?.pantryUpdates ?? []) {
      // Skip entries that were deleted from the pantry since checkout
      if (!pantry.some((p) => p.productId === snap.productId)) continue
      if (snap.wasAdded) {
        batch.delete(doc(db, `households/${h}/pantry/${snap.productId}`))
        reverted += 1
        continue
      }
      batch.update(doc(db, `households/${h}/pantry/${snap.productId}`), {
        status: snap.prevStatus,
        qtyNote: snap.prevQtyNote,
      })
      if (!snap.wasUnchanged) reverted += 1
    }
    batch.update(listRef(listId), { receiptSaved: false, actualSpend: null, checkoutSnapshot: null })
    track(batch.commit())
    return { reverted }
  }

  // ---- pantry -------------------------------------------------------------------
  const addToPantry: HouseholdState['addToPantry'] = (productId) => {
    const prod = productMap.get(productId)
    track(
      setDoc(doc(db, `households/${need()}/pantry/${productId}`), {
        status: 'Full',
        qtyNote: prod ? `Stocked (${prod.unit})` : 'Stocked',
        expiresIn: '',
      }),
    )
  }

  const setPantryStatus: HouseholdState['setPantryStatus'] = (productId, status) => {
    const prod = productMap.get(productId)
    track(
      updateDoc(doc(db, `households/${need()}/pantry/${productId}`), {
        status,
        qtyNote: qtyNoteFor(status, prod?.unit ?? 'pcs'),
      }),
    )
  }

  const removeFromPantry: HouseholdState['removeFromPantry'] = (productId) => {
    track(deleteDoc(doc(db, `households/${need()}/pantry/${productId}`)))
  }

  const ready = !uid || (profileLoaded && (!householdId || householdLoaded))

  const value: HouseholdState = {
    ready,
    household,
    members,
    products,
    productMap,
    categories,
    categoryMap,
    lists,
    pantry,
    createHousehold,
    joinHousehold,
    leaveHousehold,
    regenerateJoinCode,
    updateSettings,
    saveCategory,
    deleteCategory,
    saveProduct,
    deleteProduct,
    loadDefaultCatalog,
    createList,
    updateListDetails,
    setListArchived,
    deleteList,
    addItem,
    changeQuantity,
    removeItem,
    toggleItem,
    completeCheckout,
    undoCheckout,
    addToPantry,
    setPantryStatus,
    removeFromPantry,
  }

  return <HouseholdContext.Provider value={value}>{children}</HouseholdContext.Provider>
}

export function useHousehold() {
  const ctx = useContext(HouseholdContext)
  if (!ctx) throw new Error('useHousehold must be used inside HouseholdProvider')
  return ctx
}
