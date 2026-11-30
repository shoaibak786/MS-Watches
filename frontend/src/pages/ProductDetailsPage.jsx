import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { COLLECTIONS, PRODUCTS, formatPrice } from '../data/product'
import { useCart, MAX_QTY } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import WatchArt from '../components/home/WatchArt' // adjust path if needed
import './product-details.css'

const REDUCE =
  typeof window !== 'undefined' &&
  !!window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// moves the soft light inside a panel / button with the cursor (no re-render)
const spot = (e) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

// spotlight + gentle 3D tilt for the main image panel (mouse only)
const tilt = (e) => {
  spot(e)
  if (REDUCE || e.pointerType !== 'mouse') return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const px = (e.clientX - r.left) / r.width - 0.5
  const py = (e.clientY - r.top) / r.height - 0.5
  el.style.setProperty('--rx', `${(-py * 7).toFixed(2)}deg`)
  el.style.setProperty('--ry', `${(px * 9).toFixed(2)}deg`)
}

const untilt = (e) => {
  e.currentTarget.style.setProperty('--rx', '0deg')
  e.currentTarget.style.setProperty('--ry', '0deg')
}

const HeartIcon = ({ filled }) => (
  <svg
    viewBox="0 0 24 24"
    width="19"
    height="19"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinejoin="round"
    fill={filled ? 'currentColor' : 'none'}
    aria-hidden="true"
  >
    <path d="M12 20.5s-7.5-4.6-7.5-10.3A4.2 4.2 0 0112 7.6a4.2 4.2 0 017.5 2.6c0 5.7-7.5 10.3-7.5 10.3z" />
  </svg>
)

const PERKS = [
  {
    label: 'Free delivery',
    d: 'M3 7h11v9H3z M14 10h4l3 3v3h-7 M7 19a1.7 1.7 0 100-3.4 1.7 1.7 0 000 3.4z M17 19a1.7 1.7 0 100-3.4 1.7 1.7 0 000 3.4z',
  },
  {
    label: '2 year warranty',
    d: 'M12 3l8 3v5.5c0 4.6-3.2 8.2-8 9.5-4.8-1.3-8-4.9-8-9.5V6z M8.8 12l2.3 2.3 4.2-4.6',
  },
  {
    label: '100% original',
    d: 'M12 21a9 9 0 100-18 9 9 0 000 18z M8.2 12.2l2.6 2.6 5-5.4',
  },
  {
    label: 'Cash on delivery available',
    d: 'M3 7h18v10H3z M12 14.2a2.2 2.2 0 100-4.4 2.2 2.2 0 000 4.4z M6.5 10v.01 M17.5 14v.01',
  },
]

