import { useState, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar.jsx'
import HeroSlider from './components/HeroSlider.jsx'
import HeroFilterBar from './components/HeroFilterBar.jsx'
import About from './pages/About.jsx'
import Business from './pages/Business.jsx'
import Products from './pages/Products.jsx'
import Contact from './pages/Contact.jsx'
import Chat from './pages/Chat.jsx'
import AdminLogin from './pages/AdminLogin.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AdminGate from './components/AdminGate.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Checkout from './pages/Checkout.jsx'

export default function App() {
  const { user } = useAuth()
  const [activeSection, setActiveSection] = useState('home')
  const [heroFilters, setHeroFilters] = useState({})
  const location = useLocation()

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setActiveSection(id)
  }

  const MainSPA = () => {
    useEffect(() => {
      const target = location.state?.target
      if (target) {
        setTimeout(() => {
          const el = document.getElementById(target)
          el?.scrollIntoView({ behavior: 'smooth' })
        }, 0)
      }
    }, [location.state])

    return (
      <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Navbar scrollTo={scrollTo} activeSection={activeSection} />
      <section id="home" className="relative bg-black text-white">
        <HeroSlider onFilterChange={setHeroFilters} />
        <HeroFilterBar onFilterChange={setHeroFilters} />
      </section>
      <section id="about" className="py-20 px-4 bg-black text-white">
        <div className="mx-auto max-w-6xl">
          <About />
        </div>
      </section>
      <section id="products" className="py-20 px-4 bg-white">
        <div className="mx-auto max-w-6xl">
          <Products filters={heroFilters} />
        </div>
      </section>
      <section id="contact" className="py-20 px-4">
        <div className="mx-auto max-w-6xl">
          <Contact />
        </div>
      </section>
      <section id="chat" className="py-20 px-4 bg-neutral-100">
        <div className="mx-auto max-w-6xl">
          <Chat />
        </div>
      </section>
      <footer className="border-t bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-neutral-600 flex items-center justify-between">
          <p>© {new Date().getFullYear()} threadswear.pk • Crafted with care</p>
          <div className="flex items-center gap-2 text-xs">
            <span className="h-2 w-2 rounded-full bg-brand-500" />
            Live bidding enabled
          </div>
        </div>
      </footer>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/admin/*" element={<AdminGate />} />
      <Route
        path="/login"
        element={
          <div className="min-h-screen bg-neutral-50 text-neutral-900 flex items-center justify-center">
            <Login />
          </div>
        }
      />
      <Route
        path="/signup"
        element={
          <div className="min-h-screen bg-neutral-50 text-neutral-900 flex items-center justify-center">
            <Signup />
          </div>
        }
      />
      <Route
        path="/checkout"
        element={
          <div className="min-h-screen bg-neutral-50 text-neutral-900">
            <Checkout />
          </div>
        }
      />
      <Route
        path="/business"
        element={
          <div className="min-h-screen bg-neutral-50 text-neutral-900">
            <Navbar scrollTo={scrollTo} activeSection={activeSection} />
            <div className="py-10">
              <Business />
            </div>
            <footer className="border-t bg-white">
              <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-neutral-600 flex items-center justify-between">
                <p>© {new Date().getFullYear()} threadswear.pk • Crafted with care</p>
                <div className="flex items-center gap-2 text-xs">
                  <span className="h-2 w-2 rounded-full bg-brand-500" />
                  Live bidding enabled
                </div>
              </div>
            </footer>
          </div>
        }
      />
      <Route path="/*" element={<MainSPA />} />
    </Routes>
  )
}
