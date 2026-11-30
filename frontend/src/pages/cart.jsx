import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PRODUCTS } from '../data/product'
import { useCart, MAX_QTY } from '../context/CartContext'
import { ProductImage, formatPrice } from './shop'
import './shop.css' // hero ke styles yahin se aate hain
import './wishlist.css' // empty state aur button styles
import './cart.css'

/*
  Props (sab optional):
  - products:      array (default: ../data/product)
  - productHref:   (product) => string
  - checkoutPath:  default '/checkout'
  - onCheckout:    (lines, totals) => void   // dene par navigate ki jagah yeh chalega
*/
const CartPage = ({
  products = PRODUCTS,
  productHref = (p) => `/product/${p.id}`,
  checkoutPath = '/checkout',
  onCheckout,
}) => {
  const { items, setQty, remove, clear } = useCart()
  const navigate = useNavigate()
  const [isVisible, setIsVisible] = useState(false)
  const [removing, setRemoving] = useState(null)
  const timer = useRef(null)

  useEffect(() => {
    const t = setTimeout(() => setIsVisible(true), 30)
    return () => {
      clearTimeout(t)
      clearTimeout(timer.current)
    }
  }, [])

  const lines = useMemo(
    () =>
      items
        .map((i) => {
          const product = products.find((p) => p.id === i.id)
          return product ? { product, qty: i.qty } : null
        })
        .filter(Boolean),
    [items, products]
  )

  const totals = useMemo(() => {
    const buy = lines.filter((l) => l.product.inStock)
    const subtotal = buy.reduce((n, l) => n + l.product.price * l.qty, 0)
    const saving = buy.reduce(
      (n, l) => (l.product.oldPrice > l.product.price ? n + (l.product.oldPrice - l.product.price) * l.qty : n),
      0
    )
    const pieces = buy.reduce((n, l) => n + l.qty, 0)
    return { subtotal, saving, pieces, blocked: lines.length - buy.length }
  }, [lines])

  const handleRemove = (id) => {
    setRemoving(id)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      remove(id)
      setRemoving(null)
    }, 340)
  }

  const checkout = () => {
    if (onCheckout) onCheckout(lines, totals)
    else navigate(checkoutPath)
  }

  return (
    <main className={`ms-shop ms-cart ${isVisible ? 'is-visible' : ''}`}>
      <header className="ms-shop-hero">
        <nav className="ms-shop-crumbs" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Cart</span>
        </nav>
        <h1>
          Your <em>Cart.</em>
        </h1>
        <p>Review your pieces before checkout. Delivery is free on every order.</p>
      </header>

      <div className="ms-shop-inner">
        {lines.length === 0 ? (
          <div className="ms-wl-empty">
            <span className="ms-wl-heart" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">
                <path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2" />
              </svg>
            </span>
            <h2>Your cart is empty</h2>
            <p>Find a watch you love and it will wait for you here.</p>
            <a href="/shop" className="ms-wl-cta">Browse the collection</a>
          </div>
        ) : (
          <div className="ms-cart-layout">
            {/* Items */}
            <section aria-label="Cart items">
              <div className="ms-cart-head">
                <p className="ms-shop-count" aria-live="polite">
                  {lines.length} {lines.length === 1 ? 'item' : 'items'}
                </p>
                <button type="button" className="ms-shop-clear" onClick={clear}>
                  CLEAR CART
                </button>
              </div>

              <ul className="ms-cart-list">
                {lines.map(({ product: p, qty }) => {
                  const onSale = p.oldPrice && p.oldPrice > p.price
                  return (
                    <li
                      key={p.id}
                      className={`ms-cart-item ${!p.inStock ? 'is-out' : ''} ${removing === p.id ? 'is-removing' : ''}`}
                    >
                      <a href={productHref(p)} className="ms-cart-img" aria-label={`View ${p.name}`}>
                        <ProductImage src={p.image} alt={p.name} />
                      </a>

                      <div className="ms-cart-main">
                        <span className="ms-shop-cat">{p.category}</span>
                        <h2>
                          <a href={productHref(p)}>{p.name}</a>
                        </h2>
                        <p className="ms-cart-unit">
                          {formatPrice(p.price)}
                          {onSale && <s>{formatPrice(p.oldPrice)}</s>}
                        </p>
                        {!p.inStock && (
                          <p className="ms-cart-warn">Sold out. Remove it to continue.</p>
                        )}

                        <div className="ms-cart-row">
                          <div className="ms-qty" role="group" aria-label={`Quantity for ${p.name}`}>
                            <button
                              type="button"
                              onClick={() => setQty(p.id, qty - 1)}
                              disabled={qty <= 1}
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <output aria-live="polite">{qty}</output>
                            <button
                              type="button"
                              onClick={() => setQty(p.id, qty + 1)}
                              disabled={qty >= MAX_QTY}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          <button type="button" className="ms-cart-remove" onClick={() => handleRemove(p.id)}>
                            Remove
                          </button>
                        </div>
                      </div>

                      <strong className="ms-cart-total">{formatPrice(p.price * qty)}</strong>
                    </li>
                  )
                })}
              </ul>

              <a href="/shop" className="ms-cart-continue">← Continue shopping</a>
            </section>

            {/* Summary */}
            <aside className="ms-cart-summary" aria-label="Order summary">
              <h2>Order summary</h2>

              <dl>
                <div>
                  <dt>Subtotal ({totals.pieces} {totals.pieces === 1 ? 'piece' : 'pieces'})</dt>
                  <dd>{formatPrice(totals.subtotal)}</dd>
                </div>
                {totals.saving > 0 && (
                  <div className="is-save">
                    <dt>You save</dt>
                    <dd>− {formatPrice(totals.saving)}</dd>
                  </div>
                )}
                <div>
                  <dt>Delivery</dt>
                  <dd className="is-free">Free</dd>
                </div>
              </dl>

              <div className="ms-cart-grand">
                <span>Total</span>
                <strong>{formatPrice(totals.subtotal)}</strong>
              </div>

              <button
                type="button"
                className="ms-wl-buy ms-cart-checkout"
                onClick={checkout}
                disabled={totals.pieces === 0 || totals.blocked > 0}
              >
                PROCEED TO CHECKOUT
              </button>
              {totals.blocked > 0 && (
                <p className="ms-cart-warn">Remove sold out items to continue.</p>
              )}

              <ul className="ms-cart-perks">
                <li>2 year warranty on all watches</li>
                <li>100% original. Easy returns</li>
                <li>Free delivery across Pakistan</li>
              </ul>
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}

export default CartPage