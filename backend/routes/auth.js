const express  = require('express')
const jwt       = require('jsonwebtoken')
const { body, validationResult } = require('express-validator')
const User      = require('../models/User')
const { protect, adminOnly } = require('../middleware/auth')

const router = express.Router()

// ── Helper: generate JWT ──────────────────────────────────────────────────────
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' })

// ── POST /api/auth/register ───────────────────────────────────────────────────
router.post('/register', [
  body('email').isEmail().withMessage('Enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('name').notEmpty().withMessage('Full name is required'),
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() })
  }

  const { name, email, phone, password, businessName } = req.body

  try {
    const exists = await User.findOne({ email: email.toLowerCase() })
    if (exists) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' })
    }

    const user = await User.create({ name, email, phone, password, businessName, role: 'user' })

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token: generateToken(user._id),
      user: {
        id:           user._id,
        name:         user.name,
        email:        user.email,
        phone:        user.phone,
        role:         user.role,
        businessName: user.businessName,
      }
    })
  } catch (err) {
    console.error('Register error:', err)
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' })
  }
})

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post('/login', [
  body('email').isEmail().withMessage('Enter a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() })
  }

  const { email, password, role } = req.body

  try {
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })
    }

    const isMatch = await user.matchPassword(password)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })
    }

    // If frontend says admin role, verify
    if (role === 'admin' && user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You do not have admin privileges.' })
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is disabled. Contact support.' })
    }

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      token: generateToken(user._id),
      user: {
        id:           user._id,
        name:         user.name,
        email:        user.email,
        phone:        user.phone,
        role:         user.role,
        businessName: user.businessName,
      }
    })
  } catch (err) {
    console.error('Login error:', err)
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' })
  }
})

// ── GET /api/auth/me  (protected) ────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  res.json({
    success: true,
    user: {
      id:           req.user._id,
      name:         req.user.name,
      email:        req.user.email,
      phone:        req.user.phone,
      role:         req.user.role,
      businessName: req.user.businessName,
    }
  })
})

// ── GET /api/auth/users  (admin only) ───────────────────────────────────────
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).select('name email phone role businessName isActive createdAt')
    return res.json({ success: true, users })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// ── POST /api/auth/logout ─────────────────────────────────────────────────────
router.post('/logout', (req, res) => {
  // JWT is stateless — client just deletes the token
  res.json({ success: true, message: 'Logged out successfully.' })
})

// ── POST /api/auth/google-token  ─  Google OAuth (access_token flow) ──────────
// Receives Google access_token from frontend, verifies it via Google's userinfo
// endpoint, then creates or finds the user and returns our own JWT.
router.post('/google-token', async (req, res) => {
  try {
    const { accessToken } = req.body
    if (!accessToken) {
      return res.status(400).json({ success: false, message: 'Access token is required.' })
    }

    // Fetch verified user profile from Google
    const gRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!gRes.ok) {
      return res.status(401).json({ success: false, message: 'Invalid Google access token.' })
    }
    const { sub: googleId, email, name, picture } = await gRes.json()

    if (!email) {
      return res.status(400).json({ success: false, message: 'Could not retrieve email from Google account.' })
    }

    // Find existing user by email or googleId, or create new
    let user = await User.findOne({ $or: [{ email: email.toLowerCase() }, { googleId }] })

    if (user) {
      // Link googleId to existing email/password account on first Google sign-in
      if (!user.googleId) {
        user.googleId = googleId
        user.avatar   = picture || user.avatar
        await user.save()
      }
    } else {
      user = await User.create({
        name:     name || email.split('@')[0],
        email:    email.toLowerCase(),
        googleId,
        avatar:   picture || '',
        role:     'user',
        isActive: true,
      })
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is disabled. Contact support.' })
    }

    return res.status(200).json({
      success: true,
      message: 'Google sign-in successful!',
      token: generateToken(user._id),
      user: {
        id:           user._id,
        name:         user.name,
        email:        user.email,
        phone:        user.phone,
        role:         user.role,
        businessName: user.businessName,
        avatar:       user.avatar,
      }
    })
  } catch (err) {
    console.error('Google auth error:', err)
    return res.status(500).json({ success: false, message: 'Google authentication failed. Please try again.' })
  }
})

module.exports = router
