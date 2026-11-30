import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PRODUCTS, COLLECTIONS } from '../data/product';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext'; // <-- apne CartContext ka path/naam check karein
import WatchArt from '../components/home/WatchArt'; // <-- path adjust karein
import './shop.css';
// import './shop-premium.css'; // NEW: premium layer, shop.css ke baad

const SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name', label: 'Name: A to Z' },
]

export const formatPrice = (n) => `Rs ${Number(n).toLocaleString('en-PK')}`

export const WatchPlaceholder = () => (
  <svg
    className="ms-shop-ph"
    viewBox="0 0 120 120"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    aria-hidden="true"
  >
    <path d="M44 8h32l4 20H40zM40 92h40l-4 20H44z" />
    <circle cx="60" cy="60" r="30" />
    <circle cx="60" cy="60" r="25" opacity="0.4" />
    <path d="M60 60V42M60 60l13 7" strokeLinecap="round" />
  </svg>
)

// image ho to wo, warna Home wali drawn watch (art), warna placeholder
export const ProductImage = ({ src, alt, art }) => {
  const [failed, setFailed] = useState(false)
  if (!src || failed)
    return art ? <WatchArt art={art} className="ms-shop-art" /> : <WatchPlaceholder />
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}

const Highlight = ({ text, q }) => {
  if (!q) return text
  const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return text.split(new RegExp(`(${safe})`, 'ig')).map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? <mark key={i}>{part}</mark> : part
  )
}

