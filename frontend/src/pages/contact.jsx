import { useEffect, useRef, useState } from 'react';
import './contact.css';

/* ⚠️ Apni real details yahan likhein */
const INFO = {
  phone: '+92 300 0000000',
  whatsapp: '923000000000', // country code ke saath, bina + ke
  email: 'support@mswatches.com',
  address: ['MS Watches, Main Boulevard', 'Gulberg III, Lahore, Pakistan'],
  mapQuery: 'Gulberg III, Lahore, Pakistan', // map ke liye address/shop ka naam
  hours: [
    ['Mon – Sat', '11:00 am – 9:00 pm'],
    ['Sunday', '2:00 pm – 8:00 pm'],
  ],
}

const TOPICS = ['General enquiry', 'Order & delivery', 'Warranty & repair', 'Wholesale', 'Other']

const FAQ = [
  ['How long does delivery take?', 'Orders usually arrive in 2 to 4 working days across Pakistan. We share a tracking number once your parcel ships.'],
  ['Do the watches come with a warranty?', 'Yes. Every watch includes a warranty card. Message us with your order number for any claim.'],
  ['Can I return or exchange a watch?', 'Unused watches in original packaging can be exchanged within 7 days of delivery.'],
]

const EMPTY = { name: '', email: '', phone: '', topic: TOPICS[0], message: '' }

const validate = (v) => {
  const e = {}
  if (!v.name.trim()) e.name = 'Please enter your name.'
  if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Enter a valid email address.'
  if (v.phone && !/^[+\d\s()-]{7,}$/.test(v.phone)) e.phone = 'Enter a valid phone number.'
  if (v.message.trim().length < 10) e.message = 'Tell us a little more (at least 10 characters).'
  return e
}

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

/*
  Props (optional):
  - onSubmit: async (values) => void   // API call yahan jodein; error throw karein to error dikhega
*/
const ContactPage = ({ onSubmit }) => {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) return setIsVisible(true)
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) {
        setIsVisible(true)
        io.disconnect()
      }
    }, { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const spot = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const er = validate(values)
    setErrors(er)
    if (Object.keys(er).length) {
      ref.current?.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    setStatus('sending')
    try {
      if (onSubmit) await onSubmit(values)
      else await new Promise((r) => setTimeout(r, 900)) // demo
      setStatus('sent')
      setValues(EMPTY)
    } catch {
      setStatus('error')
    }
  }

  const field = (k, label, props = {}) => (
    <div className={`ms-c-field ${errors[k] ? 'has-error' : ''}`}>
      <input
        id={`c-${k}`}
        placeholder=" "
        value={values[k]}
        onChange={set(k)}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `c-${k}-err` : undefined}
        {...props}
      />
      <label htmlFor={`c-${k}`}>{label}</label>
      {errors[k] && <small id={`c-${k}-err`}>{errors[k]}</small>}
    </div>
  )

  return (
    <main className={`ms-contact ${isVisible ? 'is-visible' : ''}`} ref={ref}>
      <header className="ms-c-hero">
        <nav className="ms-c-crumbs" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Contact</span>
        </nav>
        <h1>
          Let’s <em>talk.</em>
        </h1>
        <p>Questions about a watch, an order or a repair? Write to us and we reply within one working day.</p>
      </header>

      <div className="ms-c-inner">
        <div className="ms-c-layout">
          {/* Form */}
          <section className="ms-c-formwrap" aria-label="Contact form">
            {status === 'sent' ? (
              <div className="ms-c-done" role="status">
                <span className="ms-c-tick" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
                <h2>Message sent</h2>
                <p>Thank you. We will reply to your email within one working day.</p>
                <button type="button" className="ms-c-link" onClick={() => setStatus('idle')}>
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <h2 className="ms-c-title">Send a message</h2>

                <div className="ms-c-row">
                  {field('name', 'Full name', { type: 'text', autoComplete: 'name' })}
                  {field('email', 'Email address', { type: 'email', autoComplete: 'email' })}
                </div>

                {field('phone', 'Phone (optional)', { type: 'tel', autoComplete: 'tel' })}

                <fieldset className="ms-c-topics">
                  <legend>What is this about?</legend>
                  <div>
                    {TOPICS.map((t) => (
                      <label key={t} className={values.topic === t ? 'is-on' : ''}>
                        <input
                          type="radio"
                          name="topic"
                          value={t}
                          checked={values.topic === t}
                          onChange={set('topic')}
                        />
                        {t}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className={`ms-c-field ${errors.message ? 'has-error' : ''}`}>
                  <textarea
                    id="c-message"
                    rows="5"
                    maxLength={600}
                    placeholder=" "
                    value={values.message}
                    onChange={set('message')}
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? 'c-message-err' : undefined}
                  />
                  <label htmlFor="c-message">Your message</label>
                  <span className="ms-c-count">{values.message.length} / 600</span>
                  {errors.message && <small id="c-message-err">{errors.message}</small>}
                </div>

                {status === 'error' && (
                  <p className="ms-c-fail" role="alert">
                    Message could not be sent. Please try again or message us on WhatsApp.
                  </p>
                )}

                <button type="submit" className="ms-c-submit" disabled={status === 'sending'}>
                  {status === 'sending' ? 'SENDING…' : 'SEND MESSAGE'}
                </button>
              </form>
            )}
          </section>

          {/* Info */}
          <aside className="ms-c-info" aria-label="Contact details">
            <div className="ms-c-block" onMouseMove={spot}>
              <Icon d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
              <div>
                <h3>Call</h3>
                <a href={`tel:${INFO.phone.replace(/\s/g, '')}`}>{INFO.phone}</a>
              </div>
            </div>
            <div className="ms-c-block" onMouseMove={spot}>
              <Icon d="M3 6h18v12H3zM3 7l9 6 9-6" />
              <div>
                <h3>Email</h3>
                <a href={`mailto:${INFO.email}`}>{INFO.email}</a>
              </div>
            </div>
            <div className="ms-c-block" onMouseMove={spot}>
              <Icon d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
              <div>
                <h3>Visit</h3>
                {INFO.address.map((l) => <p key={l}>{l}</p>)}
              </div>
            </div>
            <div className="ms-c-block" onMouseMove={spot}>
              <Icon d="M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              <div>
                <h3>Hours</h3>
                {INFO.hours.map(([d, t]) => (
                  <p key={d} className="ms-c-hours"><span>{d}</span><span>{t}</span></p>
                ))}
              </div>
            </div>

            <a className="ms-c-wa" href={`https://wa.me/${INFO.whatsapp}`} target="_blank" rel="noopener noreferrer">
              Chat on WhatsApp
            </a>
          </aside>
        </div>

        {/* Map */}
        <section className="ms-c-map" aria-label="Our location">
          <div className="ms-c-map-text">
            <h2>Visit the boutique</h2>
            {INFO.address.map((l) => <p key={l}>{l}</p>)}
            <a
              className="ms-c-wa"
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(INFO.mapQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Get directions
            </a>
          </div>
          <div className="ms-c-map-frame">
            <iframe
              title="MS Watches location"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${encodeURIComponent(INFO.mapQuery)}&output=embed`}
            />
          </div>
        </section>

        {/* FAQ */}
        <section className="ms-c-faq" aria-label="Frequently asked questions">
          <h2>Quick answers</h2>
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </div>
    </main>
  )
}

export default ContactPage