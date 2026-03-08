import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import './App.css'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import Navigation from './components/Navigation'
import Hero from './components/Hero'
import Categories from './components/Categories'
import FeaturedProducts from './components/FeaturedProducts'
import WhyChooseUs from './components/WhyChooseUs'
import BusinessClients from './components/BusinessClients'
import Footer from './components/Footer'
import Login from './pages/Login'
import UserDashboard from './pages/UserDashboard'
import AdminDashboard from './pages/AdminDashboard'
import CartPage from './pages/CartPage'

function HomePage() {
  return (
    <div className="app">
      <Navigation />
      <Hero />
      <Categories />
      <FeaturedProducts />
      <WhyChooseUs />
      <BusinessClients />
      <Footer />
    </div>
  )
}

function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ''}>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <Routes>
              <Route path="/"          element={<HomePage />} />
              <Route path="/login"     element={<Login />} />
              <Route path="/dashboard" element={<UserDashboard />} />
              <Route path="/admin"     element={<AdminDashboard />} />
              <Route path="/cart"      element={<CartPage />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  )
}

export default App
