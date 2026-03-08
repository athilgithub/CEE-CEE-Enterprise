import '../styles/Footer.css'

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

export default function Footer() {
  return (
    <>
      {/* ── CONTACT SECTION ── */}
      <section className="contact-section" id="contact">
        <div className="contact-inner">
          <div className="contact-left">
            <span className="contact-eyebrow">📞 Get in Touch</span>
            <h2 className="contact-title">Ready to place a<br /><span className="contact-accent">bulk order?</span></h2>
            <p className="contact-sub">Call us, WhatsApp, or fill the form and our team will get back within 2 hours.</p>
            <div className="contact-details">
              <a href="tel:+916381014350" className="contact-pill">📞 6381014350</a>
              <a href="https://wa.me/916381014350?text=Hi, I'm interested in placing a bulk order." target="_blank" rel="noopener noreferrer" className="contact-pill contact-pill-green">💬 WhatsApp Us</a>
              <a href="mailto:info@ceeceeenterprises.com" className="contact-pill">✉️ Email Us</a>
            </div>
            <p className="contact-address">📍 Shevapet, Salem, Tamil Nadu 636002</p>
          </div>
          <form className="contact-form" onSubmit={(e) => { e.preventDefault(); alert('Thank you! We will contact you shortly.') }}>
            <div className="cf-row">
              <div className="cf-field">
                <label>Your Name</label>
                <input type="text" placeholder="e.g. Ramesh Kumar" required />
              </div>
              <div className="cf-field">
                <label>Phone / WhatsApp</label>
                <input type="tel" placeholder="e.g. 9876543210" required />
              </div>
            </div>
            <div className="cf-field">
              <label>Business Type</label>
              <select>
                <option value="">Select your business</option>
                <option>Hotel / Resort</option>
                <option>Restaurant / Catering</option>
                <option>Supermarket / Retail</option>
                <option>Kirana Store</option>
                <option>Other</option>
              </select>
            </div>
            <div className="cf-field">
              <label>What products are you interested in?</label>
              <textarea placeholder="e.g. Basmati Rice 100kg, Toor Dal 50kg..." rows={3} required />
            </div>
            <button type="submit" className="cf-submit">Send Enquiry →</button>
          </form>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer" id="bulk">
        <div className="footer-container">
          <div className="footer-content">
            <div className="footer-brand">
              <div className="logo-mark">
                <div className="logo-icon">🛒</div>
                <span className="logo-name">CEE CEE Enterprises</span>
              </div>
              <p>Supplying quality groceries to retailers, hotels, and businesses across Salem since 2009.</p>
              <a href="tel:+916381014350" className="footer-contact-pill">📞 6381014350</a>
            </div>

            <div className="footer-section">
              <h4>Quick Links</h4>
              <ul>
                <li><button className="footer-link-btn" onClick={() => scrollTo('home')}>Home</button></li>
                <li><button className="footer-link-btn" onClick={() => scrollTo('featured-products')}>Products</button></li>
                <li><button className="footer-link-btn" onClick={() => scrollTo('why-choose-us')}>Why Choose Us</button></li>
                <li><button className="footer-link-btn" onClick={() => scrollTo('contact')}>Contact Us</button></li>
              </ul>
            </div>

            <div className="footer-section">
              <h4>Contact</h4>
              <p>Shevapet, Salem, Tamil Nadu 636002</p>
              <p>info@ceeceeenterprises.com</p>
              <p>6381014350</p>
            </div>

            <div className="footer-section">
              <h4>Follow Us</h4>
              <div className="social-links">
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon">f</a>
                <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="social-icon">𝕏</a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-icon">in</a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; 2026 CEE CEE Enterprises. All rights reserved.</p>
            <p>Designed for wholesale excellence.</p>
          </div>
        </div>
      </footer>
    </>
  )
}
