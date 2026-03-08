require('dotenv').config({ path: require('path').join(__dirname, '../.env') })
const mongoose = require('mongoose')
const Product  = require('../models/Product')

const products = [
  // Rice & Grains
  { name: 'Basmati Rice',           category: 'Rice & Grains',    price: 45,   unit: 'kg',  image: '🍚', color: '#E8D5C4', tag: 'Best Seller', stock: 500, status: 'Active' },
  { name: 'Sona Masoori Rice',      category: 'Rice & Grains',    price: 38,   unit: 'kg',  image: '🌾', color: '#F0E4C8', tag: 'Popular',     stock: 400, status: 'Active' },
  { name: 'Idli / Parboiled Rice',  category: 'Rice & Grains',    price: 32,   unit: 'kg',  image: '🍚', color: '#EDE0CC', tag: '',            stock: 300, status: 'Active' },
  { name: 'Wheat (Gehun)',          category: 'Rice & Grains',    price: 28,   unit: 'kg',  image: '🌾', color: '#F5E6C8', tag: 'Bulk Save',   stock: 600, status: 'Active' },
  // Pulses & Lentils
  { name: 'Toor Dal',               category: 'Pulses & Lentils', price: 80,   unit: 'kg',  image: '🫘', color: '#D4A574', tag: 'Best Seller', stock: 350, status: 'Active' },
  { name: 'Chana Dal',              category: 'Pulses & Lentils', price: 75,   unit: 'kg',  image: '🫘', color: '#E0B882', tag: '',            stock: 280, status: 'Active' },
  { name: 'Moong Dal (Split)',       category: 'Pulses & Lentils', price: 90,   unit: 'kg',  image: '🫘', color: '#C8D87A', tag: 'Premium',     stock: 200, status: 'Active' },
  { name: 'Masoor Dal (Red)',        category: 'Pulses & Lentils', price: 70,   unit: 'kg',  image: '🫘', color: '#E87B4A', tag: '',            stock: 250, status: 'Active' },
  { name: 'Urad Dal (Black)',        category: 'Pulses & Lentils', price: 95,   unit: 'kg',  image: '🫘', color: '#5A4A3A', tag: '',            stock: 180, status: 'Active' },
  { name: 'Kabuli Chana',           category: 'Pulses & Lentils', price: 85,   unit: 'kg',  image: '🫘', color: '#E8D5B0', tag: '',            stock: 220, status: 'Active' },
  // Spices & Masala
  { name: 'Turmeric Powder',        category: 'Spices & Masala',  price: 120,  unit: 'kg',  image: '🟡', color: '#FFD700', tag: 'Premium',     stock: 150, status: 'Active' },
  { name: 'Red Chilli Powder',      category: 'Spices & Masala',  price: 140,  unit: 'kg',  image: '🌶️', color: '#FF4500', tag: '',            stock: 130, status: 'Active' },
  { name: 'Coriander (Dhania)',     category: 'Spices & Masala',  price: 85,   unit: 'kg',  image: '🌿', color: '#90EE90', tag: '',            stock: 100, status: 'Active' },
  { name: 'Cumin (Jeera)',          category: 'Spices & Masala',  price: 180,  unit: 'kg',  image: '🌱', color: '#8B7355', tag: 'Best Seller', stock: 120, status: 'Active' },
  { name: 'Green Cardamom',         category: 'Spices & Masala',  price: 1200, unit: 'kg',  image: '💚', color: '#90EE90', tag: 'Premium',     stock: 50,  status: 'Active' },
  { name: 'Garam Masala Blend',     category: 'Spices & Masala',  price: 220,  unit: 'kg',  image: '🌶️', color: '#CD853F', tag: '',            stock: 90,  status: 'Active' },
  { name: 'Mustard Seeds (Rai)',    category: 'Spices & Masala',  price: 65,   unit: 'kg',  image: '⚫', color: '#3A3A3A', tag: '',            stock: 200, status: 'Active' },
  { name: 'Fenugreek (Methi)',      category: 'Spices & Masala',  price: 55,   unit: 'kg',  image: '🟤', color: '#C49A6C', tag: '',            stock: 160, status: 'Active' },
  // Cooking Oils
  { name: 'Sunflower Oil 15L',      category: 'Cooking Oils',     price: 1300, unit: 'can', image: '🫗', color: '#FFD700', tag: 'Bulk Save',   stock: 80,  status: 'Active' },
  { name: 'Mustard Oil 15L',        category: 'Cooking Oils',     price: 1450, unit: 'can', image: '🛢️', color: '#DAA520', tag: '',            stock: 60,  status: 'Active' },
  { name: 'Coconut Oil 1L',         category: 'Cooking Oils',     price: 160,  unit: 'btl', image: '🥥', color: '#FAF0E6', tag: 'Premium',     stock: 120, status: 'Active' },
  { name: 'Groundnut Oil 15L',      category: 'Cooking Oils',     price: 1550, unit: 'can', image: '🥜', color: '#DEB887', tag: '',            stock: 75,  status: 'Active' },
  // Sugar & Dry Goods
  { name: 'Sugar (Chini)',          category: 'Sugar & Dry Goods', price: 42,  unit: 'kg',  image: '🍬', color: '#FFF8DC', tag: 'Best Seller', stock: 500, status: 'Active' },
  { name: 'Jaggery (Gur)',          category: 'Sugar & Dry Goods', price: 55,  unit: 'kg',  image: '🟫', color: '#8B4513', tag: '',            stock: 300, status: 'Active' },
  { name: 'Wheat Flour (Atta)',     category: 'Sugar & Dry Goods', price: 35,  unit: 'kg',  image: '🌾', color: '#F5F5DC', tag: 'Popular',     stock: 450, status: 'Active' },
  { name: 'Besan (Gram Flour)',     category: 'Sugar & Dry Goods', price: 55,  unit: 'kg',  image: '🟡', color: '#F0E68C', tag: '',            stock: 250, status: 'Active' },
  { name: 'Semolina (Sooji/Rava)',  category: 'Sugar & Dry Goods', price: 38,  unit: 'kg',  image: '🍚', color: '#FAEBD7', tag: '',            stock: 220, status: 'Active' },
  { name: 'Poha (Flattened Rice)',  category: 'Sugar & Dry Goods', price: 45,  unit: 'kg',  image: '🍚', color: '#FFFACD', tag: '',            stock: 200, status: 'Active' },
]

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    const existing = await Product.countDocuments()
    if (existing > 0) {
      console.log(`Database already has ${existing} product(s). Skipping seed.`)
      console.log('To force re-seed, delete all products from MongoDB first.')
      process.exit(0)
    }

    const inserted = await Product.insertMany(products)
    console.log(`✅ Seeded ${inserted.length} products successfully!`)
    process.exit(0)
  } catch (err) {
    console.error('Seed error:', err.message)
    process.exit(1)
  }
}

seed()
