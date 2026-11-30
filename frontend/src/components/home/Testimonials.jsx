import { useCallback, useEffect, useRef, useState } from 'react'
import './Testimonials.css'

/* ------------------------------------------------------------
   IMPORTANT: Yeh sirf PLACEHOLDER entries hain.
   Inhe apne asli customers ke reviews se replace karein
   (naam, city, aur unki ijazat ke saath review text).
   rating: 1 se 5 tak. product: optional.
------------------------------------------------------------ */
const REVIEWS = [
  {
    id: 1,
    name: 'Customer Name',
    city: 'City',
    product: 'Product Name',
    rating: 5,
    text: 'Replace this with a real review from one of your customers.',
  },
  {
    id: 2,
    name: 'Customer Name',
    city: 'City',
    product: 'Product Name',
    rating: 5,
    text: 'Replace this with a real review from one of your customers.',
  },
  {
    id: 3,
    name: 'Customer Name',
    city: 'City',
    product: 'Product Name',
    rating: 5,
    text: 'Replace this with a real review from one of your customers.',
  },
]

const AUTOPLAY_MS = 7000

const Stars = ({ value }) => (
  <span
    className="ms-testi-stars"
    role="img"
    aria-label={`${value} out of 5 stars`}
  >
    {[1, 2, 3, 4, 5].map((n) => (
      <svg
        key={n}
        viewBox="0 0 24 24"
        width="15"
        height="15"
        className={n <= value ? 'is-on' : ''}
        aria-hidden="true"
      >
        <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" />
      </svg>
    ))}
  </span>
)

const Testimonials = ({ reviews = REVIEWS }) => {
  const sectionRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  const total = reviews.length

  const go = useCallback(
    (n) => setActive(((n % total) + total) % total),
    [total]
  )

  /* Reveal on scroll */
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
      { threshold: 0.2, rootMargin: '0px 0px -50px 0px' }
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  /* Autoplay (respects reduced motion + hover/focus pause) */
  useEffect(() => {
    if (!isVisible || paused || total < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = setTimeout(() => go(active + 1), AUTOPLAY_MS)
    return () => clearTimeout(timer)
  }, [active, isVisible, paused, total, go])

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') go(active + 1)
    if (e.key === 'ArrowLeft') go(active - 1)
  }

  if (!total) return null

  return (
    <section
      className={`ms-testi ${isVisible ? 'is-visible' : ''}`}
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Customer reviews"
    >
      <span className="ms-testi-mark" aria-hidden="true">
        &ldquo;
      </span>

      <div className="ms-testi-inner">
        <header className="ms-testi-head">
          <span className="ms-testi-eyebrow">
            <span className="ms-testi-line" />
            CLIENT STORIES
            <span className="ms-testi-line" />
          </span>
          <h2>
            Worn, loved &amp; <em>remembered.</em>
          </h2>
        </header>

        <div
          className="ms-testi-stage"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div className="ms-testi-track" aria-live="polite">
            {reviews.map((r, i) => (
              <figure
                key={r.id}
                className={`ms-testi-slide ${i === active ? 'is-active' : ''}`}
                aria-hidden={i !== active}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${total}`}
              >
                <Stars value={r.rating} />

                <blockquote>{r.text}</blockquote>

                <figcaption>
                  <span className="ms-testi-avatar" aria-hidden="true">
                    {r.name.trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="ms-testi-who">
                    <strong>{r.name}</strong>
                    <small>
                      {[r.city, r.product].filter(Boolean).join(' · ')}
                    </small>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Controls */}
          {total > 1 && (
            <div className="ms-testi-controls">
              <button
                type="button"
                className="ms-testi-arrow"
                onClick={() => go(active - 1)}
                aria-label="Previous review"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                  <path
                    d="M20 12H4M11 5L4 12L11 19"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <div className="ms-testi-progress" role="tablist">
                {reviews.map((r, i) => (
                  <button
                    key={r.id}
                    type="button"
                    role="tab"
                    aria-selected={i === active}
                    aria-label={`Show review ${i + 1}`}
                    className={`ms-testi-dot ${i === active ? 'is-active' : ''}`}
                    onClick={() => go(i)}
                  />
                ))}
              </div>

              <button
                type="button"
                className="ms-testi-arrow"
                onClick={() => go(active + 1)}
                aria-label="Next review"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                  <path
                    d="M4 12H20M13 5L20 12L13 19"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          )}

          <span className="ms-testi-count" aria-hidden="true">
            0{active + 1} <i /> 0{total}
          </span>
        </div>
      </div>
    </section>
  )
}

export default Testimonials