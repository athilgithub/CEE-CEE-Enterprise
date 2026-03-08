import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import { useAuth } from '../context/AuthContext'
import '../styles/AdminDashboard.css'

const API = 'http://localhost:5000/api'

/* ---------- mock data ---------- */
const salesData = [
  { month: 'Jan', revenue: 42000, orders: 38 },
  { month: 'Feb', revenue: 55000, orders: 51 },
  { month: 'Mar', revenue: 48000, orders: 44 },
  { month: 'Apr', revenue: 63000, orders: 59 },
  { month: 'May', revenue: 71000, orders: 67 },
  { month: 'Jun', revenue: 68000, orders: 62 },
]

const catData = [
  { name: 'Grains', value: 35 },
  { name: 'Dairy', value: 22 },
  { name: 'Spices', value: 18 },
  { name: 'Pulses', value: 15 },
  { name: 'Oils', value: 10 },
]

const PIE_COLORS = ['#1E3A5F','#D4780A','#22C55E','#3B82F6','#F5C842']

const BLANK_PRODUCT = { name: '', category: 'Rice & Grains', price: '', stock: '', unit: '', status: 'Active', image: '📦', tag: '' }

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { token } = useAuth()
  const [activeTab, setActiveTab]     = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Analytics state
  const [analytics, setAnalytics]     = useState(null)
  const [analyticsLoading, setAnalyticsLoading] = useState(false)
  const [analyticsError,   setAnalyticsError]   = useState('')

  const fetchAnalytics = async () => {
    if (!token) return
    setAnalyticsLoading(true)
    setAnalyticsError('')
    try {
      const res  = await fetch(`${API}/orders/analytics`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (data.success) setAnalytics(data.analytics)
      else setAnalyticsError(data.message || 'Failed to load analytics')
    } catch {
      setAnalyticsError('Cannot connect to server.')
    }
    setAnalyticsLoading(false)
  }

  // Products state (live from backend)
  const [products,        setProducts]        = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [productError,    setProductError]    = useState('')
  const [showModal, setShowModal]       = useState(false)
  const [editProduct, setEditProduct]   = useState(null)
  const [form, setForm]                 = useState(BLANK_PRODUCT)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const fetchProducts = async () => {
    if (!token) return
    setLoadingProducts(true)
    setProductError('')
    try {
      const res  = await fetch(API + '/products/all', { headers: { Authorization: 'Bearer ' + token } })
      const data = await res.json()
      if (data.success) setProducts(data.products)
      else setProductError(data.message || 'Failed to load products')
    } catch (e) { setProductError('Cannot connect to server.'); console.error('products fetch', e) }
    setLoadingProducts(false)
  }

  // Real orders from backend
  const [orders,       setOrders]       = useState([])
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [ordersError,  setOrdersError]  = useState('')
  const [orderFilter,  setOrderFilter]  = useState('All')
  const [updatingOrder, setUpdatingOrder] = useState(null)
  const [viewItemsOrder, setViewItemsOrder] = useState(null)

  const fetchOrders = async () => {
    if (!token) { setOrdersError('Not authenticated. Please log in again.'); return }
    setLoadingOrders(true)
    setOrdersError('')
    try {
      const res  = await fetch(API + '/orders', { headers: { Authorization: 'Bearer ' + token } })
      const data = await res.json()
      if (data.success) {
        setOrders(data.orders)
      } else {
        setOrdersError(data.message || 'Failed to load orders.')
      }
    } catch (e) {
      console.error('orders fetch', e)
      setOrdersError('Cannot connect to server. Make sure the backend is running.')
    }
    setLoadingOrders(false)
  }

  async function updateOrderStatus(orderId, newStatus) {
    setUpdatingOrder(orderId)
    try {
      const res = await fetch(API + '/orders/' + orderId + '/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ status: newStatus })
      })
      const data = await res.json()
      if (data.success) {
        setOrders(function(prev) {
          return prev.map(function(o) {
            if (o._id === orderId) { return data.order }
            return o
          })
        })
      }
    } catch (e) { console.error('update order', e) }
    setUpdatingOrder(null)
  }

  // Real customers (registered users) from backend
  const [customers,       setCustomers]       = useState([])
  const [loadingCustomers, setLoadingCustomers] = useState(false)
  const [custSearch, setCustSearch] = useState('')

  const fetchCustomers = async () => {
    if (!token) return
    setLoadingCustomers(true)
    try {
      const res  = await fetch(API + '/auth/users', { headers: { Authorization: 'Bearer ' + token } })
      const data = await res.json()
      if (data.success) setCustomers(data.users)
    } catch (e) { console.error('customers fetch', e) }
    setLoadingCustomers(false)
  }

  useEffect(function() {
    if (activeTab === 'orders')    fetchOrders()
    if (activeTab === 'customers') fetchCustomers()
    if (activeTab === 'overview')  fetchAnalytics()
    if (activeTab === 'products')  fetchProducts()
  }, [activeTab, token])

  /* ---- product CRUD ---- */
  function openAdd() { setEditProduct(null); setForm(BLANK_PRODUCT); setShowModal(true) }

  function openEdit(prod) {
    setEditProduct(prod)
    setForm({ name: prod.name, category: prod.category, price: prod.price, stock: prod.stock, unit: prod.unit, status: prod.status, image: prod.image || '📦', tag: prod.tag || '' })
    setShowModal(true)
  }

  async function saveProduct() {
    if (!form.name.trim() || !form.price || !form.stock) return
    try {
      if (editProduct) {
        const res  = await fetch(API + '/products/' + editProduct._id, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ ...form, price: +form.price, stock: +form.stock }),
        })
        const data = await res.json()
        if (data.success) setProducts(p => p.map(x => x._id === editProduct._id ? data.product : x))
      } else {
        const res  = await fetch(API + '/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ ...form, price: +form.price, stock: +form.stock }),
        })
        const data = await res.json()
        if (data.success) setProducts(p => [data.product, ...p])
      }
    } catch (e) { console.error('save product', e) }
    setShowModal(false)
  }

  async function deleteProduct(id) {
    try {
      await fetch(API + '/products/' + id, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + token },
      })
      setProducts(p => p.filter(x => x._id !== id))
    } catch (e) { console.error('delete product', e) }
    setDeleteConfirm(null)
  }

  /* ---- helpers ---- */
  const statPill = status => {
    const map = { Active: 'green', 'Low Stock': 'amber', 'Out of Stock': 'red', Delivered: 'green', Processing: 'blue', Shipped: 'purple', Pending: 'amber' }
    return <span className={`adm-pill ${map[status] || 'gray'}`}>{status}</span>
  }

  var filteredOrders = orderFilter === 'All' ? orders : orders.filter(function(o) { return o.status === orderFilter })
  var filteredCustomers = customers.filter(function(c) {
    var q = custSearch.toLowerCase()
    return c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
  })

  function renderAnalytics() {
    if (!analytics) return null

    var a = analytics
    var PIE_COLORS = ['#2563EB', '#F97316', '#10B981', '#EF4444', '#8B5CF6']

    // totalOrders and totalRevenue are plain numbers from backend
    var totalOrders  = a.totalOrders  || 0
    var totalRevenue = a.totalRevenue || 0

    // statusBreakdown is array of { _id: 'Pending', count: 3 }
    var statusBreakdown = a.statusBreakdown || []
    var pendingCount = 0
    for (var si = 0; si < statusBreakdown.length; si++) {
      if (statusBreakdown[si]._id === 'Pending') { pendingCount = statusBreakdown[si].count }
    }

    // paymentMethods is array of { method: 'razorpay', count: 2, revenue: 5000 }
    var paymentMethods = a.paymentMethods || []
    var razorpayRev = 0
    for (var pi = 0; pi < paymentMethods.length; pi++) {
      if (paymentMethods[pi].method === 'razorpay') { razorpayRev = paymentMethods[pi].revenue || 0 }
    }

    // monthlyRevenue is array of { month: '2026-03', revenue: 5000, orders: 4 }
    var monthlyForChart = a.monthlyRevenue || []

    // statusForPie from statusBreakdown
    var statusForPie = []
    for (var sp = 0; sp < statusBreakdown.length; sp++) {
      statusForPie.push({ name: statusBreakdown[sp]._id, value: statusBreakdown[sp].count })
    }

    var topProducts  = a.topProducts  || []
    var recentOrders = a.recentOrders || []

    return (
      <>
        {/* Stat Cards */}
        <div className="adm-overview-grid">
          <div className="adm-stat-card">
            <div className="adm-stat-icon" style={{background:'#EFF6FF'}}>📦</div>
            <div>
              <p className="adm-stat-label">Total Orders</p>
              <h2 className="adm-stat-value">{totalOrders}</h2>
            </div>
          </div>
          <div className="adm-stat-card">
            <div className="adm-stat-icon" style={{background:'#FFF7ED'}}>₹</div>
            <div>
              <p className="adm-stat-label">Total Revenue</p>
              <h2 className="adm-stat-value">₹{totalRevenue.toLocaleString()}</h2>
            </div>
          </div>
          <div className="adm-stat-card">
            <div className="adm-stat-icon" style={{background:'#FEF9C3'}}>⏳</div>
            <div>
              <p className="adm-stat-label">Pending Orders</p>
              <h2 className="adm-stat-value">{pendingCount}</h2>
            </div>
          </div>
          <div className="adm-stat-card">
            <div className="adm-stat-icon" style={{background:'#F0FDF4'}}>💳</div>
            <div>
              <p className="adm-stat-label">Razorpay Revenue</p>
              <h2 className="adm-stat-value">₹{razorpayRev.toLocaleString()}</h2>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="analytics-charts-row">
          <div className="analytics-chart-card">
            <h4>Monthly Revenue (₹)</h4>
            {monthlyForChart.length === 0 ? (
              <p className="analytics-empty-mini">No monthly data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={monthlyForChart} margin={{top:8,right:16,left:0,bottom:0}}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{fontSize:11}} />
                  <YAxis tick={{fontSize:11}} />
                  <Tooltip formatter={function(v) { return '₹' + v.toLocaleString() }} />
                  <Bar dataKey="revenue" fill="#2563EB" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="analytics-chart-card">
            <h4>Order Status Breakdown</h4>
            {statusForPie.length === 0 ? (
              <p className="analytics-empty-mini">No orders yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={statusForPie} dataKey="value" nameKey="name"
                    cx="50%" cy="50%" outerRadius={80}
                    label={function(entry) { return entry.name + ': ' + entry.value }}>
                    {statusForPie.map(function(entry, i) {
                      return <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    })}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Top Products + Payment Methods */}
        <div className="analytics-tables-row">
          <div className="analytics-table-card">
            <h4>Top 5 Products by Quantity Sold</h4>
            <table className="adm-table">
              <thead>
                <tr><th>#</th><th>Product</th><th>Category</th><th>Qty Sold</th><th>Revenue</th></tr>
              </thead>
              <tbody>
                {topProducts.map(function(p, i) {
                  return (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{p._id}</td>
                      <td>{p.category || '—'}</td>
                      <td>{p.totalQty}</td>
                      <td>₹{(p.totalRevenue || 0).toLocaleString()}</td>
                    </tr>
                  )
                })}
                {topProducts.length === 0 && (
                  <tr><td colSpan={5} style={{textAlign:'center',color:'#94A3B8'}}>No products sold yet</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="analytics-table-card">
            <h4>Payment Methods Breakdown</h4>
            <table className="adm-table">
              <thead>
                <tr><th>Method</th><th>Orders</th><th>Revenue</th></tr>
              </thead>
              <tbody>
                {paymentMethods.map(function(pm, i) {
                  return (
                    <tr key={i}>
                      <td style={{textTransform:'capitalize'}}>{pm.method || 'Unknown'}</td>
                      <td>{pm.count}</td>
                      <td>₹{(pm.revenue || 0).toLocaleString()}</td>
                    </tr>
                  )
                })}
                {paymentMethods.length === 0 && (
                  <tr><td colSpan={3} style={{textAlign:'center',color:'#94A3B8'}}>No payments yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="analytics-table-card" style={{marginTop:'24px'}}>
          <h4>Recent 10 Orders</h4>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr><th>Order ID</th><th>Customer</th><th>Phone</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th></tr>
              </thead>
              <tbody>
                {recentOrders.map(function(o) {
                  var custName    = o.customer && o.customer.name   ? o.customer.name   : '—'
                  var custPhone   = o.customer && o.customer.phone  ? o.customer.phone  : '—'
                  var itemsCount  = o.items ? o.items.length : 0
                  var payMethod   = o.payment && o.payment.method   ? o.payment.method  : '—'
                  return (
                    <tr key={o._id}>
                      <td className="tb-id">{o.orderId}</td>
                      <td className="tb-name">{custName}</td>
                      <td>{custPhone}</td>
                      <td>{itemsCount}</td>
                      <td>₹{(o.total || 0).toLocaleString()}</td>
                      <td style={{textTransform:'capitalize'}}>{payMethod}</td>
                      <td>{statPill(o.status)}</td>
                      <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                    </tr>
                  )
                })}
                {recentOrders.length === 0 && (
                  <tr><td colSpan={8} style={{textAlign:'center',color:'#94A3B8'}}>No recent orders</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </>
    )
  }

  const tabs = [
    { id: 'overview',   icon: '📊', label: 'Overview' },
    { id: 'analytics',  icon: '📈', label: 'Analytics' },
    { id: 'products',   icon: '📦', label: 'Products' },
    { id: 'orders',     icon: '🛒', label: 'Orders' },
    { id: 'customers',  icon: '👥', label: 'Customers' },
  ]

  /* ======== render ======== */
  return (
    <div className="adash">
      {sidebarOpen && <div className="adash-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* SIDEBAR */}
      <aside className={`adash-sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="asb-logo">
          <div className="asb-logo-icon">GW<br /><span>Admin</span></div>
          <div>
            <div className="asb-logo-name">GroceryWholesale</div>
            <div className="asb-logo-tag">Admin Portal</div>
          </div>
        </div>

        <div className="asb-admin-profile">
          <div className="asb-admin-avatar">AD</div>
          <div>
            <div className="asb-admin-name">Admin User</div>
            <div className="asb-admin-role">Super Administrator</div>
          </div>
        </div>

        <nav className="asb-nav">
          {tabs.map(t => (
            <button key={t.id} className={`asb-link${activeTab === t.id ? ' active' : ''}`} onClick={() => { setActiveTab(t.id); setSidebarOpen(false) }}>
              <span className="asb-icon">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>

        <button className="asb-logout" onClick={() => navigate('/login')}>🚪 Logout</button>
      </aside>

      {/* MAIN */}
      <main className="adash-main">
        {/* Header */}
        <header className="adash-header">
          <button className="adash-menu-btn" onClick={() => setSidebarOpen(s => !s)}>☰</button>
          <div className="adash-header-title">
            <h2>{tabs.find(t => t.id === activeTab)?.label}</h2>
            <span>GroceryWholesale Admin Panel</span>
          </div>
          <div className="adash-header-right">
            <button className="adm-notif-btn">🔔 <span className="notif-badge">3</span></button>
            <div className="adm-avatar">AD</div>
          </div>
        </header>

        <div className="adash-content">

          {/* ===== OVERVIEW ===== */}
          {activeTab === 'overview' && (
            <div className="section-fade">
              {/* Stats cards — live from analytics */}
              {analyticsLoading && <div className="analytics-loading"><div className="analytics-spinner"></div><p>Loading…</p></div>}
              {!analyticsLoading && (
                <>
                  <div className="adm-stat-cards">
                    <div className="adm-stat-card gold">
                      <div className="asc-icon">💰</div>
                      <div>
                        <div className="asc-value">₹{analytics ? (analytics.totalRevenue || 0).toLocaleString() : '—'}</div>
                        <div className="asc-label">Total Revenue</div>
                        <div className="asc-sub">All time</div>
                      </div>
                    </div>
                    <div className="adm-stat-card blue">
                      <div className="asc-icon">🛒</div>
                      <div>
                        <div className="asc-value">{analytics ? analytics.totalOrders || 0 : '—'}</div>
                        <div className="asc-label">Total Orders</div>
                        <div className="asc-sub">
                          {analytics && analytics.statusBreakdown
                            ? (function() {
                                var pending = 0
                                for (var i = 0; i < analytics.statusBreakdown.length; i++) {
                                  if (analytics.statusBreakdown[i]._id === 'Pending') { pending = analytics.statusBreakdown[i].count }
                                }
                                return pending + ' pending'
                              })()
                            : '—'
                          }
                        </div>
                      </div>
                    </div>
                    <div className="adm-stat-card orange">
                      <div className="asc-icon">📦</div>
                      <div>
                        <div className="asc-value">{products.length}</div>
                        <div className="asc-label">Products</div>
                        <div className="asc-sub">{products.filter(function(p) { return p.status === 'Out of Stock' }).length} out of stock</div>
                      </div>
                    </div>
                    <div className="adm-stat-card green">
                      <div className="asc-icon">👥</div>
                      <div>
                        <div className="asc-value">{customers.length > 0 ? customers.length : '—'}</div>
                        <div className="asc-label">Customers</div>
                        <div className="asc-sub">Registered users</div>
                      </div>
                    </div>
                  </div>

                  {/* Charts row — real monthly data */}
                  <div className="adm-charts-row">
                    <div className="adm-chart-card">
                      <div className="acc-head"><h3>Monthly Revenue</h3></div>
                      {analytics && analytics.monthlyRevenue && analytics.monthlyRevenue.length > 0 ? (
                        <ResponsiveContainer width="100%" height={220}>
                          <BarChart data={analytics.monthlyRevenue}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F0EAE0" />
                            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip formatter={function(v) { return '₹' + v.toLocaleString() }} />
                            <Bar dataKey="revenue" fill="#D4780A" radius={[4,4,0,0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div style={{textAlign:'center',padding:'40px',color:'#94A3B8'}}>No monthly data yet</div>
                      )}
                    </div>

                    <div className="adm-chart-card">
                      <div className="acc-head"><h3>Orders per Month</h3></div>
                      {analytics && analytics.monthlyRevenue && analytics.monthlyRevenue.length > 0 ? (
                        <ResponsiveContainer width="100%" height={220}>
                          <LineChart data={analytics.monthlyRevenue}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F0EAE0" />
                            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Line type="monotone" dataKey="orders" stroke="#1E3A5F" strokeWidth={2.5} dot={{ r: 4 }} />
                          </LineChart>
                        </ResponsiveContainer>
                      ) : (
                        <div style={{textAlign:'center',padding:'40px',color:'#94A3B8'}}>No order trend data yet</div>
                      )}
                    </div>
                  </div>

                  {/* Status pie + recent orders */}
                  <div className="adm-bottom-row">
                    <div className="adm-chart-card adm-pie-card">
                      <div className="acc-head"><h3>Order Status</h3></div>
                      {analytics && analytics.statusBreakdown && analytics.statusBreakdown.length > 0 ? (
                        <ResponsiveContainer width="100%" height={200}>
                          <PieChart>
                            <Pie
                              data={analytics.statusBreakdown.map(function(s) { return { name: s._id, value: s.count } })}
                              cx="50%" cy="50%" outerRadius={75} dataKey="value"
                              label={function(entry) { return entry.name + ' ' + entry.value }}
                              labelLine={false} fontSize={11}>
                              {analytics.statusBreakdown.map(function(s, i) {
                                return <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                              })}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div style={{textAlign:'center',padding:'40px',color:'#94A3B8'}}>No order data yet</div>
                      )}
                    </div>

                    <div className="adm-chart-card adm-recent-orders">
                      <div className="acc-head">
                        <h3>Recent Orders</h3>
                        <button onClick={function() { setActiveTab('orders') }}>View All →</button>
                      </div>
                      {analytics && analytics.recentOrders && analytics.recentOrders.length > 0
                        ? analytics.recentOrders.slice(0, 4).map(function(o) {
                            var custName = o.customer && o.customer.name ? o.customer.name : 'Unknown'
                            return (
                              <div key={o._id} className="adm-recent-row">
                                <div>
                                  <div className="arr-id">{o.orderId}</div>
                                  <div className="arr-customer">{custName}</div>
                                </div>
                                <div className="arr-right">
                                  <div className="arr-total">₹{(o.total || 0).toLocaleString()}</div>
                                  {statPill(o.status)}
                                </div>
                              </div>
                            )
                          })
                        : <div style={{textAlign:'center',padding:'20px',color:'#94A3B8'}}>No orders yet</div>
                      }
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ===== PRODUCTS ===== */}
          {activeTab === 'products' && (
            <div className="section-fade">
              <div className="adm-table-header">
                <div>
                  <h3>{products.length} Products</h3>
                  <p>Manage your product catalogue</p>
                </div>
                <button className="adm-add-btn" onClick={openAdd}>+ Add Product</button>
              </div>

              {loadingProducts && <div className="analytics-loading"><div className="analytics-spinner"></div><p>Loading products…</p></div>}
              {productError && !loadingProducts && <div className="analytics-error">{productError}</div>}

              {!loadingProducts && (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Image</th><th>Product Name</th><th>Category</th>
                      <th>Price</th><th>Stock</th><th>Unit</th><th>Tag</th><th>Status</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p._id}>
                        <td style={{fontSize:'22px',textAlign:'center'}}>{p.image || '📦'}</td>
                        <td className="tb-name">{p.name}</td>
                        <td>{p.category}</td>
                        <td className="tb-num">₹{p.price}</td>
                        <td className="tb-num">{p.stock}</td>
                        <td>{p.unit}</td>
                        <td>{p.tag ? <span className="adm-tag-pill">{p.tag}</span> : '—'}</td>
                        <td>{statPill(p.status)}</td>
                        <td>
                          <div className="tb-actions">
                            <button className="tb-edit" onClick={() => openEdit(p)}>✏️ Edit</button>
                            <button className="tb-del" onClick={() => setDeleteConfirm(p._id)}>🗑 Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {products.length === 0 && (
                      <tr><td colSpan={9} style={{textAlign:'center',color:'#94A3B8',padding:'30px'}}>No products yet. Click “+ Add Product” to create one.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              )}

              {/* Add/Edit Modal */}
              {showModal && (
                <div className="adm-modal-overlay" onClick={() => setShowModal(false)}>
                  <div className="adm-modal" onClick={e => e.stopPropagation()}>
                    <div className="modal-head">
                      <h3>{editProduct ? 'Edit Product' : 'Add New Product'}</h3>
                      <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                    </div>

                    <div className="modal-form">
                      <div className="mf-group">
                        <label>Product Name *</label>
                        <input placeholder="e.g. Basmati Rice Premium" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} />
                      </div>
                      <div className="mf-row">
                        <div className="mf-group">
                          <label>Category *</label>
                          <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}>
                            {['Rice & Grains','Pulses & Lentils','Spices & Masala','Cooking Oils','Sugar & Dry Goods','Dairy','Other'].map(c => <option key={c}>{c}</option>)}
                          </select>
                        </div>
                        <div className="mf-group">
                          <label>Status</label>
                          <select value={form.status} onChange={e => setForm(f => ({...f, status: e.target.value}))}>
                            {['Active','Low Stock','Out of Stock'].map(s => <option key={s}>{s}</option>)}
                          </select>
                        </div>
                      </div>
                      <div className="mf-row">
                        <div className="mf-group">
                          <label>Price (₹) *</label>
                          <input type="number" placeholder="0" value={form.price} onChange={e => setForm(f => ({...f, price: e.target.value}))} />
                        </div>
                        <div className="mf-group">
                          <label>Stock Qty *</label>
                          <input type="number" placeholder="0" value={form.stock} onChange={e => setForm(f => ({...f, stock: e.target.value}))} />
                        </div>
                        <div className="mf-group">
                          <label>Unit</label>
                          <input placeholder="50kg bag" value={form.unit} onChange={e => setForm(f => ({...f, unit: e.target.value}))} />
                        </div>
                      </div>
                      <div className="mf-row">
                        <div className="mf-group">
                          <label>Image (emoji)</label>
                          <input placeholder="📦" value={form.image} onChange={e => setForm(f => ({...f, image: e.target.value}))} />
                        </div>
                        <div className="mf-group">
                          <label>Tag</label>
                          <select value={form.tag} onChange={e => setForm(f => ({...f, tag: e.target.value}))}>
                            {['','Best Seller','Popular','Premium','Bulk Save','New'].map(t => <option key={t} value={t}>{t || '(none)'}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="modal-footer">
                      <button className="modal-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                      <button className="modal-save" onClick={saveProduct}>{editProduct ? 'Save Changes' : 'Add Product'}</button>
                    </div>
                  </div>
                </div>
              )}

              {/* Delete Confirm */}
              {deleteConfirm && (
                <div className="adm-modal-overlay" onClick={() => setDeleteConfirm(null)}>
                  <div className="adm-confirm-modal" onClick={e => e.stopPropagation()}>
                    <div className="confirm-icon">🗑</div>
                    <h3>Delete Product?</h3>
                    <p>This action cannot be undone.</p>
                    <div className="confirm-btns">
                      <button className="modal-cancel" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                      <button className="confirm-delete" onClick={() => deleteProduct(deleteConfirm)}>Yes, Delete</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===== ORDERS ===== */}
          {activeTab === 'orders' && (
            <div className="section-fade">
              <div className="adm-table-header">
                <div><h3>{filteredOrders.length} Orders</h3><p>Manage and update order statuses</p></div>
                <button className="adm-btn-primary" onClick={fetchOrders}>↻ Refresh</button>
              </div>

              {/* Filter pills */}
              <div className="adm-order-filters">
                {['All','Pending','Processing','Shipped','Delivered'].map(function(f) {
                  return (
                    <button key={f} className={'adm-filter-btn' + (orderFilter === f ? ' active' : '')}
                      onClick={function() { setOrderFilter(f) }}>{f}</button>
                  )
                })}
              </div>

              {loadingOrders && <div className="analytics-loading"><div className="analytics-spinner"></div><p>Loading orders…</p></div>}

              {ordersError && !loadingOrders && (
                <div className="analytics-error" style={{marginBottom:'16px'}}>
                  ⚠️ {ordersError}
                </div>
              )}

              {viewItemsOrder && (
                <div className="adm-modal-overlay" onClick={function() { setViewItemsOrder(null) }}>
                  <div className="adm-modal adm-items-modal" onClick={function(e) { e.stopPropagation() }}>
                    <div className="modal-head">
                      <h3>Order Items — <span style={{color:'#D4780A'}}>{viewItemsOrder.orderId}</span></h3>
                      <button className="modal-close" onClick={function() { setViewItemsOrder(null) }}>✕</button>
                    </div>
                    <div className="adm-items-customer-info">
                      <span><strong>Customer:</strong> {viewItemsOrder.customer && viewItemsOrder.customer.name ? viewItemsOrder.customer.name : '—'}</span>
                      <span><strong>Phone:</strong> {viewItemsOrder.customer && viewItemsOrder.customer.phone ? viewItemsOrder.customer.phone : '—'}</span>
                      {viewItemsOrder.delivery && viewItemsOrder.delivery.address && (
                        <span><strong>Address:</strong> {[viewItemsOrder.delivery.address, viewItemsOrder.delivery.city, viewItemsOrder.delivery.state, viewItemsOrder.delivery.pincode].filter(Boolean).join(', ')}</span>
                      )}
                    </div>
                    <div className="adm-table-wrap">
                      <table className="adm-table">
                        <thead>
                          <tr><th>#</th><th>Product</th><th>Category</th><th>Unit</th><th>Price</th><th>Qty</th><th>Subtotal</th></tr>
                        </thead>
                        <tbody>
                          {viewItemsOrder.items && viewItemsOrder.items.map(function(item, idx) {
                            return (
                              <tr key={idx}>
                                <td>{idx + 1}</td>
                                <td className="tb-name">{item.name}</td>
                                <td>{item.category || '—'}</td>
                                <td>{item.unit || '—'}</td>
                                <td>{item.price || ('₹' + (item.numericPrice || 0))}</td>
                                <td className="tb-num">{item.qty}</td>
                                <td className="tb-num">₹{(item.subtotal || 0).toLocaleString()}</td>
                              </tr>
                            )
                          })}
                        </tbody>
                        <tfoot>
                          <tr>
                            <td colSpan={6} style={{textAlign:'right',fontWeight:600}}>Subtotal</td>
                            <td className="tb-num">₹{(viewItemsOrder.subtotal || 0).toLocaleString()}</td>
                          </tr>
                          {viewItemsOrder.tax > 0 && (
                            <tr>
                              <td colSpan={6} style={{textAlign:'right',fontWeight:600}}>Tax</td>
                              <td className="tb-num">₹{(viewItemsOrder.tax || 0).toLocaleString()}</td>
                            </tr>
                          )}
                          <tr style={{background:'#EFF6FF'}}>
                            <td colSpan={6} style={{textAlign:'right',fontWeight:700,color:'#1E3A5F'}}>Total</td>
                            <td className="tb-num" style={{fontWeight:700,color:'#1E3A5F'}}>₹{(viewItemsOrder.total || 0).toLocaleString()}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                    {viewItemsOrder.notes && (
                      <div className="adm-items-notes"><strong>Notes:</strong> {viewItemsOrder.notes}</div>
                    )}
                    <div className="modal-footer">
                      <button className="modal-save" onClick={function() { setViewItemsOrder(null) }}>Close</button>
                    </div>
                  </div>
                </div>
              )}

              {!loadingOrders && (
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr><th>Order ID</th><th>Customer</th><th>Phone</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Update</th></tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map(function(o) {
                        var custName  = o.customer && o.customer.name  ? o.customer.name  : '—'
                        var custPhone = o.customer && o.customer.phone ? o.customer.phone : '—'
                        var dateStr   = new Date(o.createdAt).toLocaleDateString('en-IN')
                        var itemCount = o.items ? o.items.length : 0
                        var payMethod = o.payment && o.payment.method ? o.payment.method : '—'
                        return (
                          <tr key={o._id}>
                            <td className="tb-id">{o.orderId}</td>
                            <td className="tb-name">{custName}</td>
                            <td>{custPhone}</td>
                            <td>{dateStr}</td>
                            <td className="tb-num">
                              <button className="adm-view-items-btn" onClick={function() { setViewItemsOrder(o) }}>
                                {itemCount} item{itemCount !== 1 ? 's' : ''} <span className="view-items-eye">👁</span>
                              </button>
                            </td>
                            <td className="tb-num">₹{(o.total || 0).toLocaleString()}</td>
                            <td style={{textTransform:'capitalize'}}>{payMethod}</td>
                            <td>{statPill(o.status)}</td>
                            <td>
                              <select
                                className="adm-status-select"
                                value={o.status}
                                disabled={updatingOrder === o._id}
                                onChange={function(e) { updateOrderStatus(o._id, e.target.value) }}>
                                <option>Pending</option>
                                <option>Processing</option>
                                <option>Shipped</option>
                                <option>Delivered</option>
                                <option>Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        )
                      })}
                      {filteredOrders.length === 0 && (
                        <tr><td colSpan={9} style={{textAlign:'center',color:'#94A3B8',padding:'30px'}}>No orders found</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ===== CUSTOMERS ===== */}
          {activeTab === 'customers' && (
            <div className="section-fade">
              <div className="adm-table-header">
                <div><h3>{filteredCustomers.length} Registered Users</h3><p>All users who signed up on the platform</p></div>
                <input className="adm-cust-search" placeholder="🔍  Search by name or email…" value={custSearch} onChange={function(e) { setCustSearch(e.target.value) }} />
              </div>

              {loadingCustomers && <div className="analytics-loading"><div className="analytics-spinner"></div><p>Loading users…</p></div>}

              {!loadingCustomers && (
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr><th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Business</th><th>Role</th><th>Joined</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {filteredCustomers.map(function(c, i) {
                        return (
                          <tr key={c._id}>
                            <td className="tb-id">{i + 1}</td>
                            <td className="tb-name">{c.name}</td>
                            <td className="tb-email">{c.email}</td>
                            <td>{c.phone || '—'}</td>
                            <td>{c.businessName || '—'}</td>
                            <td><span className={'type-tag ' + c.role}>{c.role}</span></td>
                            <td>{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                            <td>{statPill(c.isActive ? 'Active' : 'Out of Stock')}</td>
                          </tr>
                        )
                      })}
                      {filteredCustomers.length === 0 && (
                        <tr><td colSpan={8} style={{textAlign:'center',color:'#94A3B8',padding:'30px'}}>No users found</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── ANALYTICS TAB ── */}
          {activeTab === 'analytics' && (
            <div className="section-fade">
              <div className="adm-table-header">
                <div>
                  <h3>Purchase Analytics</h3>
                  <p>Real-time data from MongoDB orders collection</p>
                </div>
                <button className="adm-btn-primary" onClick={fetchAnalytics}>↻ Refresh</button>
              </div>

              {analyticsLoading && (
                <div className="analytics-loading">
                  <div className="analytics-spinner"></div>
                  <p>Loading analytics…</p>
                </div>
              )}

              {analyticsError && !analyticsLoading && (
                <div className="analytics-error">{analyticsError}</div>
              )}

              {!analyticsLoading && !analyticsError && !analytics && (
                <div className="analytics-empty">No orders data yet. Place an order to see analytics.</div>
              )}

              {renderAnalytics()}
            </div>
          )}

        </div>
      </main>
    </div>
  )
}