/*
  Route: <Route path="/product/:id" element={<ProductDetailsPage />} />
  Props (optional):
  - products:      array (default: ../data/product)
  - productHref:   (product) => string
  - checkoutPath, cartPath, shopPath
*/
const ProductDetailsPage = ({
  products = PRODUCTS,
  productHref = (p) => `/product/${p.id}`,
  checkoutPath = '/checkout',
  cartPath = '/cart',
  shopPath = '/shop',
}) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { has, toggle } = useWishlist()

  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [showBar, setShowBar] = useState(false)
  const [relIn, setRelIn] = useState(false)
  const timer = useRef(0)
  const actionsRef = useRef(null)
  const relRef = useRef(null)

  const product = useMemo(() => products.find((p) => String(p.id) === id), [products, id])

  const collection = product && COLLECTIONS.find((c) => c.id === product.collection)

  // more from the same collection first, then fill with anything else
  const related = useMemo(() => {
    if (!product) return []
    const rest = products.filter((p) => p.id !== product.id)
    const same = rest.filter((p) => p.collection === product.collection)
    const other = rest.filter((p) => p.collection !== product.collection)
    return [...same, ...other].slice(0, 4)
  }, [products, product])

  // new product: reset the quantity, go to top, set the tab title
  useEffect(() => {
    setQty(1)
    setAdded(false)
    window.scrollTo({ top: 0 })
    if (product) document.title = `${product.name} | MS Watches`
  }, [id, product])

  useEffect(() => () => clearTimeout(timer.current), [])

  // floating buy bar: shows once the main buttons have scrolled out above the screen
  useEffect(() => {
    const el = actionsRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(
      ([entry]) => setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [product])

  // reveal the related cards one by one when they scroll into view
  useEffect(() => {
    setRelIn(false)
    const el = relRef.current
    if (!el) return undefined
    if (typeof IntersectionObserver === 'undefined') {
      setRelIn(true)
      return undefined
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRelIn(true)
          io.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [product])

  /* ---------- not found ---------- */
  if (!product) {
    return (
      <main className="ms-shop ms-pd is-visible">
        <div className="ms-pd-missing">
          <h1>
            Watch <em>not found.</em>
          </h1>
          <p>This product may have been removed or the link is incorrect.</p>
          <Link to={shopPath} className="ms-pd-btn">
            Back to the shop
          </Link>
        </div>
      </main>
    )
  }

  const onSale = product.oldPrice && product.oldPrice > product.price
  const off = onSale ? Math.round((1 - product.price / product.oldPrice) * 100) : 0
  const wished = has(product.id)

  const add = () => {
    addItem(product, qty)
    setAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 2200)
  }

  const buyNow = () => {
    addItem(product, qty)
    navigate(checkoutPath)
  }

  const barOn = showBar && product.inStock

  return (
    <main className="ms-shop ms-pd is-visible">
      <div className="ms-shop-inner">
        <nav className="ms-shop-crumbs ms-pd-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to={shopPath}>Shop</Link>
          {collection && (
            <>
              <span aria-hidden="true">/</span>
              <Link to={`${shopPath}?collection=${collection.id}`}>{collection.name}</Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>

        {/* key: replays the entrance animation when you open another watch */}
        <div className="ms-pd-layout" key={product.id}>
          {/* ---------- image ---------- */}
          <div className="ms-pd-media" onPointerMove={tilt} onPointerLeave={untilt}>
            <span className="ms-pd-halo" aria-hidden="true" />
            <span className="ms-pd-ring" aria-hidden="true" />
            <span className="ms-pd-ground" aria-hidden="true" />

            <div className="ms-pd-frame">
              <div className="ms-pd-float">
                {product.image ? (
                  <img src={product.image} alt={product.name} />
                ) : (
                  <WatchArt art={product.art} className="ms-pd-art" />
                )}
              </div>
            </div>

            <span className="ms-pd-badges">
              {!product.inStock && <b className="is-out">Sold out</b>}
              {product.inStock && product.tag && (
                <b className={`is-${product.tag.toLowerCase()}`}>{product.tag}</b>
              )}
            </span>

            <svg className="ms-pd-seal" viewBox="0 0 120 120" aria-hidden="true">
              <defs>
                <path
                  id="ms-pd-seal-path"
                  d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0"
                />
              </defs>
              <g className="ms-pd-seal-text">
                <text>
                  <textPath href="#ms-pd-seal-path" textLength="270" lengthAdjust="spacing">
                    100% ORIGINAL · 2 YEAR WARRANTY ·
                  </textPath>
                </text>
              </g>
              <circle cx="60" cy="60" r="27" className="ms-pd-seal-core" />
              <circle cx="60" cy="60" r="13" className="ms-pd-seal-dial" />
              <path d="M60 52.5V60l4.5 3" className="ms-pd-seal-hands" />
            </svg>
          </div>

          {/* ---------- info ---------- */}
          <div className="ms-pd-info">
            {collection && (
              <Link to={`${shopPath}?collection=${collection.id}`} className="ms-pd-eyebrow">
                {collection.name}
              </Link>
            )}

            <h1>{product.name}</h1>
            <p className="ms-pd-sub">{product.category}</p>

            <div className="ms-pd-price">
              <strong>{formatPrice(product.price)}</strong>
              {onSale && <s>{formatPrice(product.oldPrice)}</s>}
              {onSale && off > 0 && <em>Save {off}%</em>}
            </div>

            {product.description && <p className="ms-pd-desc">{product.description}</p>}

            <p className={`ms-pd-stock ${product.inStock ? 'is-in' : 'is-out'}`}>
              <i aria-hidden="true" />
              {product.inStock ? 'In stock · ships free' : 'Currently sold out'}
            </p>

            {/* quantity + wishlist */}
            <div className="ms-pd-buyrow">
              <div className="ms-qty" role="group" aria-label="Quantity">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1 || !product.inStock}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <output key={qty} className="is-bump" aria-live="polite">
                  {qty}
                </output>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
                  disabled={qty >= MAX_QTY || !product.inStock}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className={`ms-pd-wish ${wished ? 'is-on' : ''}`}
                onClick={() => toggle(product.id)}
                aria-pressed={wished}
                aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <HeartIcon filled={wished} />
              </button>
            </div>

            <div className="ms-pd-actions" ref={actionsRef}>
              <button
                type="button"
                className={`ms-pd-btn ms-pd-add ${added ? 'is-added' : ''}`}
                disabled={!product.inStock}
                onClick={add}
                onPointerMove={spot}
              >
                {!product.inStock ? 'Sold out' : added ? 'Added to cart ✓' : 'Add to cart'}
              </button>
              <button
                type="button"
                className="ms-pd-btn ms-pd-ghost"
                disabled={!product.inStock}
                onClick={buyNow}
                onPointerMove={spot}
              >
                Buy it now
              </button>
            </div>

            {added && (
              <Link to={cartPath} className="ms-pd-viewcart">
                View cart →
              </Link>
            )}

            <ul className="ms-pd-perks">
              {PERKS.map((perk) => (
                <li key={perk.label}>
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={perk.d} />
                  </svg>
                  <span>{perk.label}</span>
                </li>
              ))}
            </ul>

            <div className="ms-pd-acc">
              <details open>
                <summary>Details</summary>
                <dl>
                  <div>
                    <dt>Collection</dt>
                    <dd>{collection?.name ?? product.collection}</dd>
                  </div>
                  <div>
                    <dt>Style</dt>
                    <dd>{product.category}</dd>
                  </div>
                  <div>
                    <dt>Availability</dt>
                    <dd>{product.inStock ? 'In stock' : 'Sold out'}</dd>
                  </div>
                </dl>
              </details>
              <details>
                <summary>Delivery</summary>
                <p>
                  Delivery is free. You can pay by cash on delivery or by bank transfer at
                  checkout.
                </p>
              </details>
              <details>
                <summary>Warranty</summary>
                <p>Every watch comes with a 2 year warranty and is 100% original.</p>
              </details>
            </div>
          </div>
        </div>

        {/* ---------- related ---------- */}
        {related.length > 0 && (
          <section
            ref={relRef}
            className={`ms-pd-related ${relIn ? 'is-in' : ''}`}
            aria-labelledby="ms-pd-rel-title"
          >
            <h2 id="ms-pd-rel-title">
              You may also <em>like</em>
            </h2>

            <ul className="ms-pd-rel-grid">
              {related.map((p, i) => (
                <li key={p.id} style={{ '--i': i }}>
                  <Link to={productHref(p)} className="ms-pd-rel-card" onPointerMove={spot}>
                    <span className="ms-pd-rel-img">
                      {p.image ? (
                        <img src={p.image} alt={p.name} loading="lazy" />
                      ) : (
                        <WatchArt art={p.art} className="ms-pd-rel-art" />
                      )}
                    </span>
                    <small>{p.category}</small>
                    <b>{p.name}</b>
                    <span className="ms-pd-rel-price">
                      {formatPrice(p.price)}
                      {p.oldPrice && p.oldPrice > p.price && <s>{formatPrice(p.oldPrice)}</s>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* ---------- floating buy bar ---------- */}
      <div className={`ms-pd-sticky ${barOn ? 'is-on' : ''}`} aria-hidden={!barOn}>
        <div className="ms-pd-sticky-in">
          <div className="ms-pd-sticky-info">
            <b>{product.name}</b>
            <span>{formatPrice(product.price)}</span>
          </div>
          <button
            type="button"
            className={`ms-pd-btn ms-pd-add ${added ? 'is-added' : ''}`}
            onClick={add}
            onPointerMove={spot}
            tabIndex={barOn ? 0 : -1}
          >
            {added ? 'Added ✓' : 'Add to cart'}
          </button>
        </div>
      </div>
    </main>
  )
}

export default ProductDetailsPage