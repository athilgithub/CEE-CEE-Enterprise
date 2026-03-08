const express = require('express')
const Order   = require('../models/Order')
const { protect, adminOnly } = require('../middleware/auth')

const router = express.Router()

// ── POST /api/orders  ─  place a new order (public, no login required) ────────
router.post('/', async (req, res) => {
  try {
    const { customer, delivery, items, subtotal, tax, total, payment, notes } = req.body

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must have at least one item.' })
    }

    const order = await Order.create({
      customer,
      delivery,
      items,
      subtotal,
      tax,
      total,
      payment,
      notes,
    })

    return res.status(201).json({ success: true, orderId: order.orderId, _id: order._id })
  } catch (err) {
    console.error('Create order error:', err)
    return res.status(500).json({ success: false, message: 'Failed to save order.' })
  }
})

// ── GET /api/orders/mine  ─  logged-in user: their own orders ────────────────
router.get('/mine', protect, async (req, res) => {
  try {
    // match by userId OR by phone (since guest orders may not have userId)
    var query = { $or: [ { 'customer.userId': req.user._id } ] }
    if (req.user.phone) {
      query.$or.push({ 'customer.phone': req.user.phone })
    }
    const orders = await Order.find(query).sort({ createdAt: -1 })
    return res.json({ success: true, orders })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// ── GET /api/orders  ─  admin: all orders ─────────────────────────────────────
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })
    return res.json({ success: true, orders })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// ── GET /api/orders/analytics  ─  admin: aggregated stats ────────────────────
router.get('/analytics', protect, adminOnly, async (req, res) => {
  try {
    const [
      totalOrders,
      totalRevenueAgg,
      statusBreakdown,
      topProducts,
      recentOrders,
      monthlyRevenue,
      paymentMethods,
    ] = await Promise.all([

      // 1. total order count
      Order.countDocuments(),

      // 2. total revenue
      Order.aggregate([
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),

      // 3. orders by status
      Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),

      // 4. top 5 products by qty sold
      Order.aggregate([
        { $unwind: '$items' },
        { $group: { _id: '$items.name', totalQty: { $sum: '$items.qty' }, totalRevenue: { $sum: '$items.subtotal' }, category: { $first: '$items.category' } } },
        { $sort: { totalQty: -1 } },
        { $limit: 5 }
      ]),

      // 5. last 10 orders
      Order.find().sort({ createdAt: -1 }).limit(10).select('orderId customer.name total status createdAt payment.method'),

      // 6. monthly revenue (last 6 months)
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) }
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            revenue: { $sum: '$total' },
            orders:  { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),

      // 7. payment method breakdown
      Order.aggregate([
        { $group: { _id: '$payment.method', count: { $sum: 1 }, revenue: { $sum: '$total' } } }
      ]),
    ])

    var totalRev = 0
    if (totalRevenueAgg && totalRevenueAgg[0]) { totalRev = totalRevenueAgg[0].total || 0 }

    return res.json({
      success: true,
      analytics: {
        totalOrders:     totalOrders,
        totalRevenue:    totalRev,
        statusBreakdown: statusBreakdown,
        topProducts:     topProducts,
        recentOrders:    recentOrders,
        monthlyRevenue:  monthlyRevenue.map(function(m) { return { month: m._id, revenue: m.revenue, orders: m.orders } }),
        paymentMethods:  paymentMethods.map(function(p) { return { method: p._id, count: p.count, revenue: p.revenue } }),
      }
    })
  } catch (err) {
    console.error('Analytics error:', err)
    return res.status(500).json({ success: false, message: err.message })
  }
})

// ── PATCH /api/orders/:id/status  ─  admin: update order status ──────────────
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    )
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' })
    return res.json({ success: true, order })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// ── GET /api/orders/:id  ─  fetch single order (owner or admin) ──────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' })

    const isAdmin = req.user.role === 'admin'
    const isOwner =
      (order.customer.userId && order.customer.userId.equals(req.user._id)) ||
      (order.customer.phone  && order.customer.phone === req.user.phone)

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ success: false, message: 'Access denied.' })
    }

    return res.json({ success: true, order })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

module.exports = router
