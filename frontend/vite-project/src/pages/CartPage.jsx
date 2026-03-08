import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import Invoice from '../components/Invoice'
import '../styles/CartPage.css'

const API = 'http://localhost:5000/api'

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh',
  'Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka',
  'Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram',
  'Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana',
  'Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
  'Andaman & Nicobar Islands','Chandigarh','Dadra & Nagar Haveli','Daman & Diu',
  'Delhi','Jammu & Kashmir','Ladakh','Lakshadweep','Puducherry'
]

const RAZORPAY_KEY = 'rzp_test_SNxVl3bVPmBlzI'

const PAYMENT_METHODS = [
  { id: 'razorpay', label: 'Pay Online',          icon: '💳', desc: 'Card / UPI / NetBanking / Wallet' },
  { id: 'cod',      label: 'Cash on Delivery',    icon: '💵', desc: 'Pay when your order arrives' },
  { id: 'whatsapp', label: 'WhatsApp Order',       icon: '💬', desc: 'Confirm & pay via WhatsApp' },
  { id: 'bank',     label: 'Bank Transfer',        icon: '🏦', desc: 'NEFT / RTGS direct transfer' },
]

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-sdk')) { resolve(true); return }
    const script = document.createElement('script')
    script.id  = 'razorpay-sdk'
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload  = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

const TAX_RATE   = 0.05   // 5% GST
const DELIVERY   = 0      // Free delivery for bulk

