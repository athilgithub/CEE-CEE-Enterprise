import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import Invoice from '../components/Invoice'
import '../styles/UserDashboard.css'

const API = 'http://localhost:5000/api'

const statusColor = { 'Delivered': '#22C55E', 'In Transit': '#3B82F6', 'Shipped': '#3B82F6', 'Processing': '#F59E0B', 'Pending': '#F59E0B', 'Cancelled': '#EF4444' }
const statusSteps = ['Placed', 'Processing', 'Shipped', 'Delivered']

function getInitials(name) {
  if (!name) return 'U'
  var parts = name.trim().split(' ')
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function getProgress(status) {
  if (status === 'Pending')    return 1
  if (status === 'Processing') return 2
  if (status === 'Shipped')    return 3
  if (status === 'Delivered')  return 4
  return 1
}

export default function UserDashboard() {
  const { user, token, logout } = useAuth()
  const { cart, addToCart: ctxAddToCart, removeFromCart, cartTotal } = useCart()
  const navigate = useNavigate()

  const [activeTab, setActiveTab]   = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [showInvoice, setShowInvoice] = useState(false)
  const [quantities, setQuantities] = useState({})
  const [quoteForm, setQuoteForm]   = useState({ product: '', qty: '', unit: 'kg', notes: '', delivery: '' })
  const [quoteSent, setQuoteSent]   = useState(false)
  const [search, setSearch]         = useState('')
  const [filterCat, setFilterCat]   = useState('All')

  // Products from backend
  const [products, setProducts]           = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)

  // Real orders from backend
  const [myOrders,       setMyOrders]       = useState([])
  const [ordersLoading,  setOrdersLoading]  = useState(false)
  const [ordersError,    setOrdersError]    = useState('')

  const fetchMyOrders = async function() {
    if (!token) return
    setOrdersLoading(true)
    setOrdersError('')
    try {
      var res  = await fetch(API + '/orders/mine', { headers: { Authorization: 'Bearer ' + token } })
      var data = await res.json()
      if (data.success) {
        setMyOrders(data.orders)
      } else {
        setOrdersError(data.message || 'Failed to load orders')
      }
    } catch (err) {
      setOrdersError('Cannot connect to server')
    }
    setOrdersLoading(false)
  }

  const fetchProducts = async function() {
    setLoadingProducts(true)
    try {
      var res  = await fetch(API + '/products')
      var data = await res.json()
      if (data.success) {
        setProducts(data.products.map(function(p) {
          return {
            id:       p._id,
            name:     p.name,
            category: p.category,
            price:    p.price,           // numeric
            unit:     p.unit  || 'kg',
            image:    p.image || '📦',
            color:    p.color || '#E8D5C4',
            tag:      p.tag   || null,
          }
        }))
      }
    } catch (e) { console.error('products fetch', e) }
    setLoadingProducts(false)
  }

  useEffect(function() {
    if (activeTab === 'orders' || activeTab === 'overview' || activeTab === 'analytics') {
      fetchMyOrders()
    }
    if (activeTab === 'products') {
      fetchProducts()
    }
  }, [activeTab])

  var initials     = user ? getInitials(user.name) : 'U'
  var displayName  = user ? user.name  : 'User'
  var displayEmail = user ? user.email : ''
  var displayPhone = user ? user.phone || '' : ''
  var businessName = user ? user.businessName || '' : ''

  const addToCart = function(product) {
    var qty = quantities[product.id] || 1
    ctxAddToCart(product, qty)
  }

  const filteredProducts = products.filter(function(p) {
    return (filterCat === 'All' || p.category === filterCat) &&
           p.name.toLowerCase().includes(search.toLowerCase())
  })

  const productCategories = ['All', ...Array.from(new Set(products.map(function(p) { return p.category })))]

  const handleQuoteSubmit = function(e) {
    e.preventDefault()
    setQuoteSent(true)
    setTimeout(function() { setQuoteSent(false) }, 4000)
    setQuoteForm({ product: '', qty: '', unit: 'kg', notes: '', delivery: '' })
  }

  // Analytics derived from real orders
  var totalSpent     = myOrders.reduce(function(s, o) { return s + (o.total || 0) }, 0)
  var deliveredCount = myOrders.filter(function(o) { return o.status === 'Delivered' }).length
  var pendingCount   = myOrders.filter(function(o) { return o.status === 'Pending' || o.status === 'Processing' }).length
  var inTransitCount = myOrders.filter(function(o) { return o.status === 'Shipped' }).length

  // Product breakdown from orders
  var prodMap = {}
  myOrders.forEach(function(o) {
    if (!o.items) return
    o.items.forEach(function(item) {
      if (!prodMap[item.name]) {
        prodMap[item.name] = { name: item.name, category: item.category || '—', totalQty: 0, totalSpent: 0 }
      }
      prodMap[item.name].totalQty   += item.qty || 0
      prodMap[item.name].totalSpent += item.subtotal || 0
    })
  })
  var prodList = Object.values(prodMap).sort(function(a, b) { return b.totalQty - a.totalQty })

  // ── Analytics extras ─────────────────────────────────────────────
  var avgOrderValue  = myOrders.length > 0 ? Math.round(totalSpent / myOrders.length) : 0
  var deliveryRate   = myOrders.length > 0 ? Math.round((deliveredCount / myOrders.length) * 100) : 0
  var cancelledCount = myOrders.filter(function(o) { return o.status === 'Cancelled' }).length

  var monthlyMap = {}
  for (var mi = 5; mi >= 0; mi--) {
    var md = new Date(new Date().getFullYear(), new Date().getMonth() - mi, 1)
    var mk = md.getFullYear() + '-' + String(md.getMonth() + 1).padStart(2, '0')
    monthlyMap[mk] = { label: md.toLocaleString('en-IN', { month: 'short' }) + " '" + String(md.getFullYear()).slice(2), spent: 0, count: 0 }
  }
  myOrders.forEach(function(o) {
    var od = new Date(o.createdAt)
    var ok = od.getFullYear() + '-' + String(od.getMonth() + 1).padStart(2, '0')
    if (monthlyMap[ok]) { monthlyMap[ok].spent += o.total || 0; monthlyMap[ok].count++ }
  })
  var monthlyData     = Object.values(monthlyMap)
  var maxMonthlySpent = Math.max.apply(null, monthlyData.map(function(x) { return x.spent }))
  if (maxMonthlySpent < 1) maxMonthlySpent = 1

  var catSpendMap = {}
  myOrders.forEach(function(o) {
    if (!o.items) return
    o.items.forEach(function(item) {
      var cat = item.category || 'Other'
      if (!catSpendMap[cat]) catSpendMap[cat] = { name: cat, spent: 0, qty: 0 }
      catSpendMap[cat].spent += item.subtotal || 0
      catSpendMap[cat].qty   += item.qty || 0
    })
  })
  var catData     = Object.values(catSpendMap).sort(function(a, b) { return b.spent - a.spent })
  var maxCatSpent = catData.length > 0 ? Math.max.apply(null, catData.map(function(c) { return c.spent })) : 1
  if (maxCatSpent < 1) maxCatSpent = 1

  var statusBreakdown = [
    { label: 'Delivered',  count: deliveredCount,  color: '#22C55E' },
    { label: 'In Transit', count: inTransitCount,   color: '#3B82F6' },
    { label: 'Processing', count: pendingCount,     color: '#F59E0B' },
    { label: 'Cancelled',  count: cancelledCount,   color: '#EF4444' },
  ]
  // ─────────────────────────────────────────────────────────────────

  const navItems = [
    { key: 'overview',   icon: '🏠', label: 'Overview' },
    { key: 'orders',     icon: '📦', label: 'My Orders' },
    { key: 'analytics',  icon: '📈', label: 'My Analytics' },
    { key: 'products',   icon: '🛒', label: 'Browse & Cart' },
    { key: 'quotes',     icon: '📋', label: 'Bulk Quotes' },
    { key: 'profile',    icon: '👤', label: 'My Profile' },
  ]

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="udash">
      {/* Sidebar */}
      <aside className={`udash-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="usb-logo">
          <div className="usb-logo-icon">CC</div>
          <div>
            <div className="usb-logo-name">CEE CEE Enterprises</div>
            <div className="usb-logo-tag">Customer Portal</div>
          </div>
        </div>

        <div className="usb-profile">
          <div className="usb-avatar">{initials}</div>
          <div>
            <div className="usb-name">{displayName}</div>
            <div className="usb-email">{displayEmail}</div>
          </div>
        </div>

        <nav className="usb-nav">
          {navItems.map(item => (
            <button
              key={item.key}
              className={`usb-link ${activeTab === item.key ? 'active' : ''}`}
              onClick={() => { setActiveTab(item.key); setSidebarOpen(false) }}
            >
              <span className="usb-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.key === 'products' && cart.length > 0 && (
                <span className="cart-pill">{cart.length}</span>
              )}
            </button>
          ))}
          <Link to="/" className="usb-link usb-shop-link">
            <span className="usb-icon">🏪</span>
            <span>Visit Main Shop</span>
          </Link>
        </nav>

        <button className="usb-logout" onClick={handleLogout}>
          🚪 Sign Out
        </button>
      </aside>

      {/* Main */}
      <main className="udash-main">
        <header className="udash-header">
          <button className="udash-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
          <div className="udash-header-title">
            <h2>{navItems.find(function(n) { return n.key === activeTab }) ? navItems.find(function(n) { return n.key === activeTab }).label : ''}</h2>
            <span>Welcome back, {displayName} 👋</span>
          </div>
          <div className="udash-header-right">
            <Link to="/" className="hdr-shop-btn" title="Back to main shop">🏪 Shop</Link>
            <button className="hdr-cart-btn" onClick={function() { setActiveTab('products') }}>
              🛒 {cart.length > 0 && <span className="hdr-cart-count">{cart.length}</span>}
            </button>
            <div className="hdr-avatar">{initials}</div>
          </div>
        </header>

        <div className="udash-content">

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="section-fade">
              <div className="overview-cards">
                <div className="ov-card blue"><div className="ov-icon">📦</div><div><div className="ov-num">{myOrders.length}</div><div className="ov-label">Total Orders</div></div></div>
                <div className="ov-card green"><div className="ov-icon">✅</div><div><div className="ov-num">{deliveredCount}</div><div className="ov-label">Delivered</div></div></div>
                <div className="ov-card orange"><div className="ov-icon">🚚</div><div><div className="ov-num">{inTransitCount}</div><div className="ov-label">In Transit</div></div></div>
                <div className="ov-card gold"><div className="ov-icon">⏳</div><div><div className="ov-num">{pendingCount}</div><div className="ov-label">Pending</div></div></div>
              </div>

              <div className="ov-row">
                <div className="ov-section">
                  <div className="ov-section-head">
                    <h3>Recent Orders</h3>
                    <button onClick={() => setActiveTab('orders')}>View All →</button>
                  </div>
                  {ordersLoading && <p style={{color:'#64748B',padding:'12px'}}>Loading...</p>}
                  {!ordersLoading && myOrders.length === 0 && <p style={{color:'#94A3B8',padding:'12px'}}>No orders yet. Start shopping!</p>}
                  {!ordersLoading && myOrders.slice(0, 3).map(function(o) {
                    var itemsText = o.items ? o.items.map(function(i) { return i.name + ' x' + i.qty }).join(', ') : '—'
                    return (
                      <div key={o._id} className="ov-order-row" onClick={function() { setSelectedOrder(o); setActiveTab('orders') }}>
                        <div>
                          <div className="ov-order-id">{o.orderId}</div>
                          <div className="ov-order-items">{itemsText}</div>
                        </div>
                        <div className="ov-order-right">
                          <div className="ov-order-total">₹{(o.total || 0).toLocaleString()}</div>
                          <span className="status-pill" style={{ background: (statusColor[o.status] || '#999') + '22', color: statusColor[o.status] || '#999' }}>{o.status}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="ov-section">
                  <div className="ov-section-head"><h3>Quick Actions</h3></div>
                  <div className="quick-actions">
                    <button className="qa-btn" onClick={() => setActiveTab('products')}>🛒 Browse Products</button>
                    <button className="qa-btn" onClick={() => setActiveTab('quotes')}>📋 Request Bulk Quote</button>
                    <button className="qa-btn" onClick={() => setActiveTab('orders')}>📦 Track My Order</button>
                    <button className="qa-btn" onClick={() => setActiveTab('profile')}>👤 Update Profile</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div className="section-fade">
              {selectedOrder ? (
                <div className="order-detail">
                  <button className="back-btn" onClick={function() { setSelectedOrder(null); setShowInvoice(false) }}>← Back to Orders</button>
                  <div className="od-header">
                    <div>
                      <h3>{selectedOrder.orderId}</h3>
                      <p>Placed on {new Date(selectedOrder.createdAt).toLocaleDateString('en-IN')}</p>
                    </div>
                    <span className="status-pill lg" style={{ background: (statusColor[selectedOrder.status] || '#999') + '22', color: statusColor[selectedOrder.status] || '#999' }}>{selectedOrder.status}</span>
                  </div>

                  <div className="tracking-bar">
                    {statusSteps.map(function(step, i) {
                      var prog = getProgress(selectedOrder.status)
                      return (
                        <div key={step} className={'track-step ' + (i < prog ? 'done' : '') + ' ' + (i === prog - 1 ? 'current' : '')}>
                          <div className="track-dot"></div>
                          {i < statusSteps.length - 1 && <div className="track-line"></div>}
                          <span>{step}</span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="od-items">
                    <h4>Order Items</h4>
                    {selectedOrder.items && selectedOrder.items.map(function(item, idx) {
                      return (
                        <div key={idx} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #F1F5F9'}}>
                          <span>{item.name} × {item.qty} {item.unit}</span>
                          <strong>₹{(item.subtotal || 0).toLocaleString()}</strong>
                        </div>
                      )
                    })}
                  </div>
                  <div className="od-footer">
                    <span>Order Total</span>
                    <strong>₹{(selectedOrder.total || 0).toLocaleString()}</strong>
                  </div>
                  {selectedOrder.delivery && (
                    <div style={{marginTop:'12px',fontSize:'13px',color:'#64748B'}}>
                      📍 {selectedOrder.delivery.address}, {selectedOrder.delivery.city}, {selectedOrder.delivery.state} – {selectedOrder.delivery.pincode}
                    </div>
                  )}
                  <button
                    className="ud-invoice-btn"
                    onClick={function() { setShowInvoice(true) }}
                  >
                    🧾 Print / Download Invoice
                  </button>
                </div>
              ) : (
                <div className="orders-list">
                  {ordersLoading && <p style={{padding:'20px',color:'#64748B'}}>Loading orders...</p>}
                  {ordersError && <p style={{padding:'20px',color:'#EF4444'}}>{ordersError}</p>}
                  {!ordersLoading && myOrders.length === 0 && (
                    <div style={{textAlign:'center',padding:'60px',color:'#94A3B8'}}>
                      <div style={{fontSize:'48px',marginBottom:'12px'}}>📦</div>
                      <p>No orders yet. Start shopping!</p>
                    </div>
                  )}
                  {myOrders.map(function(o) {
                    var itemsText = o.items ? o.items.map(function(i) { return i.name + ' x' + i.qty }).join(', ') : '—'
                    return (
                      <div key={o._id} className="order-card" onClick={function() { setSelectedOrder(o) }}>
                        <div className="oc-left">
                          <div className="oc-id">{o.orderId}</div>
                          <div className="oc-date">{new Date(o.createdAt).toLocaleDateString('en-IN')}</div>
                          <div className="oc-items">{itemsText}</div>
                        </div>
                        <div className="oc-right">
                          <div className="oc-total">₹{(o.total || 0).toLocaleString()}</div>
                          <span className="status-pill" style={{ background: (statusColor[o.status] || '#999') + '22', color: statusColor[o.status] || '#999' }}>{o.status}</span>
                          <button className="oc-track-btn">Track →</button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="section-fade">
              {ordersLoading && (
                <div style={{ textAlign: 'center', padding: '60px', color: '#64748B' }}>
                  <div style={{ fontSize: '36px', marginBottom: '12px' }}>📊</div>
                  <p>Loading your analytics...</p>
                </div>
              )}
              {!ordersLoading && (
                <>
                  {/* KPI Cards */}
                  <div className="overview-cards">
                    <div className="ov-card blue">
                      <div className="ov-icon">📦</div>
                      <div><div className="ov-num">{myOrders.length}</div><div className="ov-label">Total Orders</div></div>
                    </div>
                    <div className="ov-card green">
                      <div className="ov-icon">💰</div>
                      <div><div className="ov-num">₹{totalSpent.toLocaleString('en-IN')}</div><div className="ov-label">Total Spent</div></div>
                    </div>
                    <div className="ov-card orange">
                      <div className="ov-icon">📊</div>
                      <div><div className="ov-num">₹{avgOrderValue.toLocaleString('en-IN')}</div><div className="ov-label">Avg Order Value</div></div>
                    </div>
                    <div className="ov-card gold">
                      <div className="ov-icon">🏆</div>
                      <div><div className="ov-num">{deliveryRate}%</div><div className="ov-label">Delivery Success</div></div>
                    </div>
                  </div>

                  {/* Charts Row */}
                  <div className="analytics-row">

                    {/* Monthly Spending Bar Chart */}
                    <div className="analytics-panel">
                      <div className="ap-head">
                        <h3>Monthly Spending</h3>
                        <span className="ap-sub">Last 6 months</span>
                      </div>
                      {myOrders.length === 0
                        ? <div className="an-empty">📭 No order data yet</div>
                        : (
                          <div className="bar-chart">
                            {monthlyData.map(function(d, i) {
                              var barH = Math.max(Math.round((d.spent / maxMonthlySpent) * 150), d.spent > 0 ? 6 : 0)
                              return (
                                <div key={i} className="bar-col">
                                  <div className="bar-amount">
                                    {d.spent > 0 ? '₹' + (d.spent >= 1000 ? Math.round(d.spent / 1000) + 'k' : d.spent) : ''}
                                  </div>
                                  <div className="bar-wrap">
                                    <div className="bar-fill" style={{ height: barH + 'px' }}>
                                      {d.count > 0 && (
                                        <span className="bar-tooltip">
                                          ₹{d.spent.toLocaleString('en-IN')}<br />{d.count} order{d.count !== 1 ? 's' : ''}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <div className="bar-label">{d.label}</div>
                                </div>
                              )
                            })}
                          </div>
                        )
                      }
                    </div>

                    {/* Order Status Breakdown */}
                    <div className="analytics-panel">
                      <div className="ap-head">
                        <h3>Order Status</h3>
                        <span className="ap-sub">{myOrders.length} total</span>
                      </div>
                      {myOrders.length === 0
                        ? <div className="an-empty">📭 No order data yet</div>
                        : (
                          <div className="status-breakdown">
                            {statusBreakdown.map(function(s, i) {
                              var pct = myOrders.length > 0 ? Math.round((s.count / myOrders.length) * 100) : 0
                              return (
                                <div key={i} className="sb-row">
                                  <div className="sb-meta">
                                    <span className="sb-dot" style={{ background: s.color }}></span>
                                    <span className="sb-label">{s.label}</span>
                                    <span className="sb-count">{s.count}</span>
                                  </div>
                                  <div className="sb-bar-bg">
                                    <div className="sb-bar-fill" style={{ width: pct + '%', background: s.color }}></div>
                                  </div>
                                  <span className="sb-pct">{pct}%</span>
                                </div>
                              )
                            })}
                          </div>
                        )
                      }
                    </div>
                  </div>

                  {/* Category Spending */}
                  {catData.length > 0 && (
                    <div className="analytics-panel" style={{ marginTop: '20px' }}>
                      <div className="ap-head">
                        <h3>Spending by Category</h3>
                        <span className="ap-sub">All time</span>
                      </div>
                      <div className="cat-breakdown">
                        {catData.map(function(c, i) {
                          var pct  = totalSpent > 0 ? Math.round((c.spent / totalSpent) * 100) : 0
                          var barW = Math.max(Math.round((c.spent / maxCatSpent) * 100), 2)
                          var cols = ['#3B82F6', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316']
                          return (
                            <div key={i} className="cb-row">
                              <div className="cb-name">{c.name}</div>
                              <div className="cb-bar-bg">
                                <div className="cb-bar-fill" style={{ width: barW + '%', background: cols[i % cols.length] }}></div>
                              </div>
                              <div className="cb-stats">
                                <span className="cb-amount">₹{c.spent.toLocaleString('en-IN')}</span>
                                <span className="cb-pct">{pct}%</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Order History Table */}
                  <div className="analytics-panel" style={{ marginTop: '20px' }}>
                    <div className="ap-head">
                      <h3>Order History</h3>
                      <button className="ap-view-btn" onClick={function() { setActiveTab('orders') }}>View Details →</button>
                    </div>
                    {myOrders.length === 0
                      ? <div className="an-empty">📭 No orders yet. Start shopping!</div>
                      : (
                        <div style={{ overflowX: 'auto' }}>
                          <table className="an-table">
                            <thead>
                              <tr>
                                <th>Order ID</th>
                                <th>Date</th>
                                <th>Items</th>
                                <th>Payment</th>
                                <th style={{ textAlign: 'right' }}>Total</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {myOrders.map(function(o) {
                                var payMethod = o.payment && o.payment.method ? o.payment.method : '—'
                                var itemCount = o.items ? o.items.length : 0
                                return (
                                  <tr key={o._id} onClick={function() { setSelectedOrder(o); setActiveTab('orders') }}>
                                    <td style={{ fontWeight: 700, color: '#1E3A8A' }}>{o.orderId}</td>
                                    <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                                    <td>{itemCount} item{itemCount !== 1 ? 's' : ''}</td>
                                    <td style={{ textTransform: 'capitalize' }}>{payMethod}</td>
                                    <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{(o.total || 0).toLocaleString('en-IN')}</td>
                                    <td>
                                      <span className="status-pill" style={{ background: (statusColor[o.status] || '#999') + '22', color: statusColor[o.status] || '#999' }}>{o.status}</span>
                                    </td>
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      )
                    }
                  </div>

                  {/* Top Products */}
                  {prodList.length > 0 && (
                    <div className="analytics-panel" style={{ marginTop: '20px' }}>
                      <div className="ap-head">
                        <h3>Most Ordered Products</h3>
                        <span className="ap-sub">By total quantity</span>
                      </div>
                      <div className="top-products">
                        {prodList.map(function(p, i) {
                          var maxQty = prodList[0].totalQty || 1
                          var barW   = Math.max(Math.round((p.totalQty / maxQty) * 100), 3)
                          var medals = ['🥇', '🥈', '🥉']
                          return (
                            <div key={i} className="tp-row">
                              <span className="tp-rank">{medals[i] || '#' + (i + 1)}</span>
                              <div className="tp-info">
                                <div className="tp-name">{p.name}</div>
                                <div className="tp-cat">{p.category}</div>
                              </div>
                              <div className="tp-bar-bg">
                                <div className="tp-bar-fill" style={{ width: barW + '%' }}></div>
                              </div>
                              <div className="tp-stats">
                                <div className="tp-qty">{p.totalQty} units</div>
                                <div className="tp-spent">₹{p.totalSpent.toLocaleString('en-IN')}</div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* PRODUCTS & CART */}
          {activeTab === 'products' && (
            <div className="section-fade products-layout">
              <div className="products-main">
                <div className="prod-filters">
                  <input className="prod-search" type="text" placeholder="🔍 Search products..." value={search} onChange={e => setSearch(e.target.value)} />
                  <div className="cat-filters">
                    {productCategories.map(c => (
                      <button key={c} className={filterCat === c ? 'active' : ''} onClick={() => setFilterCat(c)}>{c}</button>
                    ))}
                  </div>
                </div>

                {loadingProducts && (
                  <div style={{textAlign:'center',padding:'40px',color:'#64748B'}}>
                    <div style={{fontSize:'24px',marginBottom:'8px'}}>⏳</div>
                    <p>Loading products...</p>
                  </div>
                )}

                {!loadingProducts && products.length === 0 && (
                  <div style={{textAlign:'center',padding:'60px',color:'#94A3B8'}}>
                    <div style={{fontSize:'48px',marginBottom:'12px'}}>📦</div>
                    <p style={{fontWeight:600,fontSize:'16px',color:'#475569'}}>No products available yet</p>
                    <p style={{fontSize:'13px',marginTop:'8px'}}>The admin will add products soon.</p>
                  </div>
                )}

                {!loadingProducts && products.length > 0 && (
                <div className="prod-grid">
                  {filteredProducts.map(p => (
                    <div key={p.id} className="prod-card">
                      <div className="prod-img">{p.image}</div>
                      <div className="prod-info">
                        <div className="prod-cat">{p.category}</div>
                        <h4>{p.name}</h4>
                        <div className="prod-actions">
                          <input
                            type="number"
                            min="1"
                            className="qty-input"
                            value={quantities[p.id] || 1}
                            onChange={e => setQuantities(q => ({ ...q, [p.id]: parseInt(e.target.value) || 1 }))}
                          />
                          <button className="add-cart-btn" onClick={() => addToCart(p)}>Add to Cart</button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {filteredProducts.length === 0 && (
                    <div style={{gridColumn:'1/-1',textAlign:'center',padding:'40px',color:'#94A3B8'}}>No products match your search.</div>
                  )}
                </div>
                )}
              </div>

              <div className="cart-panel">
                <h3>🛒 Cart {cart.length > 0 && <span className="cart-count-badge">{cart.length}</span>}</h3>
                {cart.length === 0 ? (
                  <div className="cart-empty">
                    <p>🛒</p>
                    <p>Your cart is empty</p>
                  </div>
                ) : (
                  <>
                    <div className="cart-items">
                      {cart.map(item => (
                        <div key={item.id} className="cart-item">
                          <span className="ci-emoji">{item.image}</span>
                          <div className="ci-info">
                            <div className="ci-name">{item.name}</div>
                            <div className="ci-qty">{item.qty} {item.unit || 'units'}</div>
                          </div>
                          <button className="ci-remove" onClick={() => removeFromCart(item.id)}>✕</button>
                        </div>
                      ))}
                    </div>
                    <div className="cart-footer">
                      <button className="checkout-btn" onClick={() => navigate('/cart')}>Place Order →</button>
                      <button className="quote-from-cart" onClick={() => setActiveTab('quotes')}>Request Bulk Quote</button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* BULK QUOTES */}
          {activeTab === 'quotes' && (
            <div className="section-fade quotes-layout">
              <div className="quote-form-wrap">
                <h3>Request a Bulk Quote</h3>
                <p>Fill in the details below and we'll get back to you within 24 hours.</p>
                {quoteSent && (
                  <div className="quote-success">
                    ✅ Quote request sent! Our team will contact you within 24 hours.
                  </div>
                )}
                <form className="quote-form" onSubmit={handleQuoteSubmit}>
                  <div className="qf-row">
                    <div className="qf-group">
                      <label>Product Name</label>
                      <input type="text" placeholder="e.g. Basmati Rice" value={quoteForm.product} onChange={e => setQuoteForm(f => ({ ...f, product: e.target.value }))} required />
                    </div>
                    <div className="qf-group">
                      <label>Quantity</label>
                      <div className="qty-unit-row">
                        <input type="number" placeholder="Qty" value={quoteForm.qty} onChange={e => setQuoteForm(f => ({ ...f, qty: e.target.value }))} required />
                        <select value={quoteForm.unit} onChange={e => setQuoteForm(f => ({ ...f, unit: e.target.value }))}>
                          <option>kg</option>
                          <option>ton</option>
                          <option>nos</option>
                          <option>can</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="qf-group">
                    <label>Required Delivery Date</label>
                    <input type="date" value={quoteForm.delivery} onChange={e => setQuoteForm(f => ({ ...f, delivery: e.target.value }))} />
                  </div>
                  <div className="qf-group">
                    <label>Additional Notes</label>
                    <textarea rows="4" placeholder="Any specific requirements, packaging preferences, etc." value={quoteForm.notes} onChange={e => setQuoteForm(f => ({ ...f, notes: e.target.value }))}></textarea>
                  </div>
                  <button type="submit" className="quote-submit-btn">Submit Quote Request →</button>
                </form>
              </div>

              <div className="quote-history">
                <h3>Past Requests</h3>
                {[
                  { id: 'QT-031', product: 'Basmati Rice 500kg', date: '20 Feb 2026', status: 'Approved', price: '₹22,000' },
                  { id: 'QT-028', product: 'Sunflower Oil × 20 cans', date: '10 Feb 2026', status: 'Pending', price: '—' },
                  { id: 'QT-024', product: 'Toor Dal 200kg', date: '2 Feb 2026', status: 'Approved', price: '₹16,000' },
                ].map(q => (
                  <div key={q.id} className="quote-row">
                    <div>
                      <div className="qr-id">{q.id}</div>
                      <div className="qr-product">{q.product}</div>
                      <div className="qr-date">{q.date}</div>
                    </div>
                    <div className="qr-right">
                      <div className="qr-price">{q.price}</div>
                      <span className={`status-pill ${q.status === 'Approved' ? 'green' : 'amber'}`}>{q.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PROFILE */}
          {activeTab === 'profile' && (
            <div className="section-fade profile-layout">
              <div className="profile-card">
                <div className="profile-avatar-large">{initials}</div>
                <div className="profile-info-form">
                  <h3>Personal Information</h3>
                  <div className="pf-row">
                    <div className="pf-group"><label>Full Name</label><input defaultValue={displayName} /></div>
                    <div className="pf-group"><label>Email</label><input defaultValue={displayEmail} /></div>
                  </div>
                  <div className="pf-row">
                    <div className="pf-group"><label>Phone</label><input defaultValue={displayPhone} /></div>
                    <div className="pf-group"><label>Business Name</label><input defaultValue={businessName} /></div>
                  </div>
                  <div className="pf-group full"><label>Role</label><input defaultValue={user ? user.role : ''} readOnly /></div>
                  <button className="save-profile-btn">Save Changes</button>
                </div>
              </div>

              <div className="addresses-card">
                <div className="addr-head">
                  <h3>Delivery Addresses</h3>
                  <button className="add-addr-btn">+ Add New</button>
                </div>
                {[
                  { label: 'Home', addr: '42, Market Street, Bangalore, Karnataka 560001', default: true },
                  { label: 'Warehouse', addr: '18, Industrial Area, Peenya, Bangalore 560058', default: false },
                ].map((a, i) => (
                  <div key={i} className="addr-card">
                    <div className="addr-label-row">
                      <span className="addr-label">{a.label}</span>
                      {a.default && <span className="addr-default">Default</span>}
                    </div>
                    <p>{a.addr}</p>
                    <div className="addr-actions">
                      <button>Edit</button>
                      {!a.default && <button>Set Default</button>}
                      {!a.default && <button className="addr-del">Delete</button>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>
      {sidebarOpen && <div className="udash-overlay" onClick={() => setSidebarOpen(false)} />}
      {showInvoice && selectedOrder && (
        <Invoice order={selectedOrder} onClose={function() { setShowInvoice(false) }} />
      )}
    </div>
  )
}
