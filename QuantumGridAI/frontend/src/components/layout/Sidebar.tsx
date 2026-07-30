import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, TrendingUp, BarChart3, AlertTriangle, PiggyBank,
  Calculator, Atom, PlayCircle, Info, Users, Zap, Battery, Activity,
  User, LogOut, Database,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const sidebarLinks = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Forecasting', path: '/forecast', icon: TrendingUp },
  { name: 'Historical Analysis', path: '/history', icon: BarChart3 },
  { name: 'Wastage Detection', path: '/wastage', icon: AlertTriangle },
  { name: 'Savings Predictor', path: '/savings', icon: PiggyBank },
  { name: 'Bill Estimator', path: '/bill', icon: Calculator },
  { name: 'Smart Inverter', path: '/inverter', icon: Battery },
  { name: 'Voltage Monitor', path: '/voltage', icon: Activity },
  { name: 'Quantum AI', path: '/quantum', icon: Atom },
  { name: 'Simulation', path: '/simulation', icon: PlayCircle },
  { name: 'Data Entry', path: '/data-entry', icon: Database },
]

const bottomLinks = [
  { name: 'Profile', path: '/profile', icon: User },
  { name: 'About', path: '/about', icon: Info },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation()
  const { user, logout } = useAuth()

  return (
    <motion.aside
      initial={{ width: collapsed ? 72 : 240 }}
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-screen backdrop-blur-xl border-r theme-border z-40 flex flex-col"
    >
      <div className="flex items-center gap-2 p-4 h-16 lg:h-20 border-b theme-border">
        <Link to="/" className="flex items-center gap-2">
          <div className="relative w-8 h-8 flex-shrink-0">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg rotate-45" />
            <Zap className="relative w-4 h-4 m-auto mt-[6px] text-white" />
          </div>
          {!collapsed && (
            <span className="text-sm font-bold whitespace-nowrap">
              <span className="gradient-text">Quantum</span>Grid<span className="text-primary-500">AI</span>
            </span>
          )}
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {sidebarLinks.map(link => {
          const Icon = link.icon
          const isActive = location.pathname === link.path
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                isActive
                  ? 'bg-gradient-to-r from-primary-500/20 to-secondary-500/20 text-primary-500 border border-primary-500/20'
                  : 'theme-text-secondary hover:theme-text-primary hover:opacity-80'
              }`}
            >
              <Icon size={18} className="flex-shrink-0" />
              {!collapsed && (
                <span className="text-sm font-medium whitespace-nowrap">{link.name}</span>
              )}
              {isActive && !collapsed && (
                <motion.div
                  layoutId="sidebar-indicator"
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500"
                />
              )}
            </Link>
          )
        })}
      </div>

      <div className="px-2 py-2 space-y-1 border-t theme-border">
        {bottomLinks.map(link => {
          const Icon = link.icon
          const isActive = location.pathname === link.path
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                isActive
                  ? 'bg-gradient-to-r from-primary-500/20 to-secondary-500/20 text-primary-500 border border-primary-500/20'
                  : 'theme-text-secondary hover:theme-text-primary hover:opacity-80'
              }`}
            >
              <Icon size={18} className="flex-shrink-0" />
              {!collapsed && <span className="text-sm font-medium whitespace-nowrap">{link.name}</span>}
            </Link>
          )
        })}
        {user && (
          <button onClick={logout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg theme-text-secondary hover:text-red-400 hover:opacity-80 transition-all w-full">
            <LogOut size={18} />
            {!collapsed && <span className="text-sm font-medium">Logout</span>}
          </button>
        )}
      </div>
    </motion.aside>
  )
}
