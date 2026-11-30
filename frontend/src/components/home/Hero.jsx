import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Play,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { WATCHES } from './watches'
import './Hero.css'

// three.js is loaded lazily so it doesn't slow down the rest of the site
const WatchScene = lazy(() => import('./WatchScene'))

const AUTOPLAY_MS = 6000

// Scrolling strip under the hero. Edit freely.
const MARQUEE_ITEMS = [
  'NEW ARRIVALS',
  'BESTSELLERS',
  "MEN'S WATCHES",
  "WOMEN'S WATCHES",
  'GIFT SETS',
  'EASY RETURNS',
]

const INTRO_KEY = 'ms-intro-seen'
const INTRO_MS = 2100

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function Hero() {
  const heroRef = useRef(null)
  const progress = useRef(0)
  const reduceMotion = prefersReducedMotion()

  const [active, setActive] = useState(0)
  const [inView, setInView] = useState(true)

  // brand intro curtain: plays once per browser session
  const [intro, setIntro] = useState(() => {
    if (prefersReducedMotion()) return false
    try {
      return !sessionStorage.getItem(INTRO_KEY)
    } catch {
      return false
    }
  })
  const introDelay = useRef(intro ? '1.5s' : '0s')

  useEffect(() => {
    if (!intro) return
    const id = setTimeout(() => {
      try {
        sessionStorage.setItem(INTRO_KEY, '1')
      } catch {
        /* storage unavailable: intro just replays next time */
      }
      setIntro(false)
    }, INTRO_MS)
    return () => clearTimeout(id)
  }, [intro])

  // the 3D scene reads this value and smoothly animates to the chosen watch
  useEffect(() => {
    progress.current = WATCHES.length > 1 ? active / (WATCHES.length - 1) : 0
  }, [active])

  // autoplay (restarts whenever the watch changes, pauses when off screen)
  useEffect(() => {
    if (!inView || reduceMotion || WATCHES.length < 2) return
    const id = setTimeout(
      () => setActive((i) => (i + 1) % WATCHES.length),
      AUTOPLAY_MS
    )
    return () => clearTimeout(id)
  }, [active, inView, reduceMotion])

  // pause rendering once the hero is out of view
  useEffect(() => {
    const el = heroRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // cursor spotlight: writes CSS variables directly, no re-render
  useEffect(() => {
    const el = heroRef.current
    if (!el || reduceMotion) return
    let frame = 0
    const onMove = (e) => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const r = el.getBoundingClientRect()
        el.style.setProperty('--mx', `${e.clientX - r.left}px`)
        el.style.setProperty('--my', `${e.clientY - r.top}px`)
      })
    }
    el.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      el.removeEventListener('pointermove', onMove)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [reduceMotion])

  const next = useCallback(() => setActive((i) => (i + 1) % WATCHES.length), [])
  const prev = useCallback(
    () => setActive((i) => (i - 1 + WATCHES.length) % WATCHES.length),
    []
  )

  // arrow keys switch watches while the hero is on screen
  useEffect(() => {
    if (!inView) return
    const onKey = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [inView, next, prev])

  const current = WATCHES[active]

  return (
    <>
    <section
      className="ms-hero"
      ref={heroRef}
      aria-roledescription="carousel"
      style={{ '--intro': introDelay.current }}
    >

      {intro && (
        <div className="ms-intro" aria-hidden="true">
          <div className="ms-intro-mark">
            <span>MS</span>
            <small>WATCHES</small>
            <i />
          </div>
        </div>
      )}

      {/* Giant outlined name behind the watch */}
      <div className="ms-hero-ghost" aria-hidden="true">
        <span key={current.id}>{current.ghost}</span>
      </div>

      {/* 3D scene */}
      <div className="ms-hero-canvas" aria-hidden="true">
        <Suspense fallback={null}>
          <WatchScene progress={progress} paused={!inView} />
        </Suspense>
      </div>

      <div className="ms-hero-overlay" />
      <div className="ms-hero-spot" aria-hidden="true" />

      <div className="ms-hero-vertical" aria-hidden="true">
        COLLECTION 2026
      </div>

      <div className="ms-hero-content">

        <div className="ms-hero-eyebrow">
          <span />
          PREMIUM WATCHES
          <span />
        </div>

        <h1>
          <span className="ms-line">
            <span>Defining Moments.</span>
          </span>
          <span className="ms-line">
            <span>
              Creating <em>Timeless</em> Style.
            </span>
          </span>
        </h1>

        <p className="ms-hero-description">
          Discover the world of MS Watches.
          Where elegance meets every moment.
        </p>

        <div className="ms-hero-buttons">

          <Link to="/shop" className="ms-hero-primary">
            SHOP COLLECTION
            <ArrowRight size={17} />
          </Link>

          <Link to="/about" className="ms-hero-secondary">
            <span className="ms-play-icon">
              <Play size={15} fill="currentColor" />
            </span>
            DISCOVER OUR STORY
          </Link>

        </div>

        <div className="ms-hero-bottom">
          <span>
            <Truck size={16} />
            Free delivery
          </span>
          <span>
            <ShieldCheck size={16} />
            2 year warranty
          </span>
          <span>
            <BadgeCheck size={16} />
            100% original
          </span>
        </div>

      </div>

      {/* Product card */}
      <div className="ms-hero-card" key={current.id} aria-live="polite">
        <em>0{active + 1} / 0{WATCHES.length}</em>
        <small>{current.collection}</small>
        <h3>{current.name}</h3>
        <div className="ms-hero-card-row">
          <strong>{current.price}</strong>
          <Link to="/shop">
            VIEW DETAILS <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {/* Slide controls */}
      <div className="ms-hero-controls">
        <button onClick={prev} aria-label="Previous watch">
          <ChevronLeft size={18} />
        </button>

        <div className="ms-hero-dots" role="tablist" aria-label="Watch selector">
          {WATCHES.map((w, i) => (
            <button
              key={w.id}
              role="tab"
              aria-selected={i === active}
              aria-label={`Show ${w.name}`}
              className={i === active ? 'active' : ''}
              onClick={() => setActive(i)}
            >
              <em>0{i + 1}</em>
              <span>
                {i === active && (
                  <i key={active} style={{ animationDuration: `${AUTOPLAY_MS}ms` }} />
                )}
              </span>
            </button>
          ))}
        </div>

        <button onClick={next} aria-label="Next watch">
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Scroll cue */}
      <div className="ms-hero-scroll" aria-hidden="true">
        <span>SCROLL</span>
        <i />
      </div>

    </section>

    {/* Scrolling strip */}
    <div className="ms-marquee" aria-hidden="true">
      <div className="ms-marquee-track">
        {[0, 1].map((n) => (
          <div className="ms-marquee-group" key={n}>
            {MARQUEE_ITEMS.map((t) => (
              <span key={t}>
                {t}
                <i />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
    </>
  )
}

export default Hero