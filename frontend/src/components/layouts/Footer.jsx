import { useEffect, useRef, useState } from 'react'
import './Footer.css'

/* ------------------------------------------------------------
   Yahan se sab kuch edit karein. Jo cheez nahi chahiye, usay
   hata dein ya khali chhor dein: woh section khud hide ho jaayega.
   Links apne asli routes ke hisaab se badlein.
------------------------------------------------------------ */
const FOOTER = {
  brand: 'MS WATCHES',
  tagline:
    'Timeless design, modern aesthetics and everyday elegance. A statement of style, worn with intention.',

  columns: [
    {
      title: 'Shop',
      links: [
        { label: 'All Watches', href: '/shop' },
        { label: 'New Arrivals', href: '/shop?sort=new' },
        { label: 'Collections', href: '/#collections' },
        { label: 'Accessories', href: '/shop?category=accessories' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'Our Story', href: '/about' },
        { label: 'Contact', href: '/contact' },
        { label: 'FAQs', href: '/faq' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Shipping & Delivery', href: '/shipping' },
        { label: 'Returns & Exchange', href: '/returns' },
        { label: 'Track Order', href: '/track-order' },
      ],
    },
  ],

  /* Placeholder: apni asli details daalein */
  contact: {
    email: 'hello@yourdomain.com',
    phone: '+92 300 0000000',
    address: 'City, Pakistan',
  },

  /* Sirf wohi rakhein jo aap sach mein offer karte hain */
  payments: ['Cash on Delivery', 'Bank Transfer', 'Easypaisa', 'JazzCash'],

  socials: [
    { label: 'Instagram', href: 'https://instagram.com/' },
    { label: 'Facebook', href: 'https://facebook.com/' },
    { label: 'WhatsApp', href: 'https://wa.me/' },
    { label: 'TikTok', href: 'https://tiktok.com/' },
  ],

  legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
  ],
}

const ArrowUp = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
    <path
      d="M12 20V4M5 11L12 4L19 11"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const ArrowOut = () => (
  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">
    <path
      d="M7 17L17 7M9 7h8v8"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const Footer = ({ data = FOOTER }) => {
  const footerRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const el = footerRef.current
    if (!el) return

    if (!('IntersectionObserver' in window)) {
      setIsVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.1 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const scrollTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  const { brand, tagline, columns = [], contact = {}, payments = [], socials = [], legal = [] } = data
  const hasContact = contact.email || contact.phone || contact.address

  return (
    <footer
      className={`ms-footer ${isVisible ? 'is-visible' : ''}`}
      ref={footerRef}
    >
      <span className="ms-footer-watermark" aria-hidden="true">
        MS
      </span>

      <div className="ms-footer-inner">
        {/* Top: brand + columns */}
        <div className="ms-footer-top">
          <div className="ms-footer-brand ms-footer-reveal" style={{ '--i': 0 }}>
            <a href="/" className="ms-footer-logo" aria-label={`${brand} home`}>
              {brand}
            </a>
            <span className="ms-footer-rule" />
            <p>{tagline}</p>

            {socials.length > 0 && (
              <ul className="ms-footer-socials" aria-label="Social media">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.label}
                      <ArrowOut />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav className="ms-footer-nav" aria-label="Footer">
            {columns.map((col, i) => (
              <div
                key={col.title}
                className="ms-footer-col ms-footer-reveal"
                style={{ '--i': i + 1 }}
              >
                <h3>{col.title}</h3>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a href={l.href}>{l.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {hasContact && (
              <div
                className="ms-footer-col ms-footer-reveal"
                style={{ '--i': columns.length + 1 }}
              >
                <h3>Contact</h3>
                <ul className="ms-footer-contact">
                  {contact.email && (
                    <li>
                      <a href={`mailto:${contact.email}`}>{contact.email}</a>
                    </li>
                  )}
                  {contact.phone && (
                    <li>
                      <a href={`tel:${contact.phone.replace(/\s+/g, '')}`}>
                        {contact.phone}
                      </a>
                    </li>
                  )}
                  {contact.address && <li>{contact.address}</li>}
                </ul>
              </div>
            )}
          </nav>
        </div>

        {/* Payments */}
        {payments.length > 0 && (
          <div
            className="ms-footer-payments ms-footer-reveal"
            style={{ '--i': 5 }}
          >
            <span className="ms-footer-payments-label">WE ACCEPT</span>
            <ul>
              {payments.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Bottom bar */}
        <div className="ms-footer-bottom ms-footer-reveal" style={{ '--i': 6 }}>
          <p className="ms-footer-copy">
            &copy; {new Date().getFullYear()} {brand}. All rights reserved.
          </p>

          {legal.length > 0 && (
            <ul className="ms-footer-legal">
              {legal.map((l) => (
                <li key={l.label}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            className="ms-footer-top-btn"
            onClick={scrollTop}
            aria-label="Back to top"
          >
            <span>BACK TO TOP</span>
            <i>
              <ArrowUp />
            </i>
          </button>
        </div>
      </div>
    </footer>
  )
}

export default Footer