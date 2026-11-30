import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { PRODUCTS, formatPrice } from '../data/product'
import { useCart } from '../context/CartContext'
import WatchArt from '../components/home/WatchArt' // adjust path if needed
import './checkout.css'

const SHIPPING = 0 // delivery is free; set a number here to charge for shipping

// Optional: paste the class of the cart's "Proceed to checkout" button
// (the buy button from wishlist.css) so Place order matches it exactly.
const BUY_CLASS = ''

const CITIES = [
  'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad',
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala',
]

const PAYMENTS = [
  {
    id: 'cod',
    title: 'Cash on Delivery',
    note: 'Pay in cash when your watch arrives.',
  },
  {
    id: 'bank',
    title: 'Bank Transfer',
    note: 'We will send our account details by WhatsApp or email after you order.',
  },
]

const EMPTY = {
  name: '', phone: '', email: '', city: '', postal: '', address: '', notes: '', payment: 'cod',
}

const cleanPhone = (v) => v.replace(/[\s-]/g, '')

const validate = (f) => {
  const e = {}
  if (f.name.trim().length < 3) e.name = 'Please enter your full name.'
  if (!/^(\+92|0092|0)?3\d{9}$/.test(cleanPhone(f.phone)))
    e.phone = 'Enter a valid mobile number, e.g. 0300 1234567.'
  if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim()))
    e.email = 'This email address looks incorrect.'
  if (!f.city.trim()) e.city = 'Please enter your city.'
  if (f.address.trim().length < 10)
    e.address = 'Please enter your full address (house, street, area).'
  return e
}

