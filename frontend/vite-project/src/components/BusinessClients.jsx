import '../styles/BusinessClients.css'

export default function BusinessClients() {
  const clients = [
    {
      icon: '🏨',
      name: 'Hotels & Resorts',
      desc: 'Bulk staples, daily provisions and hospitality-grade supplies.',
      count: '40+',
      countLabel: 'hotel partners',
      gradient: 'linear-gradient(135deg,#e8f4fd,#c5e3f7)'
    },
    {
      icon: '🛒',
      name: 'Supermarkets',
      desc: 'Consistent stock replenishment for retail chains and grocery stores.',
      count: '60+',
      countLabel: 'retail chains',
      gradient: 'linear-gradient(135deg,#fef9e7,#fde68a)'
    },
    {
      icon: '🍽️',
      name: 'Restaurants',
      desc: 'Fresh ingredients and cooking essentials at wholesale rates.',
      count: '80+',
      countLabel: 'restaurants',
      gradient: 'linear-gradient(135deg,#fde8e8,#fca5a5)'
    },
    {
      icon: '🏪',
      name: 'Kirana Stores',
      desc: 'Trusted wholesale partner for neighbourhood grocery vendors.',
      count: '100+',
      countLabel: 'kirana shops',
      gradient: 'linear-gradient(135deg,#e8fdf0,#86efac)'
    }
  ]

  const ticker = ['Rice', 'Dal', 'Spices', 'Oils', 'Sugar', 'Flour', 'Salt', 'Dry Fruits', 'Ghee', 'Poha', 'Semolina', 'Turmeric']

  return (
    <section className="business-clients">
      {/* scrolling ticker */}
      <div className="bc-ticker" aria-hidden="true">
        <div className="bc-ticker-track">
          {[...ticker, ...ticker].map((t, i) => (
            <span key={i} className="bc-ticker-item">
              <span className="bc-ticker-dot">✦</span> {t}
            </span>
          ))}
        </div>
      </div>

      <div className="container">
        <div className="bc-header">
          <span className="bc-eyebrow">Who We Serve</span>
          <h2 className="bc-title">Trusted by Businesses<br /><span className="bc-title-accent">Across Salem</span></h2>
          <p className="bc-subtitle">From small kirana shops to large hotel chains — we supply everyone who needs quality groceries in bulk.</p>
        </div>

        <div className="clients-grid">
          {clients.map((c, i) => (
            <div key={i} className="client-badge" style={{'--bg': c.gradient, '--delay': `${i * 0.1}s`}}>
              <div className="client-icon-wrap" style={{background: c.gradient}}>
                <span className="client-icon">{c.icon}</span>
              </div>
              <div className="client-body">
                <h3>{c.name}</h3>
                <p>{c.desc}</p>
              </div>
              <div className="client-count">
                <span className="client-count-num">{c.count}</span>
                <span className="client-count-label">{c.countLabel}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
