import '../styles/Hero.css'

export default function Hero() {
  const products = [
    { icon: '🌾', name: 'Rice & Grains',    sub: 'Premium bulk supply',      cat: 'Rice & Grains' },
    { icon: '🫘', name: 'Pulses & Dal',     sub: 'Fresh stock, best rates',  cat: 'Pulses & Lentils' },
    { icon: '🌶️', name: 'Spices & Masala', sub: 'Aromatic, farm sourced',   cat: 'Spices & Masala' },
    { icon: '🫗', name: 'Cooking Oils',    sub: 'Refined & pure varieties', cat: 'Cooking Oils' },
  ]

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <section className="hero" id="home">
      {/* decorative blobs */}
      <span className="hero-blob b1" aria-hidden="true" />
      <span className="hero-blob b2" aria-hidden="true" />
      <span className="hero-blob b3" aria-hidden="true" />

      <div className="hero-container">
        {/* LEFT */}
        <div className="hero-content">
          <div className="hero-eyebrow">
            <span className="hero-dot" />
            Wholesale Distributor · Salem, Tamil Nadu
          </div>

          <h1 className="hero-title">
            Bulk Groceries<br />
            <span className="hero-title-grad">Delivered Fresh</span><br />
            <span className="hero-title-outline">to Your Business</span>
          </h1>

          <p className="hero-subtitle">
            CEE CEE Enterprises supplies premium quality groceries in bulk to hotels,
            retailers, and caterers across Salem — with GST billing and same-day dispatch.
          </p>

          <div className="hero-buttons">
            <button onClick={() => scrollTo('featured-products')} className="btn-primary-hero">Browse Products <span>→</span></button>
            <button onClick={() => scrollTo('contact')} className="btn-outline-hero">Get a Free Quote</button>
          </div>

          <div className="hero-trust">
            <div className="trust-avatars">
              {['🏨','🛒','🍽️','🏪'].map((e,i) => (
                <span key={i} className="trust-av" style={{'--i': i}}>{e}</span>
              ))}
            </div>
            <span className="trust-text"><strong>200+ businesses</strong> trust us daily</span>
          </div>

          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-number">500<span>+</span></div>
              <div className="stat-label">Products</div>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <div className="stat-number">200<span>+</span></div>
              <div className="stat-label">Clients</div>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <div className="stat-number">15<span>yrs</span></div>
              <div className="stat-label">Experience</div>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="hero-visual">
          <div className="hero-cards-wrap">
            {products.map((p, i) => (
              <div
                key={i}
                className="hero-card"
                style={{'--delay': `${i * 0.1}s`, cursor: 'pointer'}}
                onClick={() => scrollTo('featured-products')}
                title={`Browse ${p.name}`}
              >
                <div className="hero-card-icon">{p.icon}</div>
                <div className="hero-card-text">
                  <h4>{p.name}</h4>
                  <p>{p.sub}</p>
                </div>
                <span className="hero-card-arrow">↗</span>
              </div>
            ))}
          </div>

          <div className="hero-badge-float">
            <span className="hbf-dot" />
            <span>In Stock · Ready to Ship</span>
          </div>
        </div>
      </div>
    </section>
  )
}
