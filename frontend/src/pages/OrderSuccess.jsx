import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { Copy, Check, Package, MessageCircle } from 'lucide-react'

import './OrderSuccess.css'

const CURRENCY = 'Rs.'
const STORAGE_KEY = 'ms-last-order'
const WHATSAPP_NUMBER = '923000000000' // change to your number (country code, no +)

const money = (n) => `${CURRENCY} ${Number(n || 0).toLocaleString('en-PK')}`

const formatDate = (d) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

/* read the order from router state, fall back to sessionStorage on refresh */
function loadOrder(state) {
  if (state?.order) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state.order))
    } catch {
      /* storage unavailable: page still works for this visit */
    }
    return state.order
  }
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

function OrderSuccess() {
  const location = useLocation()
  const order = useMemo(() => loadOrder(location.state), [location.state])
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  if (!order) return <Navigate to="/shop" replace />

  const items = order.items || []
  const subtotal =
    order.subtotal ??
    items.reduce((sum, i) => sum + i.price * (i.qty || i.quantity || 1), 0)
  const shipping = order.shipping ?? 0
  const total = order.total ?? subtotal + shipping

  const orderNumber = order.orderNumber || order.id || 'MS-000000'
  const placed = order.createdAt ? new Date(order.createdAt) : new Date()
  const from = new Date(placed)
  const to = new Date(placed)
  from.setDate(from.getDate() + 3)
  to.setDate(to.getDate() + 5)

  const customer = order.customer || {}
  const address = order.address || {}
  const firstName = (customer.name || '').trim().split(' ')[0]
  const payment =
    order.paymentMethod === 'cod' || !order.paymentMethod
      ? 'Cash on delivery'
      : order.paymentMethod

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(String(orderNumber))
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked: ignore */
    }
  }

  const whatsappText = encodeURIComponent(
    `Hi MS Watches, I have a question about my order ${orderNumber}.`
  )

  return (
    <main className="os-page">
      <div className="os-wrap">

        {/* Confirmation */}
        <section className="os-hero" aria-labelledby="os-title">
          <svg className="os-dial" viewBox="0 0 120 120" aria-hidden="true">
            {Array.from({ length: 12 }).map((_, i) => (
              <line
                key={i}
                x1="60"
                y1="6"
                x2="60"
                y2={i % 3 === 0 ? 14 : 11}
                transform={`rotate(${i * 30} 60 60)`}
                className="os-tick"
                style={{ animationDelay: `${0.5 + i * 0.05}s` }}
              />
            ))}
            <circle cx="60" cy="60" r="38" className="os-ring" />
            <path d="M44 61l11 11 21-23" className="os-check" />
          </svg>

          <h1 id="os-title">
            {firstName ? `Thank you, ${firstName}.` : 'Thank you for your order.'}
          </h1>
          <p className="os-lead">
            Your order is confirmed. We have sent the details
            {customer.email ? ` to ${customer.email}` : ''} and will call you
            before dispatch.
          </p>

          <button type="button" className="os-order-id" onClick={copyNumber}>
            <span>Order number</span>
            <strong>{orderNumber}</strong>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <em role="status">{copied ? 'Copied' : ''}</em>
          </button>
        </section>

        <div className="os-grid">

          {/* Items + totals */}
          <section className="os-card" aria-label="Order summary">
            <h2>Your watches</h2>

            <ul className="os-items">
              {items.map((item, i) => {
                const qty = item.qty || item.quantity || 1
                return (
                  <li key={item.id ?? i}>
                    {item.image && (
                      <img src={item.image} alt="" loading="lazy" />
                    )}
                    <div className="os-item-info">
                      <span className="os-item-name">{item.name}</span>
                      <span className="os-item-meta">
                        {[item.variant || item.color, `Qty ${qty}`]
                          .filter(Boolean)
                          .join(', ')}
                      </span>
                    </div>
                    <span className="os-item-price">{money(item.price * qty)}</span>
                  </li>
                )
              })}
            </ul>

            <dl className="os-totals">
              <div>
                <dt>Subtotal</dt>
                <dd>{money(subtotal)}</dd>
              </div>
              <div>
                <dt>Delivery</dt>
                <dd>{shipping > 0 ? money(shipping) : 'Free'}</dd>
              </div>
              <div className="os-total-row">
                <dt>Total</dt>
                <dd>{money(total)}</dd>
              </div>
            </dl>
          </section>

          {/* Delivery details */}
          <aside className="os-card os-side" aria-label="Delivery details">
            <div className="os-eta">
              <Package size={20} strokeWidth={1.5} />
              <div>
                <span>Estimated delivery</span>
                <strong>
                  {formatDate(from)} to {formatDate(to)}
                </strong>
              </div>
            </div>

            <dl className="os-details">
              <div>
                <dt>Delivering to</dt>
                <dd>
                  {customer.name && <span>{customer.name}</span>}
                  {[address.line1 || address.street, address.city, address.postalCode]
                    .filter(Boolean)
                    .map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                </dd>
              </div>
              {customer.phone && (
                <div>
                  <dt>Phone</dt>
                  <dd>{customer.phone}</dd>
                </div>
              )}
              <div>
                <dt>Payment</dt>
                <dd>{payment}</dd>
              </div>
            </dl>

            <a
              className="os-help"
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={17} strokeWidth={1.5} />
              Questions? Message us on WhatsApp
            </a>
          </aside>
        </div>

        <div className="os-actions">
          <Link to="/shop" className="os-btn os-btn-primary">
            Continue shopping
          </Link>
          <Link to="/" className="os-btn os-btn-ghost">
            Back to home
          </Link>
        </div>

      </div>
    </main>
  )
}

export default OrderSuccess