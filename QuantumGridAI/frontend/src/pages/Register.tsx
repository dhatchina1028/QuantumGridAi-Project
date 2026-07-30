import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Mail, Lock, User, Globe, Home, Users, DollarSign, Battery, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Register({ addToast }: { addToast: (msg: string, type: 'success' | 'error' | 'info') => void }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', country: '', house_type: '', family_members: 1, monthly_usage: 0, electricity_tariff: 0, power_backup: 'No Backup' })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleChange = (field: string, value: any) => setForm(f => ({ ...f, [field]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) { addToast('Please fill required fields', 'error'); return }
    if (form.password !== form.confirmPassword) { addToast('Passwords do not match', 'error'); return }
    if (form.password.length < 6) { addToast('Password must be at least 6 characters', 'error'); return }
    setLoading(true)
    try {
      await register({ name: form.name, email: form.email, password: form.password, country: form.country, house_type: form.house_type, family_members: form.family_members, monthly_usage: form.monthly_usage, electricity_tariff: form.electricity_tariff, power_backup: form.power_backup })
      addToast('Registration successful!', 'success')
      navigate('/dashboard')
    } catch (err: any) {
      addToast(err.message || 'Registration failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-20 pb-10">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg">
        <div className="glass-card p-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg rotate-45 flex items-center justify-center">
                <Zap className="w-5 h-5 theme-text-primary -rotate-45" />
              </div>
              <span className="text-xl font-bold"><span className="gradient-text">Quantum</span>Grid<span className="text-primary-500">AI</span></span>
            </div>
            <h1 className="text-2xl font-bold theme-text-primary">Create Account</h1>
            <p className="theme-text-secondary text-sm mt-1">Set up your energy profile</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-sm theme-text-secondary mb-1.5 block">Full Name *</label>
                <div className="relative"><User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-secondary" /><input type="text" value={form.name} onChange={e => handleChange('name', e.target.value)} className="input-field pl-10" placeholder="John Doe" /></div>
              </div>
              <div className="col-span-2">
                <label className="text-sm theme-text-secondary mb-1.5 block">Email *</label>
                <div className="relative"><Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-secondary" /><input type="email" value={form.email} onChange={e => handleChange('email', e.target.value)} className="input-field pl-10" placeholder="you@example.com" /></div>
              </div>
              <div>
                <label className="text-sm theme-text-secondary mb-1.5 block">Password *</label>
                <div className="relative"><Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-secondary" /><input type={showPassword ? 'text' : 'password'} value={form.password} onChange={e => handleChange('password', e.target.value)} className="input-field pl-10 pr-10" placeholder="Min 6 chars" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 theme-text-secondary hover:theme-text-primary transition-colors" tabIndex={-1}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm theme-text-secondary mb-1.5 block">Confirm Password *</label>
                <div className="relative"><Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-secondary" /><input type={showConfirm ? 'text' : 'password'} value={form.confirmPassword} onChange={e => handleChange('confirmPassword', e.target.value)} className="input-field pl-10 pr-10" placeholder="Repeat password" />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 theme-text-secondary hover:theme-text-primary transition-colors" tabIndex={-1}>
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm theme-text-secondary mb-1.5 block"><Globe size={14} className="inline mr-1" />Country</label>
                <input type="text" value={form.country} onChange={e => handleChange('country', e.target.value)} className="input-field" placeholder="India" />
              </div>
              <div>
                <label className="text-sm theme-text-secondary mb-1.5 block"><Home size={14} className="inline mr-1" />House Type</label>
                <select value={form.house_type} onChange={e => handleChange('house_type', e.target.value)} className="input-field">
                  <option value="">Select...</option><option value="Apartment">Apartment</option><option value="Independent House">Independent House</option><option value="Villa">Villa</option><option value="Duplex">Duplex</option>
                </select>
              </div>
              <div>
                <label className="text-sm theme-text-secondary mb-1.5 block"><Users size={14} className="inline mr-1" />Family Members</label>
                <input type="number" min={1} value={form.family_members} onChange={e => handleChange('family_members', parseInt(e.target.value) || 1)} className="input-field" />
              </div>
              <div>
                <label className="text-sm theme-text-secondary mb-1.5 block"><DollarSign size={14} className="inline mr-1" />Monthly Usage (kWh)</label>
                <input type="number" min={0} value={form.monthly_usage} onChange={e => handleChange('monthly_usage', parseFloat(e.target.value) || 0)} className="input-field" placeholder="e.g. 1500" />
              </div>
              <div>
                <label className="text-sm theme-text-secondary mb-1.5 block"><DollarSign size={14} className="inline mr-1" />Tariff (₹/kWh)</label>
                <input type="number" step="0.01" min={0} value={form.electricity_tariff} onChange={e => handleChange('electricity_tariff', parseFloat(e.target.value) || 0)} className="input-field" placeholder="e.g. 0.12" />
              </div>
              <div className="col-span-2">
                <label className="text-sm theme-text-secondary mb-1.5 block"><Battery size={14} className="inline mr-1" />Power Backup Type</label>
                <select value={form.power_backup} onChange={e => handleChange('power_backup', e.target.value)} className="input-field">
                  <option>No Backup</option><option>Inverter</option><option>Solar + Inverter</option><option>Generator</option>
                </select>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm theme-text-secondary mt-6">
            Already have an account? <Link to="/login" className="text-primary-500 hover:underline">Sign In</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
