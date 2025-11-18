import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar({ scrollTo, activeSection }) {
  const { user, loginWithGoogle, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const linkClass = (id) =>
    `text-sm font-medium px-3 py-2 rounded-full hover:bg-neutral-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ` +
    (activeSection === id ? 'text-black' : 'text-neutral-800')

  const goToSection = (id) => {
    if (location.pathname !== '/') {
      navigate('/', { state: { target: id } })
    } else {
      scrollTo(id)
    }
  }

  return (
    <div className={`sticky top-0 z-50 border-b bg-white/80 backdrop-blur ${scrolled ? 'shadow-sm' : ''}`}>
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2" aria-label="Home">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-black text-white font-bold shadow-sm animate-pulse-soft">TW</span>
          <span className="text-2xl font-extrabold tracking-tight hover:opacity-80 transition animate-fadeUp">threadswear.pk</span>
        </Link>

        <nav className="hidden md:flex items-center gap-2" role="navigation" aria-label="Main navigation">
          <button onClick={() => goToSection('home')} className={linkClass('home') + ' animate-fadeUp'}>Home</button>
          <button onClick={() => goToSection('about')} className={linkClass('about') + ' animate-fadeUp'}>About</button>
          <button onClick={() => goToSection('products')} className={linkClass('products') + ' animate-fadeUp'}>Products</button>
          <button onClick={() => goToSection('contact')} className={linkClass('contact') + ' animate-fadeUp'}>Contact Us</button>
          <button onClick={() => goToSection('chat')} className={linkClass('chat') + ' animate-fadeUp'}>Chat</button>
        </nav>

        <div className="flex items-center gap-2">
            <button className="hidden md:flex items-center gap-2 text-sm px-3 py-2 rounded-full border border-neutral-300 hover:bg-neutral-100 hover:lift" title="Search" onClick={() => { goToSection('products'); try { window.dispatchEvent(new CustomEvent('products:focusSearch')) } catch {} }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>Search</span>
          </button>
          {user ? (
            <button className="text-sm px-3 py-2 rounded-full border border-neutral-300 hover:bg-neutral-100 hover:lift" onClick={logout}>Logout</button>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <NavLink to="/signup" className={({ isActive }) => `text-sm px-3 py-2 rounded-full ${isActive ? 'bg-black text-white' : 'bg-neutral-900 text-white hover:bg-black'} hover:lift`}>Sign up</NavLink>
              <NavLink to="/login" className={({ isActive }) => `text-sm px-3 py-2 rounded-full border border-neutral-300 hover:bg-neutral-100 ${isActive ? 'text-black' : ''} hover:lift`}>Login</NavLink>
            </div>
          )}
          <button
            className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-md border hover:bg-neutral-100"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t bg-white">
          <nav className="px-4 py-3 flex flex-col gap-2" role="navigation" aria-label="Mobile navigation">
            <button onClick={() => { goToSection('home'); setOpen(false); }} className={linkClass('home')}>Home</button>
            <button onClick={() => { goToSection('about'); setOpen(false); }} className={linkClass('about')}>About</button>
            <button onClick={() => { goToSection('products'); setOpen(false); }} className={linkClass('products')}>Products</button>
            <button onClick={() => { goToSection('contact'); setOpen(false); }} className={linkClass('contact')}>Contact Us</button>
            <button onClick={() => { goToSection('chat'); setOpen(false); }} className={linkClass('chat')}>Chat</button>
            {!user && (
              <div className="flex items-center gap-2 pt-2">
                <NavLink to="/signup" onClick={() => setOpen(false)} className={({ isActive }) => `text-sm px-3 py-2 rounded-full transition-colors ${isActive ? 'bg-black text-white' : 'bg-neutral-900 text-white hover:bg-black'}`}>Sign up</NavLink>
                <NavLink to="/login" onClick={() => setOpen(false)} className={({ isActive }) => `text-sm px-3 py-2 rounded-full border border-neutral-300 hover:bg-neutral-100 transition-colors ${isActive ? 'text-black' : ''}`}>Login</NavLink>
              </div>
            )}
          </nav>
        </div>
      )}
    </div>
  )
}