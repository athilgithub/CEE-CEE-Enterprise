import '../styles/WhyChooseUs.css'

export default function WhyChooseUs() {
  const reasons = [
    {
      id: 1,
      title: 'Bulk Quantity Discounts',
      icon: '📦',
      description: 'Save more as you order more. Special slab-based pricing for retailers, hotels, and caterers.',
      stat: '30%',
      statLabel: 'avg. savings'
    },
    {
      id: 2,
      title: 'Fast & Reliable Delivery',
      icon: '🚚',
      description: 'Same-day or next-day dispatch across Salem and nearby districts with real-time tracking.',
      stat: '24h',
      statLabel: 'avg. dispatch'
    },
    {
      id: 3,
      title: 'Best Wholesale Prices',
      icon: '💰',
      description: 'Direct sourcing from mills and farmers keeps our prices unbeatable for bulk buyers.',
      stat: '500+',
      statLabel: 'products'
    },
    {
      id: 4,
      title: 'GST Billing Available',
      icon: '📄',
      description: 'Full GST-compliant invoicing for every order — claim input tax credits with ease.',
      stat: '100%',
      statLabel: 'tax compliant'
    }
  ]

  return (
    <section className="why-choose-us" id="why-choose-us">
      <div className="wcu-inner">
        {/* Left panel */}
        <div className="wcu-left">
          <span className="wcu-eyebrow">Why Businesses Trust Us</span>
          <h2 className="wcu-title">More than just a<br /><span className="wcu-title-highlight">wholesale supplier</span></h2>
          <p className="wcu-desc">CEE CEE Enterprises has been the preferred bulk grocery partner for hotels, retailers, and caterers across Salem since 2009.</p>
          <div className="wcu-stats">
            <div className="wcu-stat">
              <span className="wcu-stat-num">200+</span>
              <span className="wcu-stat-label">Happy Clients</span>
            </div>
            <div className="wcu-stat-divider" />
            <div className="wcu-stat">
              <span className="wcu-stat-num">15+</span>
              <span className="wcu-stat-label">Years Experience</span>
            </div>
            <div className="wcu-stat-divider" />
            <div className="wcu-stat">
              <span className="wcu-stat-num">500+</span>
              <span className="wcu-stat-label">Products</span>
            </div>
          </div>
          <a href="https://wa.me/916381014350?text=Hi, I would like to get a free quote for bulk grocery supplies." target="_blank" rel="noopener noreferrer" className="wcu-cta">Get a Free Quote →</a>
        </div>

        {/* Right panel */}
        <div className="wcu-right">
          {reasons.map((reason, i) => (
            <div key={reason.id} className="reason-card" style={{'--delay': `${i * 0.08}s`}}>
              <div className="reason-icon-wrap">
                <span className="reason-icon">{reason.icon}</span>
              </div>
              <div className="reason-body">
                <h3>{reason.title}</h3>
                <p>{reason.description}</p>
              </div>
              <div className="reason-stat">
                <span className="reason-stat-num">{reason.stat}</span>
                <span className="reason-stat-label">{reason.statLabel}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
