import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'ms-wishlist'
const Ctx = createContext(null)

const read = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(read)

  // Har change localStorage mein save (refresh par bhi wishlist bachi rehti hai)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids))
    } catch {
      /* private mode: ignore */
    }
  }, [ids])

  // Doosre tab mein change ho to yahan bhi update
  useEffect(() => {
    const onStorage = (e) => e.key === KEY && setIds(read())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const toggle = useCallback(
    (id) => setIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])),
    []
  )
  const remove = useCallback((id) => setIds((p) => p.filter((x) => x !== id)), [])
  const clear = useCallback(() => setIds([]), [])

  const value = useMemo(
    () => ({ ids, count: ids.length, has: (id) => ids.includes(id), toggle, remove, clear }),
    [ids, toggle, remove, clear]
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useWishlist() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useWishlist ko <WishlistProvider> ke andar use karein')
  return c
}