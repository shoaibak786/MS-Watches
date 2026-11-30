import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PRODUCTS } from '../data/product'
import { useWishlist } from '../context/WishlistContext'
import { ProductImage, WatchPlaceholder, formatPrice } from './shop'
import './shop.css' // cards, hero aur grid ke styles yahin se aate hain
import './wishlist.css'

/*
  Props (sab optional):
  - products:     array (default: ../data/product)
  - onAddToCart:  (product) => void
  - productHref:  (product) => string (default: /product/:id)
*/
const WishlistPage = ({
  products = PRODUCTS,
  onAddToCart,
  onBuyNow,
  checkoutPath = '/cart',
  productHref = (p) => `/product/${p.id}`,
}) => {
  const { ids, remove, clear } = useWishlist()
  const [isVisible, setIsVisible] = useState(false)
  const [removing, setRemoving] = useState(null)
  const navigate = useNavigate()
  const timer = useRef(null)

  useEffect(() => {
    const t = setTimeout(() => setIsVisible(true), 30)
    return () => {
      clearTimeout(t)
      clearTimeout(timer.current)
    }
  }, [])

  // Sabse naya add kiya hua pehle
  const items = useMemo(
    () =>
      [...ids]
        .reverse()
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean),
    [ids, products]
  )

  /* Buy now: product cart mein daal kar seedha checkout/cart page par */
  const handleBuy = (p) => {
    if (onBuyNow) onBuyNow(p)
    else {
      if (onAddToCart) onAddToCart(p)
      navigate(checkoutPath)
    }
  }

  /* Remove: pehle card fade hota hai, phir hatta hai */
  const handleRemove = (id) => {
    setRemoving(id)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      remove(id)
      setRemoving(null)
    }, 380)
  }

  const stats = useMemo(() => {
    const total = items.reduce((n, p) => n + p.price, 0)
    const saving = items.reduce((n, p) => (p.oldPrice > p.price ? n + (p.oldPrice - p.price) : n), 0)
    const available = items.filter((p) => p.inStock).length
    return { total, saving, available }
  }, [items])

  return (
    <main className={`ms-shop ms-wl ${isVisible ? 'is-visible' : ''}`}>
      <header className="ms-shop-hero">
        <nav className="ms-shop-crumbs" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Wishlist</span>
        </nav>
        <h1>
          Your <em>Wishlist.</em>
        </h1>
        <p>Pieces you love, saved in one place. Come back to them whenever you are ready.</p>
      </header>

      <div className="ms-shop-inner">
        {items.length === 0 ? (
          <div className="ms-wl-empty">
            <span className="ms-wl-heart" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
                <path d="M12 20.5s-7.5-4.6-7.5-10.3A4.2 4.2 0 0112 7.6a4.2 4.2 0 017.5 2.6c0 5.7-7.5 10.3-7.5 10.3z" />
              </svg>
            </span>
            <h2>Your wishlist is empty</h2>
            <p>Tap the heart on any watch to save it here.</p>
            <a href="/shop" className="ms-wl-cta">Browse the collection</a>
          </div>
        ) : (
          <>
            <div className="ms-wl-stats" aria-live="polite">
              <div>
                <b>{items.length}</b>
                <span>Saved {items.length === 1 ? 'piece' : 'pieces'}</span>
              </div>
              <div>
                <b>{formatPrice(stats.total)}</b>
                <span>Total value</span>
              </div>
              <div>
                <b>{stats.available}</b>
                <span>Ready to ship</span>
              </div>
              {stats.saving > 0 && (
                <div className="is-save">
                  <b>{formatPrice(stats.saving)}</b>
                  <span>You save on sale</span>
                </div>
              )}
              <button type="button" className="ms-shop-clear" onClick={clear}>
                CLEAR WISHLIST
              </button>
            </div>

            <ul className="ms-shop-grid ms-wl-grid">
              {items.map((p, i) => {
                const onSale = p.oldPrice && p.oldPrice > p.price
                const off = onSale ? Math.round((1 - p.price / p.oldPrice) * 100) : 0
                return (
                  <li
                    key={p.id}
                    className={`ms-shop-card ${!p.inStock ? 'is-out' : ''} ${removing === p.id ? 'is-removing' : ''}`}
                    style={{ '--i': i % 9 }}
                  >
                    <a href={productHref(p)} className="ms-shop-media" aria-label={`View ${p.name}`}>
                      <ProductImage src={p.image} alt={p.name} />
                      <span className="ms-shop-badges">
                        {!p.inStock && <b className="is-out">SOLD OUT</b>}
                        {p.inStock && onSale && <b className="is-sale">SALE</b>}
                      </span>
                    </a>

                    <button
                      type="button"
                      className="ms-shop-heart is-on"
                      onClick={() => handleRemove(p.id)}
                      aria-label={`Remove ${p.name} from wishlist`}
                    >
                      <svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 20.5s-7.5-4.6-7.5-10.3A4.2 4.2 0 0112 7.6a4.2 4.2 0 017.5 2.6c0 5.7-7.5 10.3-7.5 10.3z" />
                      </svg>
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

                    <div className="ms-wl-actions">
                      <button
                        type="button"
                        className="ms-wl-buy"
                        disabled={!p.inStock}
                        onClick={() => handleBuy(p)}
                      >
                        {p.inStock ? 'BUY NOW' : 'SOLD OUT'}
                      </button>
                      <a href={productHref(p)} className="ms-wl-view" aria-label={`View ${p.name}`}>
                        View
                      </a>
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
    </main>
  )
}

export default WishlistPage