import '../styles/Navigation.css'
import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled]     = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const searchRef = useRef(null)
  const navigate  = useNavigate()
  const { cartCount } = useCart()
  const { user, logout, isAdmin } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus()
  }, [searchOpen])

  const scrollTo = (id) => {
    setIsMenuOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setSearchOpen(false)
      document.getElementById('featured-products')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    if (e.key === 'Escape') setSearchOpen(false)
  }

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-top-bar"></div>
      <div className="nav-container">

        <div className="logo" onClick={() => scrollTo('home')} style={{cursor:'pointer'}}>
          <div className="logo-icon">
            <span className="logo-initials">CC</span>
          </div>
          <div className="logo-text-wrap">
            <span className="logo-text">CEE CEE Enterprises</span>
            <span className="logo-tagline">Premium Bulk Supplier</span>
          </div>
        </div>

        <ul className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          <li><button onClick={() => scrollTo('home')}    className="nav-link active nav-btn">Home</button></li>
          <li><button onClick={() => scrollTo('featured-products')} className="nav-link nav-btn">Products</button></li>
          <li>
            <button onClick={() => scrollTo('bulk')} className="nav-link nav-btn">
              Bulk Orders <span className="nav-badge">Hot</span>
            </button>
          </li>
          <li><button onClick={() => scrollTo('why-choose-us')} className="nav-link nav-btn">About Us</button></li>
          <li><button onClick={() => scrollTo('contact')} className="nav-link nav-btn">Contact</button></li>
        </ul>

        <div className={`nav-search ${searchOpen ? 'open' : ''}`}>
          <button className="search-toggle" onClick={() => setSearchOpen(!searchOpen)} aria-label="Search">
            🔍
          </button>
          <div className="search-expand">
            <input
              ref={searchRef}
              type="text"
              className="search-input"
              placeholder="Search products..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
            />
            {searchQuery && (
              <button className="search-clear" onClick={() => setSearchQuery('')}>✕</button>
            )}
          </div>
        </div>

        <div className="nav-actions">
          <a href="tel:+916381014350" className="nav-phone">
            <span className="phone-icon">📞</span>
            <span>6381014350</span>
          </a>
          <Link to="/cart" className="nav-cart-btn" aria-label="Cart">
            🛒
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>
          {user ? (
            <div className="nav-user-wrap">
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="nav-user-btn">
                <span className="nav-avatar">{user.name ? user.name.charAt(0).toUpperCase() : '👤'}</span>
                <span className="nav-user-name">{user.name || user.email.split('@')[0]}</span>
              </Link>
              <button className="nav-logout-btn" onClick={handleLogout} title="Logout">→ Logout</button>
            </div>
          ) : (
            <Link to="/login" className="nav-login-btn">Login</Link>
          )}
          <button onClick={() => scrollTo('contact')} className="cta-button">
            <span>Get a Quote</span>
            <span className="cta-arrow">→</span>
          </button>
        </div>

        <button
          className={`hamburger ${isMenuOpen ? 'open' : ''}`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

      </div>
    </nav>
  )
}
