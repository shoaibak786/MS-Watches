import { useEffect, useRef, useState } from 'react'
import './Newsletter.css'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/*
  Props:
  - onSubscribe(email): async function jo aapki API/Mailchimp/backend call kare.
    Agar throw kare to error message dikhega. Na dein to demo mode mein chalega.
  - perk: optional line, jaise "Get 10% off your first order" (sirf wohi likhein
    jo aap sach mein dena chahte hain). Khali chhorein to hide ho jaati hai.
*/
const Newsletter = ({ onSubscribe, perk = '' }) => {
  const sectionRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [message, setMessage] = useState('')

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

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (status === 'loading') return

    const value = email.trim()

    if (!EMAIL_RE.test(value)) {
      setStatus('error')
      setMessage('Please enter a valid email address.')
      return
    }

    setStatus('loading')
    setMessage('')

    try {
      if (onSubscribe) {
        await onSubscribe(value)
      } else {
        // Demo mode: sirf delay. Production mein onSubscribe pass karein.
        await new Promise((r) => setTimeout(r, 700))
      }
      setStatus('success')
      setMessage('Thank you. You are on the list.')
      setEmail('')
    } catch (err) {
      setStatus('error')
      setMessage(
        err && err.message
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    }
  }

  const isSuccess = status === 'success'

  return (
    <section
      className={`ms-news ${isVisible ? 'is-visible' : ''}`}
      ref={sectionRef}
      aria-labelledby="ms-news-title"
    >
      <span className="ms-news-glow" aria-hidden="true" />

      <div className="ms-news-inner">
        {/* Left: copy */}
        <div className="ms-news-copy">
          <span className="ms-news-eyebrow ms-news-reveal" style={{ '--i': 0 }}>
            <span className="ms-news-line" />
            THE MS LIST
          </span>

          <h2
            id="ms-news-title"
            className="ms-news-reveal"
            style={{ '--i': 1 }}
          >
            Be first to see
            <br />
            what&rsquo;s <em>next.</em>
          </h2>

          <p className="ms-news-text ms-news-reveal" style={{ '--i': 2 }}>
            New arrivals, limited pieces and style notes, delivered
            occasionally and never cluttered.
          </p>

          {perk && (
            <p className="ms-news-perk ms-news-reveal" style={{ '--i': 3 }}>
              <span aria-hidden="true" />
              {perk}
            </p>
          )}
        </div>

        {/* Right: form */}
        <div className="ms-news-panel ms-news-reveal" style={{ '--i': 3 }}>
          {isSuccess ? (
            <div className="ms-news-success" role="status">
              <span className="ms-news-check" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
                  <path
                    d="M5 12.5l4.2 4.2L19 7"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <h3>Welcome to MS Watches</h3>
              <p>{message}</p>
              <button
                type="button"
                className="ms-news-reset"
                onClick={() => {
                  setStatus('idle')
                  setMessage('')
                }}
              >
                Subscribe another email
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <label htmlFor="ms-news-email" className="ms-news-label">
                EMAIL ADDRESS
              </label>

              <div
                className={`ms-news-field ${
                  status === 'error' ? 'has-error' : ''
                }`}
              >
                <input
                  id="ms-news-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (status === 'error') {
                      setStatus('idle')
                      setMessage('')
                    }
                  }}
                  aria-invalid={status === 'error'}
                  aria-describedby="ms-news-msg"
                  disabled={status === 'loading'}
                />

                <button
                  type="submit"
                  className="ms-news-submit"
                  disabled={status === 'loading'}
                >
                  <span>
                    {status === 'loading' ? 'JOINING…' : 'SUBSCRIBE'}
                  </span>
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
                </button>
              </div>

              <p
                id="ms-news-msg"
                className={`ms-news-msg ${status === 'error' ? 'is-error' : ''}`}
                role={status === 'error' ? 'alert' : undefined}
              >
                {status === 'error' ? message : '\u00A0'}
              </p>

              <p className="ms-news-note">
                No spam. Unsubscribe anytime.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

export default Newsletter