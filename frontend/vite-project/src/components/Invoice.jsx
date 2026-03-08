import '../styles/Invoice.css'

const PAY_LABEL = {
  razorpay: 'Online (Razorpay)',
  cod:      'Cash on Delivery',
  whatsapp: 'WhatsApp Order',
  bank:     'Bank Transfer',
}

export default function Invoice({ order, onClose }) {
  if (!order) return null

  const handlePrint = () => window.print()

  const dateStr = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })
    : new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })

  const payStatus = order.payment?.status
  const statusLabel =
    payStatus === 'paid'   ? '✅ Paid'    :
    payStatus === 'failed' ? '❌ Failed'  : '⏳ Pending'

  return (
    <div className="inv-overlay" role="dialog" aria-modal="true">
      <div className="inv-modal">

        {/* Action bar — hidden when printing */}
        <div className="inv-action-bar no-print">
          <span className="inv-action-title">🧾 Invoice Preview</span>
          <div className="inv-action-btns">
            <button className="inv-btn-print" onClick={handlePrint}>🖨️ Print / Save PDF</button>
            <button className="inv-btn-close" onClick={onClose}>✕ Close</button>
          </div>
        </div>

        {/* ─── Printable paper ─── */}
        <div className="inv-paper" id="invoice-content">

          {/* Header */}
          <div className="inv-head">
            <div className="inv-company-block">
              <div className="inv-logo">CC</div>
              <div className="inv-company-info">
                <h1>CEE CEE Enterprises</h1>
                <p>Wholesale Food &amp; Grocery Products</p>
                <p>Shevapet, Salem, Tamil Nadu – 636 009</p>
                <p>+91 63810 14350</p>
              </div>
            </div>
            <div className="inv-doc-block">
              <div className="inv-doc-title">TAX INVOICE</div>
              <table className="inv-meta-table">
                <tbody>
                  <tr><td>Invoice No.</td><td><strong>{order.orderId || '—'}</strong></td></tr>
                  <tr><td>Date</td><td>{dateStr}</td></tr>
                  <tr><td>Payment</td><td>{PAY_LABEL[order.payment?.method] || order.payment?.method || '—'}</td></tr>
                  <tr>
                    <td>Status</td>
                    <td><span className={`inv-status-badge inv-status-${payStatus}`}>{statusLabel}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <hr className="inv-rule" />

          {/* Bill To / Ship To */}
          <div className="inv-parties">
            <div className="inv-party-box">
              <div className="inv-party-label">BILL TO</div>
              <strong>{order.customer?.name}</strong>
              <div>{order.customer?.phone}</div>
              {order.customer?.email && <div>{order.customer.email}</div>}
            </div>
            <div className="inv-party-box">
              <div className="inv-party-label">SHIP TO</div>
              <div>{order.delivery?.address}</div>
              <div>{order.delivery?.city}, {order.delivery?.state}</div>
              <div>PIN: {order.delivery?.pincode}</div>
            </div>
          </div>

          {/* Items table */}
          <table className="inv-table">
            <thead>
              <tr>
                <th className="inv-th-no">#</th>
                <th>Product Description</th>
                <th>Category</th>
                <th>Unit</th>
                <th className="inv-th-num">Qty</th>
                <th className="inv-th-num">Rate (₹)</th>
                <th className="inv-th-num">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {(order.items || []).map((item, i) => {
                const rate = item.numericPrice != null
                  ? item.numericPrice
                  : parseFloat(String(item.price || '0').replace(/[₹,]/g, '')) || 0
                const sub = item.subtotal != null ? item.subtotal : rate * item.qty
                return (
                  <tr key={i}>
                    <td className="inv-td-no">{i + 1}</td>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.category || '—'}</td>
                    <td>{item.unit || '—'}</td>
                    <td className="inv-td-num">{item.qty}</td>
                    <td className="inv-td-num">{rate.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    <td className="inv-td-num">{sub.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* Summary */}
          <div className="inv-summary">
            <div className="inv-summary-rows">
              <div className="inv-sum-row">
                <span>Subtotal</span>
                <span>₹{(order.subtotal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="inv-sum-row">
                <span>GST @ 5%</span>
                <span>₹{(order.tax || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="inv-sum-row">
                <span>Delivery Charges</span>
                <span className="inv-free">FREE</span>
              </div>
              <div className="inv-sum-total">
                <span>TOTAL AMOUNT</span>
                <span>₹{(order.total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {/* Razorpay ref */}
          {order.payment?.razorpayId && (
            <div className="inv-payref">
              <span>💳 Razorpay Payment ID:</span>
              <code>{order.payment.razorpayId}</code>
            </div>
          )}

          {/* Notes */}
          {order.notes && (
            <div className="inv-notes">
              <strong>Special Instructions:</strong> {order.notes}
            </div>
          )}

          {/* Footer */}
          <div className="inv-footer">
            <div className="inv-footer-main">Thank you for your business with CEE CEE Enterprises!</div>
            <div className="inv-footer-sub">
              This is a computer-generated invoice. For queries, contact: +91 63810 14350
            </div>
          </div>

        </div>{/* end .inv-paper */}
      </div>
    </div>
  )
}
