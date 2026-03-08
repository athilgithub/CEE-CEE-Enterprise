const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  category:    { type: String, required: true, trim: true },
  price:       { type: Number, required: true },          // numeric, e.g. 85
  unit:        { type: String, default: '' },             // kg, can, btl, 50kg bag …
  stock:       { type: Number, default: 0 },
  status:      { type: String, enum: ['Active', 'Low Stock', 'Out of Stock'], default: 'Active' },
  image:       { type: String, default: '📦' },           // emoji or image URL
  color:       { type: String, default: '#E8D5C4' },      // card background colour
  tag:         { type: String, default: '' },             // Best Seller, Popular, Premium, Bulk Save …
  description: { type: String, default: '' },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true })

module.exports = mongoose.model('Product', productSchema)
