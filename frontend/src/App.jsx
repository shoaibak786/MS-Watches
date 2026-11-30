import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'

import Navbar from './components/layouts/Navbar'
import Hero from './components/home/Hero'
import FeaturedProducts from './components/home/FeaturedProducts'
import Collections from './components/home/Collections'
import Footer from './components/layouts/Footer'
import BrandStory from './components/home/BrandStory'
import Truststrip from './components/home/TrustStrip'
import Testimonials from './components/home/Testimonials'
import Newsletter from './components/home/Newsletter'
import Shop from './pages/shop'
import Contact from './pages/contact'
import Wishlist from './pages/wishlist'
import Cart from './pages/cart' // NEW
import CheckoutPage from './pages/checkout'
import ProductDetailsPage from './pages/ProductDetailsPage'
import OrderSuccess from './pages/OrderSuccess'

import { WishlistProvider, useWishlist } from './context/WishlistContext'
import { CartProvider, useCart } from './context/CartContext' // NEW

import './App.css'

/* Har naye page par scroll top par le jaata hai */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function Home({ addToCart }) {
  const { ids, toggle } = useWishlist()

  return (
    <>
      <div className="ms-home-hero-shell">
        <Hero />
      </div>

      {/* Homepage Sections */}
      <main className="ms-main-content">
        <FeaturedProducts
          onAddToCart={addToCart}
          onToggleWishlist={(product) => toggle(product.id)}
          wishlistIds={ids}
        />
        <Collections />
        <BrandStory />
        <Truststrip />
        <Testimonials />
        <Newsletter />
      </main>
    </>
  )
}

function AppContent() {
  // Cart aur wishlist ab context se aate hain (refresh par bhi bachte hain)
  const { count: cartCount, addItem: addToCart } = useCart()
  const { count: wishlistCount } = useWishlist()

  return (
    <>
      <ScrollToTop />

      <div className="site-wrapper">
        <Navbar cartCount={cartCount} wishlistCount={wishlistCount} />

        <Routes>
          <Route path="/" element={<Home addToCart={addToCart} />} />
          <Route path="/shop" element={<Shop onAddToCart={addToCart} />} />
          <Route path="/wishlist" element={<Wishlist onAddToCart={addToCart} />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route path="/order-success" element={<OrderSuccess />} />
        </Routes>

        <Footer />
      </div>
    </>
  )
}

/* Providers sab se bahar, taake sab pages ek hi cart/wishlist share karein */
function App() {
  return (
    <WishlistProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </WishlistProvider>
  )
}

export default App