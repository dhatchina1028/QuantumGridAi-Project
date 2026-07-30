import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Menu, X, LogIn, UserPlus, User as UserIcon } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const navLinks = [
  { name: 'Dashboard', path: '/dashboard' },
  { name: 'Forecast', path: '/forecast' },
  { name: 'Analytics', path: '/history' },
  { name: 'Wastage', path: '/wastage' },
  { name: 'Savings', path: '/savings' },
  { name: 'Simulation', path: '/simulation' },
  { name: 'Quantum AI', path: '/quantum' },
]

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const { user } = useAuth()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => { setIsOpen(false) }, [location])

  const isHome = location.pathname === '/'

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled || !isHome
        ? 'backdrop-blur-xl border-b theme-border'
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="relative w-8 h-8 lg:w-10 lg:h-10">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg rotate-45 group-hover:rotate-[135deg] transition-all duration-500" />
              <Zap className="relative w-4 h-4 lg:w-5 lg:h-5 m-auto mt-[6px] lg:mt-[10px] text-white" />
            </div>
            <span className="text-lg lg:text-xl font-bold">
              <span className="gradient-text">Quantum</span>
              <span className="theme-text-primary">Grid</span>
              <span className="text-primary-500">AI</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  location.pathname === link.path
                    ? 'text-primary-500 bg-primary-500/10'
                    : 'theme-text-secondary hover:theme-text-primary hover:opacity-80'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/profile" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm theme-text-secondary hover:theme-text-primary hover:opacity-80 transition-all">
                <UserIcon size={16} />
                <span className="hidden sm:inline">{user.name}</span>
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm theme-text-secondary hover:theme-text-primary px-3 py-2 flex items-center gap-1">
                  <LogIn size={14} /> <span className="hidden sm:inline">Login</span>
                </Link>
                <Link to="/register" className="btn-primary text-sm !px-4 !py-2 flex items-center gap-1">
                  <UserPlus size={14} /> <span className="hidden sm:inline">Register</span>
                </Link>
              </>
            )}
            <button onClick={() => setIsOpen(!isOpen)} className="lg:hidden p-2 rounded-lg hover:opacity-80 transition-colors">
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t theme-border backdrop-blur-xl"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map(link => (
                <Link key={link.path} to={link.path}
                  className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    location.pathname === link.path ? 'text-primary-500 bg-primary-500/10' : 'theme-text-secondary hover:theme-text-primary hover:opacity-80'
                  }`}>{link.name}</Link>
              ))}
              {user ? (
                <Link to="/profile" className="block px-4 py-3 rounded-lg text-sm font-medium theme-text-secondary hover:theme-text-primary hover:opacity-80">Profile</Link>
              ) : (
                <>
                  <Link to="/login" className="block px-4 py-3 rounded-lg text-sm font-medium theme-text-secondary hover:theme-text-primary hover:opacity-80">Login</Link>
                  <Link to="/register" className="block px-4 py-3 rounded-lg text-sm font-medium text-primary-500 bg-primary-500/10">Register</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
