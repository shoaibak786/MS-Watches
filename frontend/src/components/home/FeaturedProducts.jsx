import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Eye,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react'
import { PRODUCTS, formatPrice } from '../../data/product'
import { useCart } from '../../context/CartContext' // <-- apne CartContext ka path/naam check karein
import WatchArt from './WatchArt'
import './FeaturedProducts.css'

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'men', label: 'Men' },
  { id: 'women', label: 'Women' },
  { id: 'gifts', label: 'Gifts' },
]

const SORTS = [
  { id: 'featured', label: 'Featured' },
  { id: 'low', label: 'Price: low to high' },
  { id: 'high', label: 'Price: high to low' },
]

// Where a product links to. Change when your product page exists,
// e.g. (p) => `/product/${p.id}`
const defaultProductPath = (p) => `/product/${p.id}`

// moves the soft light inside a card with the cursor (no re-render)
const trackLight = (e) => {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}

/* ------------------------------------------------------------------ */
/* Quick view dialog                                                   */
/* ------------------------------------------------------------------ */
function QuickView({ product, onClose, onAdd, isAdded, isWished, onWish, path }) {
  const panelRef = useRef(null)
  const closeRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  // runs once on open: lock scroll, trap focus, restore focus on close
  useEffect(() => {
    const previous = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKey = (e) => {
      if (e.key === 'Escape') {
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const items = panelRef.current.querySelectorAll(
        'a[href], button:not([disabled])'
      )
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      previous?.focus?.()
    }
  }, [])

  return (
    <div className="ms-qv-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="ms-qv"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ms-qv-title"
      >
        <button className="ms-qv-close" ref={closeRef} onClick={onClose} aria-label="Close quick view">
          <X size={20} />
        </button>

        <div className="ms-qv-media" onPointerMove={trackLight}>
          {product.image ? (
            <img src={product.image} alt={product.name} />
          ) : (
            <WatchArt art={product.art} className="ms-qv-art" />
          )}
          {product.tag && (
            <span className={`ms-card-tag ms-card-tag-${product.tag.toLowerCase()}`}>
              {product.tag}
            </span>
          )}
        </div>

        <div className="ms-qv-body">
          <small>{product.category}</small>
          <h3 id="ms-qv-title">{product.name}</h3>

          <div className="ms-card-price ms-qv-price">
            <strong>{formatPrice(product.price)}</strong>
            {product.oldPrice && <s>{formatPrice(product.oldPrice)}</s>}
          </div>

          {product.description && <p className="ms-qv-desc">{product.description}</p>}

          <ul className="ms-qv-perks">
            <li>
              <Truck size={17} /> Free delivery
            </li>
            <li>
              <ShieldCheck size={17} /> 2 year warranty
            </li>
            <li>
              <BadgeCheck size={17} /> 100% original
            </li>
          </ul>

          <div className="ms-qv-actions">
            <button className={`ms-qv-add ${isAdded ? 'done' : ''}`} onClick={() => onAdd(product)}>
              {isAdded ? (
                <>
                  <Check size={17} /> Added to bag
                </>
              ) : (
                <>
                  <ShoppingBag size={17} /> Add to bag
                </>
              )}
            </button>
            <button
              className={`ms-qv-wish ${isWished ? 'active' : ''}`}
              onClick={() => onWish(product)}
              aria-pressed={isWished}
              aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart size={19} fill={isWished ? 'currentColor' : 'none'} />
            </button>
          </div>

          <Link to={path(product)} className="ms-qv-link" onClick={onClose}>
            View full details
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

/**
 * Props (all optional):
 *  - onAddToCart(product)    agar na diya to CartContext ka addToCart use hota hai
 *  - onToggleWishlist(product)
 *  - wishlistIds: string[]   (controlled wishlist)
 *  - productPath(product)    link for a product
 *  - limit                   how many products to show (default 8)
 */
function FeaturedProducts({
  onAddToCart,
  onToggleWishlist,
  wishlistIds,
  productPath = defaultProductPath,
  limit = 8,
}) {
  const { addItem } = useCart()

  const [tab, setTab] = useState('all')
  const [sort, setSort] = useState('featured')
  const [seen, setSeen] = useState(false)
  const [added, setAdded] = useState(null)
  const [quick, setQuick] = useState(null)
  const [localWish, setLocalWish] = useState([])

  const gridRef = useRef(null)
  const timer = useRef(0)

  const wished = wishlistIds ?? localWish

  const list = useMemo(() => {
    const items = PRODUCTS.filter((p) => tab === 'all' || p.collection === tab).slice(0, limit)
    if (sort === 'low') return [...items].sort((a, b) => a.price - b.price)
    if (sort === 'high') return [...items].sort((a, b) => b.price - a.price)
    return items
  }, [tab, sort, limit])

  // reveal the grid once, the first time it scrolls into view
  useEffect(() => {
    const el = gridRef.current
    if (!el || !('IntersectionObserver' in window)) {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.1 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  const handleAdd = (product) => {
    ;(onAddToCart ?? addItem)(product)
    setAdded(product.id)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(null), 1700)
  }

  const handleWish = (product) => {
    onToggleWishlist?.(product)
    if (!wishlistIds) {
      setLocalWish((ids) =>
        ids.includes(product.id) ? ids.filter((i) => i !== product.id) : [...ids, product.id]
      )
    }
  }

  return (
    <section className="ms-products" aria-labelledby="ms-products-title">
      <div className="ms-products-inner">

        <header className="ms-products-head">
          <h2 id="ms-products-title">
            Our <em>Bestsellers</em>
          </h2>
          <p>
            Hand-picked pieces our customers choose again and again.
            Every watch ships free with a 2 year warranty.
          </p>
        </header>

        <div className="ms-products-toolbar">
          <div className="ms-products-tabs" role="tablist" aria-label="Filter watches">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                className={tab === t.id ? 'active' : ''}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="ms-products-tools">
            <span className="ms-products-count" aria-live="polite">
              {list.length} {list.length === 1 ? 'watch' : 'watches'}
            </span>
            <label className="ms-products-sort">
              <span>Sort by</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div
          key={`${tab}-${sort}`}
          ref={gridRef}
          className={`ms-products-grid ${seen ? 'is-seen' : ''}`}
        >
          {list.map((p, i) => {
            const isWished = wished.includes(p.id)
            const isAdded = added === p.id

            return (
              <article className="ms-card" key={p.id} style={{ '--i': i }}>

                <div className="ms-card-media" onPointerMove={trackLight}>
                  <Link
                    to={productPath(p)}
                    className="ms-card-link"
                    aria-label={`View ${p.name}`}
                  >
                    {p.image ? (
                      <img src={p.image} alt={p.name} loading="lazy" />
                    ) : (
                      <WatchArt art={p.art} className="ms-card-art" />
                    )}
                  </Link>

                  {p.tag && (
                    <span className={`ms-card-tag ms-card-tag-${p.tag.toLowerCase()}`}>
                      {p.tag}
                    </span>
                  )}

                  <button
                    className={`ms-card-heart ${isWished ? 'active' : ''}`}
                    onClick={() => handleWish(p)}
                    aria-label={isWished ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`}
                    aria-pressed={isWished}
                  >
                    <Heart size={17} fill={isWished ? 'currentColor' : 'none'} />
                  </button>

                  <div className="ms-card-actions">
                    <button
                      className="ms-card-quick"
                      onClick={() => setQuick(p)}
                      aria-label={`Quick view ${p.name}`}
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      className={`ms-card-add ${isAdded ? 'done' : ''}`}
                      onClick={() => handleAdd(p)}
                    >
                      {isAdded ? (
                        <>
                          <Check size={16} /> Added to bag
                        </>
                      ) : (
                        <>
                          <ShoppingBag size={16} /> Add to bag
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="ms-card-info">
                  <small>{p.category}</small>
                  <h3>
                    <Link to={productPath(p)}>{p.name}</Link>
                  </h3>
                  <div className="ms-card-price">
                    <strong>{formatPrice(p.price)}</strong>
                    {p.oldPrice && <s>{formatPrice(p.oldPrice)}</s>}
                  </div>
                </div>

              </article>
            )
          })}
        </div>

        <div className="ms-products-foot">
          <Link to="/shop" className="ms-products-all">
            View all watches
            <ArrowRight size={16} />
          </Link>
        </div>

      </div>

      {quick && (
        <QuickView
          product={quick}
          onClose={() => setQuick(null)}
          onAdd={handleAdd}
          isAdded={added === quick.id}
          isWished={wished.includes(quick.id)}
          onWish={handleWish}
          path={productPath}
        />
      )}
    </section>
  )
}

export default FeaturedProducts