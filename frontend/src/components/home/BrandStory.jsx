import { useEffect, useRef, useState } from 'react'
import './BrandStory.css'

const PILLARS = [
  {
    index: '01',
    title: 'Timeless Styles',
    text: 'Clean silhouettes that stay relevant season after season.',
  },
  {
    index: '02',
    title: 'Curated Selection',
    text: 'Every piece is chosen for character, quality and finish.',
  },
  {
    index: '03',
    title: 'Refined Details',
    text: 'Because personal style lives in the smallest elements.',
  },
]

const BrandStory = () => {
  const sectionRef = useRef(null)
  const visualRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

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
      { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  /* Subtle image parallax (desktop, motion-safe only) */
  useEffect(() => {
    const visual = visualRef.current
    if (!visual) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (reduce || !fine) return

    let frame = 0

    const onMove = (e) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const rect = visual.getBoundingClientRect()
        const x = (e.clientX - rect.left) / rect.width - 0.5
        const y = (e.clientY - rect.top) / rect.height - 0.5
        visual.style.setProperty('--px', `${(x * 14).toFixed(2)}px`)
        visual.style.setProperty('--py', `${(y * 14).toFixed(2)}px`)
      })
    }

    const onLeave = () => {
      visual.style.setProperty('--px', '0px')
      visual.style.setProperty('--py', '0px')
    }

    visual.addEventListener('mousemove', onMove)
    visual.addEventListener('mouseleave', onLeave)

    return () => {
      cancelAnimationFrame(frame)
      visual.removeEventListener('mousemove', onMove)
      visual.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <section
      className={`ms-brand-story ${isVisible ? 'is-visible' : ''}`}
      id="brand-story"
      ref={sectionRef}
      aria-labelledby="ms-brand-story-title"
    >
      {/* Decorative background */}
      <span className="ms-brand-story-watermark" aria-hidden="true">
        MS
      </span>
      <span className="ms-brand-story-grain" aria-hidden="true" />

      <div className="ms-brand-story-inner">
        {/* ================= VISUAL ================= */}
        <div className="ms-brand-story-visual" ref={visualRef}>
          <div className="ms-brand-story-image">
            <img
              src="https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1400&q=85"
              alt="Luxury wristwatch showcasing timeless design"
              loading="lazy"
              decoding="async"
            />
            <div className="ms-brand-story-image-overlay" />

            {/* Corner brackets */}
            <span className="ms-corner ms-corner--tl" aria-hidden="true" />
            <span className="ms-corner ms-corner--br" aria-hidden="true" />
          </div>

          {/* Glass info card */}
          <div className="ms-brand-story-card">
            <span className="ms-brand-story-card-kicker">MS WATCHES</span>
            <span className="ms-brand-story-card-title">
              Curated for every moment
            </span>
            <span className="ms-brand-story-card-meta">
              <i aria-hidden="true" />
              EST. 2026
            </span>
          </div>

          {/* Rotating seal */}
          <div className="ms-brand-story-seal" aria-hidden="true">
            <svg viewBox="0 0 120 120">
              <defs>
                <path
                  id="ms-seal-path"
                  d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"
                />
              </defs>
              <text>
                <textPath href="#ms-seal-path" startOffset="0">
                  TIMELESS • ELEGANT • REFINED • TIMELESS • ELEGANT • REFINED •
                </textPath>
              </text>
            </svg>
            <span className="ms-brand-story-seal-core">MS</span>
          </div>

          {/* Vertical editorial index */}
          <div className="ms-brand-story-number">
            <span>01</span>
            <span>OUR STORY</span>
          </div>
        </div>

        {/* ================= CONTENT ================= */}
        <div className="ms-brand-story-content">
          <div className="ms-brand-story-eyebrow ms-reveal" style={{ '--i': 0 }}>
            <span className="ms-brand-story-line" />
            <span>THE STORY BEHIND MS</span>
          </div>

          <h2
            id="ms-brand-story-title"
            className="ms-reveal"
            style={{ '--i': 1 }}
          >
            More Than Time.
            <br />
            A Statement of
            <br />
            <em>Style.</em>
          </h2>

          <div className="ms-brand-story-divider ms-reveal" style={{ '--i': 2 }}>
            <span />
          </div>

          <p className="ms-brand-story-intro ms-reveal" style={{ '--i': 3 }}>
            Every moment deserves to be remembered. Every detail deserves to
            make a statement.
          </p>

          <p
            className="ms-brand-story-description ms-reveal"
            style={{ '--i': 4 }}
          >
            MS Watches brings together timeless design, modern aesthetics and
            everyday elegance. From sophisticated watches to carefully selected
            accessories, we believe that personal style lives in the details.
          </p>

          <p
            className="ms-brand-story-description ms-reveal"
            style={{ '--i': 5 }}
          >
            More than what you wear, it is about how you express yourself.
            Discover a collection designed to make every moment feel special.
          </p>

          {/* Pillars */}
          <ul className="ms-brand-story-pillars ms-reveal" style={{ '--i': 6 }}>
            {PILLARS.map((p) => (
              <li key={p.index} className="ms-brand-story-pillar">
                <span className="ms-brand-story-pillar-index">{p.index}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ul>

          {/* Actions */}
          <div className="ms-brand-story-actions ms-reveal" style={{ '--i': 7 }}>
            <a
              href="/about"
              className="ms-brand-story-cta"
              aria-label="Discover the MS Watches story"
            >
              <span className="ms-brand-story-cta-text">DISCOVER OUR STORY</span>
              <span className="ms-brand-story-cta-icon">
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 12H20M13 5L20 12L13 19"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </a>

            <div className="ms-brand-story-signature">
              <span className="ms-brand-story-signature-line" />
              <span>TIMELESS BY DESIGN</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default BrandStory