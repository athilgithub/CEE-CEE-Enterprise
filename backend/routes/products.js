const express  = require('express')
const Product  = require('../models/Product')
const { protect, adminOnly } = require('../middleware/auth')

const router = express.Router()

// ── GET /api/products  ─  public: all active products ─────────────────────────
router.get('/', async (req, res) => {
  try {
    const { category } = req.query
    const filter = { isActive: true }
    if (category && category !== 'All') filter.category = category

    const products = await Product.find(filter).sort({ createdAt: -1 })
    return res.json({ success: true, products })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// ── GET /api/products/all  ─  admin: every product including inactive ──────────
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 })
    return res.json({ success: true, products })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// ── GET /api/products/:id  ─  public: single product ────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' })
    return res.json({ success: true, product })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// ── POST /api/products  ─  admin: create product ─────────────────────────────
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, category, price, unit, stock, status, image, color, tag, description } = req.body

    if (!name || !category || price === undefined) {
      return res.status(400).json({ success: false, message: 'name, category and price are required.' })
    }

    const product = await Product.create({
      name,
      category,
      price: +price,
      unit:  unit  || '',
      stock: stock !== undefined ? +stock : 0,
      status: status || 'Active',
      image:  image  || '📦',
      color:  color  || '#E8D5C4',
      tag:    tag    || '',
      description: description || '',
    })

    return res.status(201).json({ success: true, product })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// ── PUT /api/products/:id  ─  admin: update product ──────────────────────────
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { name, category, price, unit, stock, status, image, color, tag, description, isActive } = req.body

    const update = {}
    if (name        !== undefined) update.name        = name
    if (category    !== undefined) update.category    = category
    if (price       !== undefined) update.price       = +price
    if (unit        !== undefined) update.unit        = unit
    if (stock       !== undefined) update.stock       = +stock
    if (status      !== undefined) update.status      = status
    if (image       !== undefined) update.image       = image
    if (color       !== undefined) update.color       = color
    if (tag         !== undefined) update.tag         = tag
    if (description !== undefined) update.description = description
    if (isActive    !== undefined) update.isActive    = isActive

    const product = await Product.findByIdAndUpdate(req.params.id, update, { new: true })
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' })

    return res.json({ success: true, product })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// ── DELETE /api/products/:id  ─  admin: delete product ───────────────────────
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id)
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' })
    return res.json({ success: true, message: 'Product deleted.' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

module.exports = router
