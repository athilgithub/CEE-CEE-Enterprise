import '../styles/Categories.css'

export default function Categories() {
  const scrollToProducts = (categoryName) => {
    document.getElementById('featured-products')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const categories = [
    {
      id: 1,
      name: 'Rice & Grains',
      icon: '🌾',
      gradient: 'linear-gradient(135deg, #f5e6d0, #e8c99a)',
      accent: '#c4872a',
      tag: 'Best Seller'
    },
    {
      id: 2,
      name: 'Pulses & Lentils',
      icon: '🫘',
      gradient: 'linear-gradient(135deg, #fde8d8, #f4b48a)',
      accent: '#d4641e',
      tag: 'High Stock'
    },
    {
      id: 3,
      name: 'Spices & Masala',
      icon: '🌶️',
      gradient: 'linear-gradient(135deg, #ffe5d0, #ffaf7b)',
      accent: '#e05a1a',
      tag: 'Premium'
    },
    {
      id: 4,
      name: 'Cooking Oils',
      icon: '🫗',
      gradient: 'linear-gradient(135deg, #fff8d6, #ffe082)',
      accent: '#c49a00',
      tag: 'Bulk Save'
    },
    {
      id: 5,
      name: 'Sugar & Dry Goods',
      icon: '🍯',
      gradient: 'linear-gradient(135deg, #fef3e2, #f9d49b)',
      accent: '#b87820',
      tag: 'Popular'
    }
  ]

  return (
    <section className="categories" id="products">
      <div className="cat-bg-decor" aria-hidden="true">
        <span className="cat-decor-circle c1" />
        <span className="cat-decor-circle c2" />
      </div>
      <div className="container">
        <div className="cat-header">
          <span className="cat-eyebrow">Our Product Range</span>
          <h2 className="cat-title">Shop by <span className="cat-title-accent">Category</span></h2>
          <p className="cat-subtitle">Bulk wholesale supplies across all essential grocery categories — delivered fresh to your business.</p>
        </div>

        <div className="categories-grid">
          {categories.map(category => (
            <div key={category.id} className="category-card" style={{'--card-gradient': category.gradient, '--card-accent': category.accent}}>
              <div className="cat-card-top">
                <div className="category-icon">
                  <span className="icon-emoji">{category.icon}</span>
                </div>
                <span className="cat-tag">{category.tag}</span>
              </div>
              <div className="cat-card-body">
                <h3>{category.name}</h3>
                <a href="#featured-products" onClick={(e) => { e.preventDefault(); scrollToProducts(category.name) }} className="category-link">
                  <span>Browse Products</span>
                  <span className="cat-arrow">→</span>
                </a>
              </div>
              <div className="cat-card-shine" aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
