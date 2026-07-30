import { Routes, Route } from 'react-router-dom'
import { Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Forecast from './pages/Forecast'
import History from './pages/History'
import Wastage from './pages/Wastage'
import Savings from './pages/Savings'
import Bill from './pages/Bill'
import Quantum from './pages/Quantum'
import Simulation from './pages/Simulation'
import About from './pages/About'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import Profile from './pages/Profile'
import ChangePassword from './pages/ChangePassword'
import Inverter from './pages/Inverter'
import Voltage from './pages/Voltage'
import DataEntry from './pages/DataEntry'
import Navbar from './components/layout/Navbar'
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './components/layout/ProtectedRoute'
import ToastContainer from './components/ui/Toast'
import ChatBot from './components/chatbot/ChatBot'
import { useToast } from './hooks/useToast'
import { useAuth } from './context/AuthContext'

function AppContent() {
  const { toasts, addToast, removeToast } = useToast()
  const { token, loading } = useAuth()

  if (loading) return null

  return (
    <>
      <Routes>
        <Route path="/" element={token ? <Navigate to="/dashboard" replace /> : <><Navbar /><Landing /></>} />
        <Route path="/about" element={<><Navbar /><About /></>} />
        <Route path="/login" element={<><Navbar /><Login addToast={addToast} /></>} />
        <Route path="/register" element={<><Navbar /><Register addToast={addToast} /></>} />
        <Route path="/forgot-password" element={<><Navbar /><ForgotPassword addToast={addToast} /></>} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/forecast" element={<Forecast />} />
            <Route path="/history" element={<History />} />
            <Route path="/wastage" element={<Wastage />} />
            <Route path="/savings" element={<Savings />} />
            <Route path="/bill" element={<Bill />} />
            <Route path="/quantum" element={<Quantum />} />
            <Route path="/simulation" element={<Simulation />} />
            <Route path="/profile" element={<Profile addToast={addToast} />} />
            <Route path="/change-password" element={<ChangePassword addToast={addToast} />} />
            <Route path="/inverter" element={<Inverter addToast={addToast} />} />
            <Route path="/voltage" element={<Voltage addToast={addToast} />} />
            <Route path="/data-entry" element={<DataEntry addToast={addToast} />} />
          </Route>
        </Route>
      </Routes>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <ChatBot />
    </>
  )
}

export default function App() {
  return <AppContent />
}