export default function CartPage() {
  const { cart, removeFromCart, updateQty, clearCart, cartTotal } = useCart()
  const navigate = useNavigate()
  const { user, token } = useAuth()

  const saveOrderToBackend = async (paymentMethod, razorpayId = '', orderItems, totalAmt, taxAmt, subtotalAmt) => {
    try {
      const payload = {
        customer: {
          name:   form.name,
          phone:  form.phone,
          email:  form.email || '',
          userId: (user && (user._id || user.id)) || null,
        },
        delivery: {
          address: form.address,
          city:    form.city,
          state:   form.state,
          pincode: form.pincode,
        },
        items: orderItems.map(i => {
          var numericPrice = 0
          if (typeof i.price === 'number') {
            numericPrice = i.price
          } else if (typeof i.price === 'string') {
            numericPrice = parseFloat(i.price.replace(/[₹,]/g, '')) || 0
          }
          return {
            productId:    String(i.id || i._id || ''),
            name:         i.name,
            category:     i.category || '',
            price:        String(i.price),
            numericPrice: numericPrice,
            unit:         i.unit || '',
            qty:          i.qty,
            subtotal:     numericPrice * i.qty,
            image:        i.image || '',
          }
        }),
        subtotal:  subtotalAmt,
        tax:       taxAmt,
        total:     totalAmt,
        payment: {
          method:     paymentMethod,
          status:     paymentMethod === 'razorpay' ? 'paid' : 'pending',
          razorpayId: razorpayId,
        },
        notes: form.notes || '',
      }
      const res  = await fetch(`${API}/orders`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      })
      const data = await res.json()
      return { orderId: data.orderId, payload }
    } catch (err) {
      console.error('Order save to backend failed:', err)
      return null
    }
  }

  const [form, setForm] = useState({
    name: '', phone: '', email: '',
    address: '', city: '', state: '', pincode: '',
    payment: 'razorpay', upiId: '', notes: ''
  })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [paymentId, setPaymentId] = useState(null)
  const [placedOrder, setPlacedOrder] = useState(null)
  const [showInvoice, setShowInvoice] = useState(false)

  const tax    = cartTotal * TAX_RATE
  const total  = cartTotal + tax + DELIVERY

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const validate = () => {
    const e = {}
    if (!form.name.trim())    e.name    = 'Full name is required'
    if (!form.phone.match(/^[6-9]\d{9}$/)) e.phone = 'Enter a valid 10-digit mobile number'
    if (form.email && !form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Invalid email address'
    if (!form.address.trim()) e.address = 'Delivery address is required'
    if (!form.city.trim())    e.city    = 'City is required'
    if (!form.state)          e.state   = 'Please select a state'
    if (!form.pincode.match(/^\d{6}$/)) e.pincode = 'Enter a valid 6-digit pincode'
    if (form.payment === 'upi' && !form.upiId.trim()) e.upiId = 'UPI ID is required'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})

    // snapshot cart before clearing
    const cartSnapshot = [...cart]

    if (form.payment === 'whatsapp') {
      const lines = cart.map(i => `• ${i.name} x${i.qty} (${i.price}/${i.unit})`).join('%0A')
      const msg = `Hi CEE CEE Enterprises!%0A%0A*New Bulk Order*%0A%0AItems:%0A${lines}%0A%0ATotal: ₹${total.toFixed(2)}%0A%0ADelivery To:%0A${form.name}%0A${form.phone}%0A${form.address}, ${form.city}, ${form.state} - ${form.pincode}`
      window.open(`https://wa.me/916381014350?text=${msg}`, '_blank')
      const wResult = await saveOrderToBackend('whatsapp', '', cartSnapshot, total, tax, cartTotal)
      if (wResult) setPlacedOrder({ ...wResult.payload, orderId: wResult.orderId, createdAt: new Date().toISOString() })
      setSubmitted(true)
      clearCart()
      return
    }

    if (form.payment === 'razorpay') {
      setSubmitting(true)
      const ok = await loadRazorpayScript()
      if (!ok) {
        alert('Failed to load payment gateway. Please check your internet connection.')
        setSubmitting(false)
        return
      }
      const options = {
        key:          RAZORPAY_KEY,
        amount:       Math.round(total * 100),
        currency:     'INR',
        name:         'CEE CEE Enterprises',
        description:  `Bulk Order — ${cart.length} item${cart.length !== 1 ? 's' : ''}`,
        image:        'https://via.placeholder.com/80x80/1E3A8A/ffffff?text=CC',
        prefill: {
          name:    form.name,
          email:   form.email || '',
          contact: `+91${form.phone}`,
        },
        notes: {
          address: `${form.address}, ${form.city}, ${form.state} - ${form.pincode}`,
          items:   cart.map(i => `${i.name} x${i.qty}`).join(', '),
        },
        theme: { color: '#1E3A8A' },
        modal: { ondismiss: () => setSubmitting(false) },
        handler: async (response) => {
          const rzResult = await saveOrderToBackend('razorpay', response.razorpay_payment_id, cartSnapshot, total, tax, cartTotal)
          if (rzResult) setPlacedOrder({ ...rzResult.payload, orderId: rzResult.orderId, createdAt: new Date().toISOString() })
          setSubmitting(false)
          setSubmitted(true)
          setPaymentId(response.razorpay_payment_id)
          clearCart()
        },
      }
      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (resp) => {
        setSubmitting(false)
        alert(`Payment failed: ${resp.error.description}`)
      })
      rzp.open()
      return
    }

    // COD / Bank Transfer
    setSubmitting(true)
    const codResult = await saveOrderToBackend(form.payment, '', cartSnapshot, total, tax, cartTotal)
    if (codResult) setPlacedOrder({ ...codResult.payload, orderId: codResult.orderId, createdAt: new Date().toISOString() })
    setTimeout(() => {
      setSubmitting(false)
      setSubmitted(true)
      clearCart()
    }, 900)
  }

  /* ── Empty cart ── */
  if (cart.length === 0 && !submitted) {
    return (
      <div className="cart-page">
        <div className="cart-navbar">
          <Link to="/" className="cart-back">← Back to Shop</Link>
          <span className="cart-navbar-title">🛒 Your Cart</span>
        </div>
        <div className="cart-empty">
          <div className="empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Browse our wholesale products and add items to your cart.</p>
          <Link to="/" className="btn-continue">Browse Products</Link>
        </div>
      </div>
    )
  }

  /* ── Order success ── */
  if (submitted) {
    return (
      <div className="cart-page">
        <div className="cart-navbar">
          <Link to="/" className="cart-back">← Back to Shop</Link>
        </div>
        <div className="order-success">
          <div className="success-icon">✅</div>
          <h2>Order Placed Successfully!</h2>
          <p>Thank you, <strong>{form.name}</strong>! Our team will contact you at <strong>{form.phone}</strong> within 24 hours to confirm your bulk order.</p>
          {paymentId && (
            <div className="payment-id-box">
              <span>💳 Payment ID</span>
              <code>{paymentId}</code>
            </div>
          )}
          {placedOrder && (
            <button className="btn-view-invoice" onClick={() => setShowInvoice(true)}>
              🧾 View / Print Invoice
            </button>
          )}
          <div className="success-note">
            <span>📦</span> Orders are dispatched from Shevapet, Salem, Tamil Nadu within 1-2 business days.
          </div>
          <Link to="/" className="btn-continue">Continue Shopping</Link>
        </div>
        {showInvoice && placedOrder && (
          <Invoice order={placedOrder} onClose={() => setShowInvoice(false)} />
        )}
      </div>
    )
  }

  /* ── Main cart + billing ── */
  return (
    <div className="cart-page">
      <div className="cart-navbar">
        <Link to="/" className="cart-back">← Back to Shop</Link>
        <span className="cart-navbar-title">🛒 Your Cart ({cart.length} item{cart.length !== 1 ? 's' : ''})</span>
      </div>

      <div className="cart-layout">

        {/* ── LEFT: Cart items ── */}
        <div className="cart-items-col">
          <div className="cart-section-head">
            <h2>Cart Items</h2>
            <button className="btn-clear" onClick={clearCart}>Clear All</button>
          </div>

          <div className="cart-items-list">
            {cart.map(item => {
              const numPrice = typeof item.price === 'number'
                ? item.price
                : parseFloat(String(item.price).replace(/[₹,]/g, '')) || 0
              return (
                <div className="cart-item" key={item.id}>
                  <div className="ci-image" style={{ backgroundColor: item.color }}>
                    <span>{item.image}</span>
                  </div>
                  <div className="ci-info">
                    <div className="ci-cat">{item.category}</div>
                    <h4 className="ci-name">{item.name}</h4>
                    <div className="ci-unit">{item.qty} {item.unit || 'units'}</div>
                  </div>
                  <div className="ci-controls">
                    <div className="qty-control">
                      <button onClick={() => updateQty(item.id, item.qty - 1)} disabled={item.qty <= 1}>−</button>
                      <span>{item.qty}</span>
                      <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                    </div>
                    <button className="ci-remove" onClick={() => removeFromCart(item.id)} title="Remove">✕</button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="price-summary">
            <div className="wholesale-pricing-note">
              <span className="wpn-icon">💼</span>
              <div>
                <div className="wpn-title">Wholesale Pricing</div>
                <div className="wpn-desc">Final pricing will be confirmed by our team after order placement.</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT: Billing form ── */}
        <div className="billing-col">
          <h2 className="billing-title">Billing & Delivery Details</h2>

          <form className="billing-form" onSubmit={handleSubmit} noValidate>

            {/* Contact Info */}
            <div className="bf-section-label">Contact Information</div>
            <div className="bf-row">
              <div className="bf-field">
                <label>Full Name *</label>
                <input type="text" placeholder="e.g. Rajesh Kumar" value={form.name} onChange={e => set('name', e.target.value)} className={errors.name ? 'err' : ''} />
                {errors.name && <span className="field-err">{errors.name}</span>}
              </div>
              <div className="bf-field">
                <label>Mobile Number *</label>
                <input type="tel" placeholder="10-digit mobile" maxLength={10} value={form.phone} onChange={e => set('phone', e.target.value.replace(/\D/g,''))} className={errors.phone ? 'err' : ''} />
                {errors.phone && <span className="field-err">{errors.phone}</span>}
              </div>
            </div>
            <div className="bf-field">
              <label>Email Address</label>
              <input type="email" placeholder="optional" value={form.email} onChange={e => set('email', e.target.value)} className={errors.email ? 'err' : ''} />
              {errors.email && <span className="field-err">{errors.email}</span>}
            </div>

            {/* Delivery Address */}
            <div className="bf-section-label">Delivery Address</div>
            <div className="bf-field">
              <label>Street Address *</label>
              <input type="text" placeholder="House / Shop No, Street, Area" value={form.address} onChange={e => set('address', e.target.value)} className={errors.address ? 'err' : ''} />
              {errors.address && <span className="field-err">{errors.address}</span>}
            </div>
            <div className="bf-row">
              <div className="bf-field">
                <label>City *</label>
                <input type="text" placeholder="e.g. Salem" value={form.city} onChange={e => set('city', e.target.value)} className={errors.city ? 'err' : ''} />
                {errors.city && <span className="field-err">{errors.city}</span>}
              </div>
              <div className="bf-field">
                <label>Pincode *</label>
                <input type="text" placeholder="6-digit pincode" maxLength={6} value={form.pincode} onChange={e => set('pincode', e.target.value.replace(/\D/g,''))} className={errors.pincode ? 'err' : ''} />
                {errors.pincode && <span className="field-err">{errors.pincode}</span>}
              </div>
            </div>
            <div className="bf-field">
              <label>State *</label>
              <select value={form.state} onChange={e => set('state', e.target.value)} className={errors.state ? 'err' : ''}>
                <option value="">Select State</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {errors.state && <span className="field-err">{errors.state}</span>}
            </div>

            {/* Payment Method */}
            <div className="bf-section-label">Payment Method</div>
            <div className="payment-methods">
              {PAYMENT_METHODS.map(pm => (
                <label key={pm.id} className={`pm-card ${form.payment === pm.id ? 'selected' : ''}`}>
                  <input type="radio" name="payment" value={pm.id} checked={form.payment === pm.id} onChange={() => set('payment', pm.id)} />
                  <div className="pm-icon">{pm.icon}</div>
                  <div className="pm-text">
                    <span className="pm-label">{pm.label}</span>
                    <span className="pm-desc">{pm.desc}</span>
                  </div>
                </label>
              ))}
            </div>

            {form.payment === 'razorpay' && (
              <div className="razorpay-info">
                <div className="rp-logo">
                  <img src="https://razorpay.com/favicon.png" alt="Razorpay" width="18" />
                  <strong>Secured by Razorpay</strong>
                </div>
                <div className="rp-methods">💳 Credit / Debit Card &nbsp;|&nbsp; 📱 UPI &nbsp;|&nbsp; 🏦 Net Banking &nbsp;|&nbsp; 👝 Wallets</div>
                <div className="rp-note">You'll be redirected to a secure payment popup after clicking Place Order.</div>
              </div>
            )}
            {form.payment === 'bank' && (
              <div className="bank-details">
                <div className="bd-title">Bank Transfer Details</div>
                <div className="bd-row"><span>Bank</span><span>State Bank of India</span></div>
                <div className="bd-row"><span>Account Name</span><span>CEE CEE Enterprises</span></div>
                <div className="bd-row"><span>Account No.</span><span>XXXXXXXXXXXX (Contact us)</span></div>
                <div className="bd-row"><span>IFSC Code</span><span>SBIN0XXXXXX</span></div>
              </div>
            )}

            <div className="bf-field">
              <label>Special Instructions (Optional)</label>
              <textarea rows={3} placeholder="e.g. Preferred delivery time, packaging notes..." value={form.notes} onChange={e => set('notes', e.target.value)} />
            </div>

            {/* Order Total Recap */}
            <div className="bf-total-recap">
              <span>Order Total</span>
              <span className="bf-total-amount">₹{total.toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
            </div>

            <button type="submit" className="btn-place-order" disabled={submitting}>
              {submitting
                ? <><span className="spinner"></span> {form.payment === 'razorpay' ? 'Opening Payment...' : 'Processing...'}</>
                : form.payment === 'razorpay'
                  ? '💳 Pay ₹' + total.toLocaleString('en-IN', {minimumFractionDigits: 2}) + ' via Razorpay'
                  : form.payment === 'whatsapp'
                    ? '💬 Place Order via WhatsApp'
                    : '✅ Place Order'
              }
            </button>

            <p className="bf-terms">
              By placing this order, you agree to our terms & conditions. Our team will confirm your order within 24 hours.
            </p>
          </form>
        </div>

      </div>
    </div>
  )
}
