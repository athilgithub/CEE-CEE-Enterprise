import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useGoogleLogin } from '@react-oauth/google'
import { useAuth } from '../context/AuthContext'
import '../styles/Login.css'

const ADMIN_SECRET = 'ADMIN2026'

export default function Login() {
  const [tab, setTab]         = useState('login')
  const [role, setRole]       = useState('user')
  const [showPwd, setShowPwd] = useState(false)
  const [form, setForm]       = useState({ name: '', email: '', phone: '', password: '', confirm: '', adminCode: '' })
  const [errors, setErrors]   = useState({})
  const [apiError, setApiError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { login, register, googleLogin } = useAuth()

  const update    = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const switchTab = (t)    => { setTab(t); if (t === 'register') setRole('user'); setErrors({}) }

  const validate = () => {
    const e = {}
    if (!form.email.trim())            e.email    = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.password)                e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Minimum 6 characters'
    if (tab === 'register') {
      if (!form.name.trim())                    e.name    = 'Full name is required'
      if (form.password !== form.confirm)       e.confirm = 'Passwords do not match'
    }
    if (tab === 'login' && isAdmin) {
      if (!form.adminCode.trim())               e.adminCode = 'Access code is required'
      else if (form.adminCode.trim() !== ADMIN_SECRET) e.adminCode = 'Invalid access code'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setApiError('')
    setSubmitting(true)

    try {
      if (tab === 'register') {
        const res = await register({
          name:     form.name,
          email:    form.email,
          phone:    form.phone,
          password: form.password,
        })
        if (!res.success) {
          setApiError(res.message || 'Registration failed. Please try again.')
          setSubmitting(false)
          return
        }
        navigate('/dashboard')
      } else {
        // Login
        if (isAdmin && form.adminCode.trim() !== ADMIN_SECRET) {
          setErrors(e => ({ ...e, adminCode: 'Invalid access code' }))
          setSubmitting(false)
          return
        }
        const res = await login(form.email, form.password, role)
        if (!res.success) {
          setApiError(res.message || 'Login failed. Please try again.')
          setSubmitting(false)
          return
        }
        navigate(res.user.role === 'admin' ? '/admin' : '/dashboard')
      }
    } catch {
      setApiError('Cannot connect to server. Please make sure the backend is running.')
      setSubmitting(false)
    }
  }

  const handleGoogleSuccess = async (tokenResponse) => {
    setApiError('')
    setSubmitting(true)
    try {
      const data = await googleLogin(tokenResponse.access_token)
      if (!data.success) {
        setApiError(data.message || 'Google sign-in failed.')
        setSubmitting(false)
        return
      }
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard')
    } catch {
      setApiError('Google sign-in failed. Please try again.')
      setSubmitting(false)
    }
  }

  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError:   () => setApiError('Google sign-in was cancelled or failed.'),
  })

  const isAdmin = role === 'admin'

  return (
    <div className="lp-root">

      {/* ── LEFT PANEL ── */}
      <div className="lp-left">
        {/* glow blobs */}
        <span className="lp-blob lp-blob1" />
        <span className="lp-blob lp-blob2" />
        <span className="lp-blob lp-blob3" />

        {/* logo */}
        <div className="lp-brand">
          <div className="lp-logo-box">CC</div>
          <div>
            <div className="lp-brand-name">CEE CEE Enterprises</div>
            <div className="lp-brand-tag">Premium Bulk Supplier</div>
          </div>
        </div>

        {/* hero text */}
        <div className="lp-hero">
          <div className="lp-hero-badge">🌾 Trusted by 1200+ businesses</div>
          <h1 className="lp-hero-title">Your wholesale grocery hub</h1>
          <p className="lp-hero-sub">
            Access 500+ products, manage bulk orders seamlessly, and scale your business with end-to-end support.
          </p>

          {/* stats */}
          <div className="lp-stats">
            <div className="lp-stat">
              <div className="lp-stat-val">500+</div>
              <div className="lp-stat-lbl">Products</div>
            </div>
            <div className="lp-stat-div" />
            <div className="lp-stat">
              <div className="lp-stat-val">1200+</div>
              <div className="lp-stat-lbl">Clients</div>
            </div>
            <div className="lp-stat-div" />
            <div className="lp-stat">
              <div className="lp-stat-val">15 Yrs</div>
              <div className="lp-stat-lbl">Experience</div>
            </div>
          </div>

          {/* checklist */}
          <ul className="lp-checklist">
            {['Bulk discounts on every order','GST billing & documentation','Fast delivery across region','Dedicated account manager'].map(t => (
              <li key={t}><span className="lp-check" />  {t}</li>
            ))}
          </ul>
        </div>

        {/* trust row */}
        <div className="lp-trust">
          <span className="lp-trust-item">🔒 SSL Secured</span>
          <span className="lp-trust-sep">·</span>
          <span className="lp-trust-item">⭐ 4.9 / 5 Rating</span>
          <span className="lp-trust-sep">·</span>
          <span className="lp-trust-item">🏆 ISO Certified</span>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="lp-right">
        {/* subtle pattern */}
        <span className="lp-pat lp-pat1">🌾</span>
        <span className="lp-pat lp-pat2">🛒</span>
        <span className="lp-pat lp-pat3">🫙</span>

        <Link to="/" className="lp-back-shop">← Back to Shop</Link>

        <div className="lp-card">

          {/* card head */}
          <div className="lp-card-head">
            <div className="lp-card-emoji">{tab === 'login' ? (isAdmin ? '🛡️' : '👋') : '✨'}</div>
            <h2>{tab === 'login' ? (isAdmin ? 'Admin Portal' : 'Welcome back!') : 'Create account'}</h2>
            <p>{tab === 'login' ? (isAdmin ? 'Authorised personnel only.' : 'Sign in to your account.') : 'Join 1200+ businesses today.'}</p>
          </div>

          {/* tab switcher */}
          <div className="lp-tabs">
            <button className={tab === 'login' ? 'lp-tab active' : 'lp-tab'} onClick={() => switchTab('login')}>Sign In</button>
            <button className={tab === 'register' ? 'lp-tab active' : 'lp-tab'} onClick={() => switchTab('register')}>Register</button>
          </div>

          {/* role toggle — sign-in only */}
          {tab === 'login' && (
            <div className="lp-roles">
              <button className={!isAdmin ? 'lp-role active' : 'lp-role'} onClick={() => setRole('user')}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
                Customer
              </button>
              <button className={isAdmin ? 'lp-role active admin' : 'lp-role'} onClick={() => setRole('admin')}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>
                Admin
              </button>
            </div>
          )}

          {tab === 'register' && (
            <div className="lp-info-banner">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              Registering as a <strong>&nbsp;Customer</strong>. Admin access is by invitation only.
            </div>
          )}

          {/* form */}
          <form className="lp-form" onSubmit={handleSubmit} noValidate>

            {tab === 'register' && (
              <div className={`lp-field${errors.name ? ' err' : ''}`}>
                <label>Full Name</label>
                <div className="lp-input">
                  <svg className="fi" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
                  <input type="text" placeholder="John Doe" value={form.name} onChange={e => update('name', e.target.value)} />
                </div>
                {errors.name && <span className="lp-err">{errors.name}</span>}
              </div>
            )}

            <div className={`lp-field${errors.email ? ' err' : ''}`}>
              <label>Email Address</label>
              <div className="lp-input">
                <svg className="fi" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 7l10 7 10-7"/></svg>
                <input type="email" placeholder="you@company.com" value={form.email} onChange={e => update('email', e.target.value)} />
              </div>
              {errors.email && <span className="lp-err">{errors.email}</span>}
            </div>

            {tab === 'register' && (
              <div className="lp-field">
                <label>Phone <span className="lp-opt">optional</span></label>
                <div className="lp-input">
                  <svg className="fi" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 01-2.18 2A19.79 19.79 0 013.08 5.18 2 2 0 015.07 3h3a2 2 0 012 1.72 13 13 0 00.7 2.81 2 2 0 01-.45 2.11L9.09 10.9a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 13 13 0 002.81.7A2 2 0 0122 16.92z"/></svg>
                  <input type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={e => update('phone', e.target.value)} />
                </div>
              </div>
            )}

            <div className={`lp-field${errors.password ? ' err' : ''}`}>
              <label>Password</label>
              <div className="lp-input">
                <svg className="fi" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
                <input type={showPwd ? 'text' : 'password'} placeholder="Min. 6 characters" value={form.password} onChange={e => update('password', e.target.value)} />
                <button type="button" className="lp-eye" onClick={() => setShowPwd(s => !s)} tabIndex={-1}>
                  {showPwd
                    ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
              {errors.password && <span className="lp-err">{errors.password}</span>}
            </div>

            {tab === 'register' && (
              <div className={`lp-field${errors.confirm ? ' err' : ''}`}>
                <label>Confirm Password</label>
                <div className="lp-input">
                  <svg className="fi" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
                  <input type="password" placeholder="Re-enter password" value={form.confirm} onChange={e => update('confirm', e.target.value)} />
                </div>
                {errors.confirm && <span className="lp-err">{errors.confirm}</span>}
              </div>
            )}

            {tab === 'login' && isAdmin && (
              <div className={`lp-field lp-admin-field${errors.adminCode ? ' err' : ''}`}>
                <label>
                  Admin Access Code
                  <span className="lp-req-badge">Required</span>
                </label>
                <div className="lp-input">
                  <svg className="fi" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>
                  <input type="password" placeholder="Enter secret access code" value={form.adminCode} onChange={e => update('adminCode', e.target.value)} />
                </div>
                {errors.adminCode && <span className="lp-err">{errors.adminCode}</span>}
                <span className="lp-hint">Contact your system administrator for the code.</span>
              </div>
            )}

            {tab === 'login' && !isAdmin && (
              <div className="lp-extras">
                <label className="lp-remember">
                  <input type="checkbox" /> Remember me
                </label>
                <a href="#" className="lp-forgot">Forgot password?</a>
              </div>
            )}

            {apiError && (
              <div className="lp-api-error">⚠️ {apiError}</div>
            )}

            <button type="submit" className={`lp-submit${isAdmin ? ' admin' : ''}`} disabled={submitting}>
              {submitting
                ? <><span className="lp-spinner" /> {tab === 'login' ? 'Signing in...' : 'Creating account...'}</>
                : tab === 'login'
                  ? (isAdmin ? 'Enter Admin Dashboard →' : 'Sign In →')
                  : 'Create Account →'
              }
            </button>

          </form>

          <div className="lp-divider"><span>or</span></div>

          {/* Google sign-in — customer tabs only */}
          {!isAdmin && (
            <button
              type="button"
              className="lp-google-btn"
              onClick={() => triggerGoogleLogin()}
              disabled={submitting}
            >
              <svg className="lp-google-icon" viewBox="0 0 48 48" width="20" height="20">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.36-8.16 2.36-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              Continue with Google
            </button>
          )}

          <p className="lp-switch">
            {tab === 'login' ? "Don't have an account?" : 'Already have an account?'}
            <button onClick={() => switchTab(tab === 'login' ? 'register' : 'login')}>
              {tab === 'login' ? 'Register free' : 'Sign in'}
            </button>
          </p>

          <a href="/" className="lp-back">← Back to Home</a>

        </div>
      </div>
    </div>
  )
}