/*
  Props (optional):
  - onPlaceOrder(order): async function for your backend / API call.
    If it throws, the order is not placed and an error message is shown.
  - cartPath, shopPath
*/
const CheckoutPage = ({ onPlaceOrder, cartPath = '/cart', shopPath = '/shop' }) => {
  const { items, clear } = useCart()

  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [busy, setBusy] = useState(false)
  const [fail, setFail] = useState('')
  const [done, setDone] = useState(null)

  // the cart only stores id + qty; everything else comes from the product list
  const rows = useMemo(
    () =>
      items
        .map((i) => ({ ...i, product: PRODUCTS.find((p) => p.id === i.id) }))
        .filter((r) => r.product),
    [items]
  )

  const subtotal = rows.reduce((n, r) => n + r.product.price * r.qty, 0)
  const total = subtotal + SHIPPING
  const pieces = rows.reduce((n, r) => n + r.qty, 0)

  const set = (key, value) => {
    setForm((f) => {
      const next = { ...f, [key]: value }
      if (touched[key]) setErrors(validate(next))
      return next
    })
  }

  const blur = (key) => {
    setTouched((t) => ({ ...t, [key]: true }))
    setErrors(validate(form))
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (busy || rows.length === 0) return

    const errs = validate(form)
    setErrors(errs)
    setTouched({ name: true, phone: true, email: true, city: true, address: true })
    const firstBad = Object.keys(errs)[0]
    if (firstBad) {
      document.querySelector(`[name="${firstBad}"]`)?.focus()
      return
    }

    const order = {
      id: 'MS-' + Date.now().toString(36).toUpperCase(),
      date: new Date().toISOString(),
      customer: {
        name: form.name.trim(),
        phone: cleanPhone(form.phone),
        email: form.email.trim(),
        city: form.city.trim(),
        postal: form.postal.trim(),
        address: form.address.trim(),
        notes: form.notes.trim(),
      },
      payment: form.payment,
      items: rows.map((r) => ({
        id: r.id,
        name: r.product.name,
        price: r.product.price,
        qty: r.qty,
      })),
      subtotal,
      shipping: SHIPPING,
      total,
    }

    setBusy(true)
    setFail('')
    try {
      if (onPlaceOrder) await onPlaceOrder(order)

      // local backup; remove once your backend stores orders
      try {
        const prev = JSON.parse(localStorage.getItem('ms-orders')) || []
        localStorage.setItem('ms-orders', JSON.stringify([order, ...prev]))
      } catch {
        /* private mode: ignore */
      }

      clear()
      setDone(order)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setFail('We could not place your order. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const field = (key, label, props = {}) => {
    const bad = !!(errors[key] && touched[key])
    return (
      <div className={`ms-co-field ${bad ? 'has-error' : ''}`}>
        <label htmlFor={`co-${key}`}>{label}</label>
        <input
          id={`co-${key}`}
          name={key}
          value={form[key]}
          onChange={(e) => set(key, e.target.value)}
          onBlur={() => blur(key)}
          aria-invalid={bad}
          aria-describedby={bad ? `co-${key}-err` : undefined}
          {...props}
        />
        {bad && (
          <small id={`co-${key}-err`} role="alert">
            {errors[key]}
          </small>
        )}
      </div>
    )
  }

  /* ---------- order placed ---------- */
  if (done) {
    return (
      <main className="ms-shop ms-co is-visible">
        <div className="ms-co-done">
          <span className="ms-co-done-icon">
            <Check size={30} />
          </span>
          <h1>
            Thank you, <em>{done.customer.name.split(' ')[0]}.</em>
          </h1>
          <p>
            Your order has been placed. We will contact you on {done.customer.phone} to
            confirm it shortly.
          </p>

          <dl className="ms-co-done-meta">
            <div>
              <dt>Order number</dt>
              <dd>{done.id}</dd>
            </div>
            <div>
              <dt>Payment</dt>
              <dd>{PAYMENTS.find((p) => p.id === done.payment)?.title}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{formatPrice(done.total)}</dd>
            </div>
          </dl>

          <ul className="ms-co-done-items">
            {done.items.map((i) => (
              <li key={i.id}>
                <span>
                  {i.name} × {i.qty}
                </span>
                <b>{formatPrice(i.price * i.qty)}</b>
              </li>
            ))}
          </ul>

          <Link to={shopPath} className="ms-co-btn">
            Continue shopping
          </Link>
        </div>
      </main>
    )
  }


  

  /* ---------- empty cart ---------- */
  if (rows.length === 0) {
    return (
      <main className="ms-shop ms-co is-visible">
        <div className="ms-co-done">
          <h1>
            Your bag is <em>empty.</em>
          </h1>
          <p>Add a few watches to your bag before checking out.</p>
          <Link to={shopPath} className="ms-co-btn">
            Browse the shop
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="ms-shop ms-co is-visible">
      <header className="ms-shop-hero">
        <nav className="ms-shop-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to={cartPath}>Cart</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Checkout</span>
        </nav>
        <h1>
          Secure <em>Checkout.</em>
        </h1>
        <p>
          Review your details and place your order · {pieces}{' '}
          {pieces === 1 ? 'piece' : 'pieces'}
        </p>
      </header>

      <div className="ms-shop-inner">
      <form className="ms-co-layout" onSubmit={submit} noValidate>
        <div className="ms-co-main">
          <section className="ms-co-card" aria-labelledby="co-h-contact">
            <h2 id="co-h-contact">
              <i>1</i> Delivery details
            </h2>

            <div className="ms-co-grid">
              {field('name', 'Full name', { autoComplete: 'name', placeholder: 'Ali Khan' })}
              {field('phone', 'Mobile number', {
                type: 'tel',
                inputMode: 'tel',
                autoComplete: 'tel',
                placeholder: '0300 1234567',
              })}
            </div>

            {field('email', 'Email (optional)', {
              type: 'email',
              autoComplete: 'email',
              placeholder: 'ali@example.com',
            })}

            <div className="ms-co-grid">
              {field('city', 'City', {
                list: 'co-cities',
                autoComplete: 'address-level2',
                placeholder: 'Lahore',
              })}
              {field('postal', 'Postal code (optional)', {
                inputMode: 'numeric',
                autoComplete: 'postal-code',
                placeholder: '54000',
              })}
              <datalist id="co-cities">
                {CITIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className={`ms-co-field ${errors.address && touched.address ? 'has-error' : ''}`}>
              <label htmlFor="co-address">Full address</label>
              <textarea
                id="co-address"
                name="address"
                rows={3}
                autoComplete="street-address"
                placeholder="House / flat number, street, neighbourhood, area"
                value={form.address}
                onChange={(e) => set('address', e.target.value)}
                onBlur={() => blur('address')}
                aria-invalid={!!(errors.address && touched.address)}
              />
              {errors.address && touched.address && (
                <small role="alert">{errors.address}</small>
              )}
            </div>

            <div className="ms-co-field">
              <label htmlFor="co-notes">Order note (optional)</label>
              <textarea
                id="co-notes"
                name="notes"
                rows={2}
                placeholder="Anything we should know about your delivery?"
                value={form.notes}
                onChange={(e) => set('notes', e.target.value)}
              />
            </div>
          </section>

          <section className="ms-co-card" aria-labelledby="co-h-pay">
            <h2 id="co-h-pay">
              <i>2</i> Payment method
            </h2>

            <div className="ms-co-pay" role="radiogroup" aria-label="Payment method">
              {PAYMENTS.map((p) => (
                <label
                  key={p.id}
                  className={`ms-co-pay-opt ${form.payment === p.id ? 'is-on' : ''}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={p.id}
                    checked={form.payment === p.id}
                    onChange={() => set('payment', p.id)}
                  />
                  <span className="ms-co-radio" aria-hidden="true" />
                  <span>
                    <b>{p.title}</b>
                    <small>{p.note}</small>
                  </span>
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="ms-co-summary" aria-label="Order summary">
          <h2>
            Order summary
            <span>
              {pieces} {pieces === 1 ? 'piece' : 'pieces'}
            </span>
          </h2>

          <ul className="ms-co-lines">
            {rows.map(({ id, qty, product }) => (
              <li key={id}>
                <span className="ms-co-thumb">
                  {product.image ? (
                    <img src={product.image} alt="" />
                  ) : (
                    <WatchArt art={product.art} className="ms-co-art" />
                  )}
                  <em>{qty}</em>
                </span>
                <span className="ms-co-line-txt">
                  <b>{product.name}</b>
                  <small>{product.category}</small>
                  <small className="ms-co-line-unit">
                    {qty} × {formatPrice(product.price)}
                  </small>
                </span>
                <span className="ms-co-line-price">{formatPrice(product.price * qty)}</span>
              </li>
            ))}
          </ul>

          <dl className="ms-co-totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>{SHIPPING === 0 ? 'Free' : formatPrice(SHIPPING)}</dd>
            </div>
            <div className="is-total">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          {fail && (
            <p className="ms-co-fail" role="alert">
              {fail}
            </p>
          )}

          <button
            type="submit"
            className={`ms-co-btn ms-co-submit ${BUY_CLASS}`.trim()}
            disabled={busy}
          >
            {busy ? 'Placing your order…' : `Place order · ${formatPrice(total)}`}
          </button>

          <p className="ms-co-note">
            Your details are used only to deliver and confirm this order.
          </p>

          <Link to={cartPath} className="ms-co-back">
            ← Back to cart
          </Link>

          <ul className="ms-co-perks">
            <li>Free delivery</li>
            <li>2 year warranty</li>
            <li>100% original</li>
          </ul>
        </aside>
      </form>
      </div>
    </main>
  )
}

export default CheckoutPage