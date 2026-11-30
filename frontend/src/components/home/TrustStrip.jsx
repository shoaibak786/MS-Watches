import { useEffect, useRef, useState } from 'react'
import './TrustStrip.css'

/* Apni policy ke mutabiq text yahan se edit kar lein */
const FEATURES = [
  {
    id: 'shipping',
    title: 'Fast Delivery',
    text: 'Secure, tracked shipping to your doorstep across Pakistan.',
    icon: (
      <path
        d="M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a1.8 1.8 0 100-3.6A1.8 1.8 0 007 19zm10 0a1.8 1.8 0 100-3.6 1.8 1.8 0 000 3.6z"
        strokeLinejoin="round"
      />
    ),
  },
  {
    id: 'cod',
    title: 'Cash on Delivery',
    text: 'Inspect your order first, then pay when it arrives.',
    icon: (
      <>
        <rect x="3" y="6" width="18" height="12" rx="1.5" />
        <circle cx="12" cy="12" r="2.6" />
        <path d="M6.5 9.5v.01M17.5 14.5v.01" strokeLinecap="round" />
      </>
    ),
  },
  {
    id: 'warranty',
    title: 'Quality Assured',
    text: 'Every piece is checked carefully before it leaves us.',
    icon: (
      <>
        <path
          d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"
          strokeLinejoin="round"
        />
        <path
          d="M8.8 12l2.2 2.2 4.2-4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  {
    id: 'support',
    title: 'Dedicated Support',
    text: 'Questions about an order? Our team is a message away.',
    icon: (
      <path
        d="M4 13v-1a8 8 0 0116 0v1M4 13h2.5v4H5a1 1 0 01-1-1zm16 0h-2.5v4H19a1 1 0 001-1zM18 17c0 2-2.5 3-6 3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
]

const TrustStrip = () => {
  const sectionRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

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
      { threshold: 0.2, rootMargin: '0px 0px -40px 0px' }
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      className={`ms-trust ${isVisible ? 'is-visible' : ''}`}
      ref={sectionRef}
      aria-label="Why choose MS Watches"
    >
      <div className="ms-trust-inner">
        <header className="ms-trust-head">
          <span className="ms-trust-eyebrow">
            <span className="ms-trust-line" />
            WHY MS WATCHES
          </span>
          <h2>
            Shopping, <em>made effortless.</em>
          </h2>
        </header>

        <ul className="ms-trust-grid">
          {FEATURES.map((f, i) => (
            <li
              key={f.id}
              className="ms-trust-item"
              style={{ '--i': i }}
            >
              <span className="ms-trust-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width="28"
                  height="28"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                >
                  {f.icon}
                </svg>
              </span>

              <div className="ms-trust-copy">
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>

              <span className="ms-trust-index" aria-hidden="true">
                0{i + 1}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default TrustStrip