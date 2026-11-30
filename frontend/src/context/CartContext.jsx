import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'ms-cart'
export const MAX_QTY = 10
const Ctx = createContext(null)

const read = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(v) ? v.filter((i) => i && i.qty > 0) : []
  } catch {
    return []
  }
}

/* Cart mein sirf { id, qty } save hota hai. Price/naam hamesha products se aate hain,
   is liye price badalne par cart khud update ho jata hai. */
export function CartProvider({ children }) {
  const [items, setItems] = useState(read)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items))
    } catch {
      /* private mode: ignore */
    }
  }, [items])

  useEffect(() => {
    const onStorage = (e) => e.key === KEY && setItems(read())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const addItem = useCallback((product, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.id === product.id)
      if (found) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: Math.min(i.qty + qty, MAX_QTY) } : i
        )
      }
      return [...prev, { id: product.id, qty: Math.min(qty, MAX_QTY) }]
    })
  }, [])

  const setQty = useCallback(
    (id, qty) =>
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(qty, MAX_QTY)) } : i))
      ),
    []
  )

  const remove = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      addItem,
      setQty,
      remove,
      clear,
    }),
    [items, addItem, setQty, remove, clear]
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart ko <CartProvider> ke andar use karein')
  return c
}