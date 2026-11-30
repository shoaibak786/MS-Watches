import { useEffect, useRef, useState } from 'react'
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  Heart,
  ArrowRight,
} from 'lucide-react'
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import './Navbar.css'

const ANNOUNCEMENTS = [
  'Free delivery on every order',
  '2 year warranty on all watches',
  '100% original. Easy returns',
]

// Quick searches shown inside the search panel. Edit freely.
const POPULAR_SEARCHES = ['Automatic', 'Chronograph', 'Leather strap', 'Gift sets']

// `noActive`: Collections and Shop share the same route,
// so only Shop is highlighted as the current page.
const NAV_LINKS = [
  { name: 'Home', path: '/', end: true },
  { name: 'Collections', path: '/shop', noActive: true },
  { name: 'Shop', path: '/shop' },
  { name: 'Our Story', path: '/about' },
  { name: 'Contact', path: '/contact' },
]

function Navbar({ cartCount = 0, wishlistCount = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const [noteIndex, setNoteIndex] = useState(0)

  const progressRef = useRef(null)
  const searchInputRef = useRef(null)
  const headerRef = useRef(null)

  const location = useLocation()
  const navigate = useNavigate()

  const closeMenu = () => setMenuOpen(false)

  /* close everything when the page changes */
  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [location.pathname])

  /* scrolled state + reading progress bar (no re-render per scroll tick) */
  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      setScrolled(y > 40)
      if (progressRef.current) {
        const ratio = max > 0 ? Math.min(y / max, 1) : 0
        progressRef.current.style.transform = `scaleX(${ratio})`
      }
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [location.pathname])

  /* rotating announcement */
  useEffect(() => {
    const id = setInterval(
      () => setNoteIndex((i) => (i + 1) % ANNOUNCEMENTS.length),
      4200
    )
    return () => clearInterval(id)
  }, [])

  /* Esc closes menu / search */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setSearchOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  /* click outside the header closes the search panel */
  useEffect(() => {
    if (!searchOpen) return
    const onDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [searchOpen])

  /* lock page scroll while the mobile drawer is open */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  /* focus the search field when the panel opens */
  useEffect(() => {
    if (!searchOpen) return
    const id = setTimeout(() => searchInputRef.current?.focus(), 120)
    return () => clearTimeout(id)
  }, [searchOpen])

  const runSearch = (value) => {
    const query = value.trim()
    if (!query) return

    navigate(`/shop?search=${encodeURIComponent(query)}`)
    setSearchQuery('')
    setSearchOpen(false)
    closeMenu()
  }

  const handleSearch = (e) => {
    e.preventDefault()
    runSearch(searchQuery)
  }

  const linkClass = (link, base) => ({ isActive }) =>
    isActive && !link.noActive ? `${base} active` : base

  const tab = searchOpen ? 0 : -1

  return (
    <header
      ref={headerRef}
      className={`ms-header ${scrolled ? 'ms-header-scrolled' : ''}`}
    >

      {/* Announcement bar */}
      <div className="ms-announce" role="status" aria-live="polite">
        <span key={noteIndex}>{ANNOUNCEMENTS[noteIndex]}</span>
      </div>

      <div className="ms-header-inner">

        {/* Mobile Menu Toggle */}
        <button
          className="ms-icon-button ms-mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        {/* Brand Logo */}
        <Link
          to="/"
          className="ms-brand-logo"
          onClick={closeMenu}
          aria-label="MS Watches Home"
        >
          <span>MS</span>
          <small>Watches</small>
        </Link>

        {/* Desktop Navigation */}
        <nav className="ms-main-nav" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              end={link.end}
              onClick={closeMenu}
              className={linkClass(link, 'ms-nav-link')}
            >
              {link.name}
            </NavLink>
          ))}
        </nav>

        {/* Header Actions */}
        <div className="ms-header-actions">

          <Link to="/shop" className="ms-header-cta" onClick={closeMenu}>
            Shop now
          </Link>

          <button
            className={`ms-icon-button ms-search-trigger ${
              searchOpen ? 'active' : ''
            }`}
            onClick={() => {
              setSearchOpen(!searchOpen)
              setMenuOpen(false)
            }}
            aria-label="Toggle product search"
            aria-expanded={searchOpen}
          >
            {searchOpen ? <X /> : <Search />}
          </button>

          <Link
            to="/wishlist"
            className="ms-icon-button ms-header-link"
            aria-label={`Wishlist, ${wishlistCount} items`}
            onClick={closeMenu}
          >
            <Heart />
            {wishlistCount > 0 && (
              <span className="ms-action-count" key={wishlistCount}>
                {wishlistCount > 99 ? '99+' : wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="ms-icon-button ms-header-link"
            aria-label={`Shopping bag, ${cartCount} items`}
            onClick={closeMenu}
          >
            <ShoppingBag />
            {cartCount > 0 && (
              <span className="ms-action-count" key={cartCount}>
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>

        </div>
      </div>

      {/* Search Panel */}
      <div
        className={`ms-search-panel ${searchOpen ? 'open' : ''}`}
        aria-hidden={!searchOpen}
      >
        <div className="ms-search-inner">
          <form className="ms-search-form" onSubmit={handleSearch} role="search">
            <Search size={20} className="ms-search-icon" aria-hidden="true" />

            <input
              ref={searchInputRef}
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              spellCheck="false"
              placeholder="Search watches, collections..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products"
              tabIndex={tab}
            />

            {searchQuery && (
              <button
                type="button"
                className="ms-search-clear"
                aria-label="Clear search"
                onClick={() => {
                  setSearchQuery('')
                  searchInputRef.current?.focus()
                }}
                tabIndex={tab}
              >
                <X size={16} />
              </button>
            )}

            <button
              type="submit"
              className="ms-search-submit"
              aria-label="Submit search"
              tabIndex={tab}
            >
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="ms-search-suggest">
            <span>Popular</span>
            {POPULAR_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => runSearch(term)}
                tabIndex={tab}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {menuOpen && (
        <button
          className="ms-mobile-overlay"
          aria-label="Close navigation menu"
          onClick={closeMenu}
        />
      )}

      {/* Mobile Navigation */}
      <nav
        className={`ms-mobile-nav ${menuOpen ? 'ms-mobile-nav-open' : ''}`}
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
      >
        <div className="ms-mobile-nav-heading">
          <span>Explore MS Watches</span>
          <span className="ms-mobile-nav-line" />
        </div>

        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.name}
            to={link.path}
            end={link.end}
            onClick={closeMenu}
            tabIndex={menuOpen ? 0 : -1}
            className={linkClass(link, 'ms-mobile-nav-link')}
          >
            <span>{link.name}</span>
            <ArrowRight size={17} />
          </NavLink>
        ))}

        <div className="ms-mobile-nav-footer">
          <span>Timeless style. Every moment.</span>
        </div>
      </nav>

      {/* Reading progress */}
      <span className="ms-scroll-progress" ref={progressRef} aria-hidden="true" />

    </header>
  )
}

export default Navbar