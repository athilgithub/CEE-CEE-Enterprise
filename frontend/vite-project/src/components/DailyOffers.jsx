import { useState, useEffect } from 'react'
import '../styles/DailyOffers.css'

function DailyOffers() {
  const [currentSlide, setCurrentSlide] = useState(0)

  const offers = [
    {
      id: 1,
      title: '50% OFF',
      subtitle: 'Electronics & Gadgets',
      discount: 'Limited Time Offer',
      color: '#FF6B6B'
    },
    {
      id: 2,
      title: 'Buy 1 Get 1',
      subtitle: 'On Fashion Items',
      discount: 'Today Only',
      color: '#4ECDC4'
    },
    {
      id: 3,
      title: '40% Discount',
      subtitle: 'Home & Kitchen',
      discount: 'Use Code: HOME40',
      color: '#45B7D1'
    },
    {
      id: 4,
      title: 'FREE SHIPPING',
      subtitle: 'On Orders Above $50',
      discount: 'No Minimum Purchase',
      color: '#F7DC6F'
    },
    {
      id: 5,
      title: '30% OFF',
      subtitle: 'Beauty & Personal Care',
      discount: 'New Customers Only',
      color: '#BB8FCE'
    }
  ]

  // Auto-slide every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % offers.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [offers.length])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % offers.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + offers.length) % offers.length)
  }

  const goToSlide = (index) => {
    setCurrentSlide(index)
  }

  return (
    <section className="daily-offers">
      <div className="offers-container">
        <div className="carousel">
          {offers.map((offer, index) => (
            <div
              key={offer.id}
              className={`slide ${index === currentSlide ? 'active' : ''}`}
              style={{ backgroundColor: offer.color }}
            >
              <div className="slide-content">
                <div className="offer-badge">DAILY OFFER</div>
                <h2 className="offer-title">{offer.title}</h2>
                <p className="offer-subtitle">{offer.subtitle}</p>
                <p className="offer-discount">{offer.discount}</p>
                <button className="offer-btn">Shop Now</button>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Buttons */}
        <button className="carousel-btn prev-btn" onClick={prevSlide}>
          &#10094;
        </button>
        <button className="carousel-btn next-btn" onClick={nextSlide}>
          &#10095;
        </button>

        {/* Dots Navigation */}
        <div className="dots-container">
          {offers.map((_, index) => (
            <button
              key={index}
              className={`dot ${index === currentSlide ? 'active' : ''}`}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default DailyOffers
