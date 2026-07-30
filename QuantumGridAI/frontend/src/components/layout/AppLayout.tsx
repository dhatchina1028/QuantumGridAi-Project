import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import Sidebar from './Sidebar'

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen bg-dark-500">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex-1 page-transition"
        style={{ marginLeft: collapsed ? 72 : 240, transition: 'margin-left 0.3s ease' }}
      >
        <div className="p-4 lg:p-8 pt-20 lg:pt-24">
          <Outlet />
        </div>
      </motion.main>
    </div>
  )
}
