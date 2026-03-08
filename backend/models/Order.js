const mongoose = require('mongoose')

const orderItemSchema = new mongoose.Schema({
  productId:  { type: String },
  name:       { type: String, required: true },
  category:   { type: String },
  price:      { type: String },           // e.g. "₹45"
  numericPrice: { type: Number },         // numeric value for aggregation
  unit:       { type: String },
  qty:        { type: Number, required: true },
  subtotal:   { type: Number },
  image:      { type: String },
}, { _id: false })

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
  },
  customer: {
    name:    { type: String, required: true },
    phone:   { type: String, required: true },
    email:   { type: String, default: '' },
    userId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  delivery: {
    address: { type: String },
    city:    { type: String },
    state:   { type: String },
    pincode: { type: String },
  },
  items:      [orderItemSchema],
  subtotal:   { type: Number, required: true },
  tax:        { type: Number, default: 0 },
  total:      { type: Number, required: true },
  payment: {
    method:    { type: String, enum: ['razorpay', 'cod', 'whatsapp', 'bank'], default: 'cod' },
    status:    { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    razorpayId: { type: String, default: '' },
  },
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending',
  },
  notes: { type: String, default: '' },
}, {
  timestamps: true
})

// Auto-generate orderId before saving
orderSchema.pre('save', async function (next) {
  if (!this.orderId) {
    const count = await mongoose.model('Order').countDocuments()
    this.orderId = `ORD-${String(count + 1001).padStart(4, '0')}`
  }
  next()
})

module.exports = mongoose.model('Order', orderSchema)
