import { useState, useEffect } from 'react'
import '../styles/FeaturedProducts.css'
import { useCart } from '../context/CartContext'

const API = 'http://localhost:5000/api'

export default function FeaturedProducts() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [showAll, setShowAll] = useState(false)
  const [addedId, setAddedId] = useState(null)
  const [allProducts, setAllProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const { addToCart } = useCart()

  const handleAddToCart = (product) => {
    addToCart(product)
    setAddedId(product.id)
    setTimeout(() => setAddedId(null), 1500)
  }

  useEffect(() => {
    setLoading(true)
    fetch(API + '/products')
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setAllProducts(data.products.map(p => ({
            id:       p._id,
            name:     p.name,
            category: p.category,
            price:    String.fromCharCode(8377) + p.price,
            unit:     p.unit  || 'kg',
            image:    p.image || String.fromCharCode(128230),
            color:    p.color || '#E8D5C4',
            tag:      p.tag   || null,
          })))
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const categories = ['All', ...Array.from(new Set(allProducts.map(p => p.category)))]
  const filtered = activeCategory === 'All' ? allProducts : allProducts.filter(p => p.category === activeCategory)
  const visible  = showAll ? filtered : filtered.slice(0, 8)

  return (
    <section className="featured-products" id="featured-products">
      <div className="container">
        <div className="fp-header">
          <span className="fp-eyebrow">Made in India</span>
          <h2 className="section-title">Indian Wholesale <span className="fp-accent">Products</span></h2>
          <p className="fp-subtitle">Premium quality grains, pulses, spices, oils &amp; dry goods - bulk supply direct from India&apos;s finest sources.</p>
        </div>

        {loading && (
          <div style={{textAlign:'center',padding:'60px',color:'#94A3B8'}}>
            <div style={{fontSize:'32px',marginBottom:'12px'}}>Loading...</div>
            <p>Fetching products from server...</p>
          </div>
        )}

        {!loading && allProducts.length === 0 && (
          <div style={{textAlign:'center',padding:'60px',color:'#94A3B8'}}>
            <div style={{fontSize:'48px',marginBottom:'12px'}}>📦</div>
            <p style={{fontWeight:600,fontSize:'18px',color:'#475569'}}>No products available yet</p>
            <p style={{fontSize:'14px',marginTop:'8px'}}>The admin will add products soon. Check back later!</p>
          </div>
        )}

        {!loading && allProducts.length > 0 && (
          <>
            <div className="fp-filters">
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`fp-filter-btn ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => { setActiveCategory(cat); setShowAll(false) }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="products-grid">
              {visible.map(product => (
                <div key={product.id} className="product-card">
                  {product.tag && <span className="product-tag">{product.tag}</span>}
                  <div className="product-image" style={{backgroundColor: product.color}}>
                    <div className="product-emoji">{product.image}</div>
                  </div>
                  <div className="product-info">
                    <span className="product-category-label">{product.category}</span>
                    <h3>{product.name}</h3>
                    <p className="product-wholesale-note">Wholesale pricing — contact us for rates</p>
                    <button
                      className={`btn-add-cart ${addedId === product.id ? 'added' : ''}`}
                      onClick={() => handleAddToCart(product)}
                    >
                      {addedId === product.id ? 'Added!' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filtered.length > 8 && (
              <div className="fp-view-all">
                <button className="btn-view-all" onClick={() => setShowAll(prev => !prev)}>
                  {showAll ? 'Show Less' : `View All ${filtered.length} Products`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