const CloseIcon = ({ size = 12 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true">
    <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

/* collection id -> naam ("men" -> "Men's Watches") */
const nameOf = (id) =>
  id === 'All' ? 'All' : COLLECTIONS.find((c) => c.id === id)?.name ?? id

/*
  Props (sab optional):
  - products:     array (default: ../data/product)
  - onAddToCart:  (product) => void   (na diya to CartContext ka addToCart)
  - productHref:  (product) => string (default: /product/:id)
*/
const ShopPage = ({
  products = PRODUCTS,
  onAddToCart,
  productHref = (p) => `/product/${p.id}`,
}) => {
  const { addItem } = useCart()
  const [params] = useSearchParams()

  const bounds = useMemo(() => {
    const prices = products.map((p) => p.price)
    return {
      min: prices.length ? Math.min(...prices) : 0,
      max: prices.length ? Math.max(...prices) : 0,
    }
  }, [products])

  // sirf wohi collections jin mein products hain
  const categories = useMemo(
    () =>
      COLLECTIONS.filter((c) => products.some((p) => p.collection === c.id)).map(
        (c) => c.id
      ),
    [products]
  )

  // Home ke links: /shop?collection=men aur /shop?search=Noir%20Rouge
  const [query, setQuery] = useState(params.get('search') || '')
  const [category, setCategory] = useState(params.get('collection') || 'All')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sort, setSort] = useState('featured')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [justAdded, setJustAdded] = useState(null)
  const { has, toggle } = useWishlist()

  const [isVisible, setIsVisible] = useState(false)
  const pageRef = useRef(null)
  const searchRef = useRef(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)
  const addTimer = useRef(null)

  // Shop pe rehte hue URL badle (Home se dobara link click), to filters sync karein
  useEffect(() => {
    setQuery(params.get('search') || '')
    setCategory(params.get('collection') || 'All')
  }, [params])

  useEffect(() => {
    const el = pageRef.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      setIsVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.05 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!drawerOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && setDrawerOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [drawerOpen])

  useEffect(() => () => clearTimeout(addTimer.current), [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const min = minPrice === '' ? -Infinity : Number(minPrice)
    const max = maxPrice === '' ? Infinity : Number(maxPrice)

    const list = products.filter((p) => {
      if (category !== 'All' && p.collection !== category) return false
      if (inStockOnly && !p.inStock) return false
      if (p.price < min || p.price > max) return false
      if (q && !`${p.name} ${p.category || ''}`.toLowerCase().includes(q)) return false
      return true
    })

    const sorted = [...list]
    switch (sort) {
      case 'newest':
        sorted.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
        break
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price)
        break
      case 'name':
        sorted.sort((a, b) => a.name.localeCompare(b.name))
        break
      default:
        break
    }
    return sorted
  }, [products, query, category, minPrice, maxPrice, inStockOnly, sort])

  /* active filters ko removable chips ke taur par dikhana */
  const chips = useMemo(() => {
    const list = []
    if (category !== 'All')
      list.push({ key: 'cat', label: nameOf(category), clear: () => setCategory('All') })
    if (minPrice !== '' || maxPrice !== '') {
      const label =
        minPrice !== '' && maxPrice !== ''
          ? `${formatPrice(minPrice)} – ${formatPrice(maxPrice)}`
          : minPrice !== ''
          ? `From ${formatPrice(minPrice)}`
          : `Up to ${formatPrice(maxPrice)}`
      list.push({
        key: 'price',
        label,
        clear: () => {
          setMinPrice('')
          setMaxPrice('')
        },
      })
    }
    if (inStockOnly)
      list.push({ key: 'stock', label: 'In stock', clear: () => setInStockOnly(false) })
    if (query.trim())
      list.push({ key: 'q', label: `“${query.trim()}”`, clear: () => setQuery('') })
    return list
  }, [category, minPrice, maxPrice, inStockOnly, query])

  const activeCount = chips.length

  /* Live suggestions: name pehle, phir category match */
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return products
      .map((p) => {
        const n = p.name.toLowerCase()
        const score = n.startsWith(q) ? 3 : n.includes(q) ? 2 : (p.category || '').toLowerCase().includes(q) ? 1 : 0
        return { p, score }
      })
      .filter((x) => x.score)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((x) => x.p)
  }, [products, query])

  /* "/" dabane se search focus ho jata hai */
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const onSearchKey = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSearchOpen(true)
      setActiveIdx((i) => (i + 1) % Math.max(suggestions.length, 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx((i) => (i <= 0 ? suggestions.length - 1 : i - 1))
    } else if (e.key === 'Enter') {
      if (activeIdx >= 0 && suggestions[activeIdx]) {
        window.location.href = productHref(suggestions[activeIdx])
      } else {
        setSearchOpen(false)
        searchRef.current?.blur()
      }
    } else if (e.key === 'Escape') {
      if (searchOpen && query) setSearchOpen(false)
      else setQuery('')
    }
  }

  const spot = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  const clearAll = () => {
    setQuery('')
    setCategory('All')
    setMinPrice('')
    setMaxPrice('')
    setInStockOnly(false)
  }

  const handleAdd = (p) => {
    ;(onAddToCart ?? addItem)(p)
    setJustAdded(p.id)
    clearTimeout(addTimer.current)
    addTimer.current = setTimeout(() => setJustAdded(null), 1600)
  }

  const countFor = (cat) =>
    cat === 'All'
      ? products.length
      : products.filter((p) => p.collection === cat).length

  const filters = (
    <>
      <div className="ms-shop-group">
        <h3>Collection</h3>
        <ul className="ms-shop-cats">
          {['All', ...categories].map((c) => (
            <li key={c}>
              <button
                type="button"
                className={category === c ? 'is-active' : ''}
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
              >
                <span>{nameOf(c)}</span>
                <em>{countFor(c)}</em>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="ms-shop-group">
        <h3>Price (PKR)</h3>
        <div className="ms-shop-price">
          <label>
            <span className="ms-sr">Minimum price</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              placeholder={`Min ${bounds.min}`}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </label>
          <i aria-hidden="true" />
          <label>
            <span className="ms-sr">Maximum price</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              placeholder={`Max ${bounds.max}`}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="ms-shop-group">
        <h3>Availability</h3>
        <label className="ms-shop-check">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
          />
          <span className="ms-shop-box" aria-hidden="true" />
          In stock only
        </label>
      </div>

      {activeCount > 0 && (
        <button type="button" className="ms-shop-clear" onClick={clearAll}>
          CLEAR ALL FILTERS
        </button>
      )}
    </>
  )

  return (
    <main className={`ms-shop ${isVisible ? 'is-visible' : ''}`} ref={pageRef}>
      <header className="ms-shop-hero">
        <nav className="ms-shop-crumbs" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Shop</span>
        </nav>
        <h1>
          The <em>Collection.</em>
        </h1>
        <p>Carefully selected watches and accessories for every style.</p>
      </header>

      <div className="ms-shop-inner">
        <div className="ms-shop-toolbar">
          <div
            className={`ms-shop-search ${searchOpen ? 'is-open' : ''}`}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setSearchOpen(false)
            }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.4" />
              <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <input
              ref={searchRef}
              type="text"
              role="combobox"
              aria-label="Search products"
              aria-expanded={searchOpen && suggestions.length > 0}
              aria-controls="ms-suggest"
              aria-activedescendant={activeIdx >= 0 ? `ms-sg-${activeIdx}` : undefined}
              autoComplete="off"
              placeholder="Search watches, brands, categories…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActiveIdx(-1)
                setSearchOpen(true)
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={onSearchKey}
            />
            {query ? (
              <button
                type="button"
                className="ms-shop-search-x"
                aria-label="Clear search"
                onClick={() => {
                  setQuery('')
                  searchRef.current?.focus()
                }}
              >
                <CloseIcon size={14} />
              </button>
            ) : (
              <kbd className="ms-shop-kbd" aria-hidden="true">/</kbd>
            )}

            {searchOpen && query.trim() && (
              <div className="ms-shop-suggest" id="ms-suggest" role="listbox">
                {suggestions.length === 0 ? (
                  <p className="ms-shop-suggest-none">
                    No match for “{query.trim()}”. Try a different word.
                  </p>
                ) : (
                  <>
                    {suggestions.map((p, i) => (
                      <a
                        key={p.id}
                        id={`ms-sg-${i}`}
                        role="option"
                        aria-selected={i === activeIdx}
                        href={productHref(p)}
                        className={`ms-shop-sg ${i === activeIdx ? 'is-active' : ''}`}
                        style={{ '--d': `${i * 45}ms` }}
                        onMouseEnter={() => setActiveIdx(i)}
                      >
                        <span className="ms-shop-sg-img">
                          <ProductImage src={p.image} alt="" art={p.art} />
                        </span>
                        <span className="ms-shop-sg-txt">
                          <b><Highlight text={p.name} q={query.trim()} /></b>
                          <small>{p.category}</small>
                        </span>
                        <span className="ms-shop-sg-price">{formatPrice(p.price)}</span>
                      </a>
                    ))}
                    <div className="ms-shop-suggest-foot">
                      <span>{filtered.length} results below</span>
                      <span>↑ ↓ to navigate · Enter to open</span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="ms-shop-filter-btn"
            onClick={() => setDrawerOpen(true)}
            aria-haspopup="dialog"
          >
            FILTERS{activeCount > 0 && <b>{activeCount}</b>}
          </button>

          <label className="ms-shop-sort">
            <span>SORT</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="ms-shop-layout">
          <aside className="ms-shop-sidebar" aria-label="Filters">
            {filters}
          </aside>

          <section aria-label="Products">
            <p className="ms-shop-count" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}
            </p>

            {chips.length > 0 && (
              <div className="ms-shop-chips">
                {chips.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    className="ms-shop-chip"
                    onClick={c.clear}
                    aria-label={`Remove filter ${c.label}`}
                  >
                    {c.label}
                    <CloseIcon />
                  </button>
                ))}
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="ms-shop-empty">
                <WatchPlaceholder />
                <h2>No pieces found</h2>
                <p>Try changing or clearing your filters.</p>
                <button type="button" className="ms-shop-clear" onClick={clearAll}>
                  CLEAR ALL FILTERS
                </button>
              </div>
            ) : (
              <ul className="ms-shop-grid">
                {filtered.map((p, i) => {
                  const onSale = p.oldPrice && p.oldPrice > p.price
                  const off = onSale
                    ? Math.round((1 - p.price / p.oldPrice) * 100)
                    : 0
                  return (
                    <li
                      key={p.id}
                      className={`ms-shop-card ${!p.inStock ? 'is-out' : ''}`}
                      style={{ '--i': i % 9 }}
                    >
                      <a
                        href={productHref(p)}
                        className="ms-shop-media"
                        onMouseMove={spot}
                        aria-label={`View ${p.name}`}
                      >
                        <ProductImage src={p.image} alt={p.name} art={p.art} />

                        <span className="ms-shop-badges">
                          {!p.inStock && <b className="is-out">SOLD OUT</b>}
                          {p.inStock && p.isNew && <b className="is-new">NEW</b>}
                          {p.inStock && onSale && <b className="is-sale">SALE</b>}
                        </span>
                      </a>

                      <button
                        type="button"
                        className={`ms-shop-heart ${has(p.id) ? 'is-on' : ''}`}
                        onClick={() => toggle(p.id)}
                        aria-pressed={has(p.id)}
                        aria-label={has(p.id) ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`}
                      >
                        <svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 20.5s-7.5-4.6-7.5-10.3A4.2 4.2 0 0112 7.6a4.2 4.2 0 017.5 2.6c0 5.7-7.5 10.3-7.5 10.3z" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        className={`ms-shop-add ${justAdded === p.id ? 'is-added' : ''}`}
                        disabled={!p.inStock}
                        onClick={() => handleAdd(p)}
                      >
                        {!p.inStock
                          ? 'SOLD OUT'
                          : justAdded === p.id
                          ? 'ADDED ✓'
                          : 'ADD TO CART'}
                      </button>

                      <div className="ms-shop-info">
                        <span className="ms-shop-cat">{p.category}</span>
                        <h2>
                          <a href={productHref(p)}>{p.name}</a>
                        </h2>
                        <p className="ms-shop-priceline">
                          <strong>{formatPrice(p.price)}</strong>
                          {onSale && <s>{formatPrice(p.oldPrice)}</s>}
                          {onSale && off > 0 && <em>-{off}%</em>}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </div>

      <div
        className={`ms-shop-drawer ${drawerOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Filters"
        aria-hidden={!drawerOpen}
        inert={!drawerOpen ? '' : undefined}
      >
        <div className="ms-shop-backdrop" onClick={() => setDrawerOpen(false)} />
        <div className="ms-shop-sheet">
          <div className="ms-shop-sheet-head">
            <h2>Filters</h2>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close filters"
            >
              <CloseIcon size={20} />
            </button>
          </div>
          <div className="ms-shop-sheet-body">{filters}</div>
          <div className="ms-shop-sheet-foot">
            <button type="button" onClick={() => setDrawerOpen(false)}>
              SHOW {filtered.length} {filtered.length === 1 ? 'PIECE' : 'PIECES'}
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

export default ShopPage