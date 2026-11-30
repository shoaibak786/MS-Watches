import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { COLLECTIONS, PRODUCTS } from '../../data/product'
import WatchArt from './WatchArt'
import './Collections.css'

// Where a collection card links to. Change if your shop uses another URL format.
const defaultCollectionPath = (c) => `/shop?collection=${c.id}`

// moves the soft light inside a card with the cursor (no re-render)
const trackLight = (e) => {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}

function Collections({ collectionPath = defaultCollectionPath }) {
  return (
    <section className="ms-collections" aria-labelledby="ms-collections-title">
      <div className="ms-collections-inner">

        <header className="ms-collections-head">
          <div>
            <h2 id="ms-collections-title">
              Shop by <em>Collection</em>
            </h2>
            <p>Find the watch that fits your wrist and your style.</p>
          </div>

          <Link to="/shop" className="ms-collections-all">
            View all watches
            <ArrowRight size={16} />
          </Link>
        </header>

        <div className="ms-collections-grid">
          {COLLECTIONS.map((c, index) => {
            const items = PRODUCTS.filter((p) => p.collection === c.id)
            const count = items.length
            const art = items[0]?.art
            const lowest = items.length ? Math.min(...items.map((p) => p.price)) : null

            return (
              <Link
                key={c.id}
                to={collectionPath(c)}
                className={`ms-collection ms-collection-${c.id} ${
                  index === 0 ? 'is-feature' : 'is-wide'
                }`}
                aria-label={`${c.name}, ${count} watches`}
                onPointerMove={trackLight}
              >
                <span className="ms-collection-ghost" aria-hidden="true">
                  {c.ghost}
                </span>

                <div className="ms-collection-visual" aria-hidden="true">
                  {c.image ? (
                    <img src={c.image} alt="" loading="lazy" />
                  ) : (
                    art && <WatchArt art={art} className="ms-collection-art" />
                  )}
                </div>

                <div className="ms-collection-text">
                  <span className="ms-collection-count">
                    {count} {count === 1 ? 'watch' : 'watches'}
                    {lowest !== null && (
                      <> from Rs. {lowest.toLocaleString('en-PK')}</>
                    )}
                  </span>
                  <h3>{c.name}</h3>
                  <p>{c.blurb}</p>
                  <span className="ms-collection-cta">
                    Explore collection
                    <ArrowUpRight size={18} />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>

      </div>
    </section>
  )
}

export default Collections