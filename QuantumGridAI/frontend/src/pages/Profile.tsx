import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Mail, Globe, Home, Users, DollarSign, Battery, Save, Loader, Key } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Profile({ addToast }: { addToast: (msg: string, type: 'success' | 'error' | 'info') => void }) {
  const { user, updateProfile, loading: authLoading } = useAuth()
  const [form, setForm] = useState({ name: '', country: '', house_type: '', family_members: 1, monthly_usage: 0, electricity_tariff: 0, power_backup: 'No Backup' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        country: user.country || '',
        house_type: user.house_type || '',
        family_members: user.family_members || 1,
        monthly_usage: user.monthly_usage || 0,
        electricity_tariff: user.electricity_tariff || 0,
        power_backup: user.power_backup || 'No Backup',
      })
    }
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateProfile(form)
      addToast('Profile updated successfully!', 'success')
    } catch (err: any) {
      addToast(err.message || 'Update failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (authLoading) return <div className="flex items-center justify-center h-64"><Loader size={32} className="animate-spin text-primary-500" /></div>

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Profile Settings</h1>
        <p className="theme-text-secondary mt-1">Manage your account and energy profile</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 lg:col-span-1">
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center mx-auto mb-4">
              <User size={36} className="theme-text-primary" />
            </div>
            <h2 className="text-xl font-bold theme-text-primary">{user?.name}</h2>
            <p className="theme-text-secondary text-sm">{user?.email}</p>
            <div className="mt-4 space-y-2 text-sm theme-text-secondary">
              <p><Mail size={14} className="inline mr-2" />{user?.email}</p>
              <p><Globe size={14} className="inline mr-2" />{user?.country || 'Not set'}</p>
              <p><Home size={14} className="inline mr-2" />{user?.house_type || 'Not set'}</p>
              <p><Battery size={14} className="inline mr-2" />{user?.power_backup}</p>
            </div>
          </div>
        </div>

        <div className="glass-card p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold theme-text-primary mb-4 flex items-center gap-2"><User size={18} className="text-primary-500" /> Edit Profile</h2>
          <div className="mb-4 p-3 rounded-lg bg-primary-500/10 border border-primary-500/20">
            <Link to="/change-password" className="flex items-center gap-2 text-sm text-primary-500 hover:underline">
              <Key size={16} /> Change Password
            </Link>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-sm theme-text-secondary mb-1.5 block">Full Name</label>
                <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="text-sm theme-text-secondary mb-1.5 block"><Globe size={14} className="inline mr-1" />Country</label>
                <input type="text" value={form.country} onChange={e => setForm(f => ({ ...f, country: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="text-sm theme-text-secondary mb-1.5 block"><Home size={14} className="inline mr-1" />House Type</label>
                <select value={form.house_type} onChange={e => setForm(f => ({ ...f, house_type: e.target.value }))} className="input-field">
                  <option value="">Select...</option><option>Apartment</option><option>Independent House</option><option>Villa</option><option>Duplex</option>
                </select>
              </div>
              <div>
                <label className="text-sm theme-text-secondary mb-1.5 block"><Users size={14} className="inline mr-1" />Family Members</label>
                <input type="number" min={1} value={form.family_members} onChange={e => setForm(f => ({ ...f, family_members: parseInt(e.target.value) || 1 }))} className="input-field" />
              </div>
              <div>
                <label className="text-sm theme-text-secondary mb-1.5 block"><DollarSign size={14} className="inline mr-1" />Monthly Usage (kWh)</label>
                <input type="number" min={0} value={form.monthly_usage} onChange={e => setForm(f => ({ ...f, monthly_usage: parseFloat(e.target.value) || 0 }))} className="input-field" />
              </div>
              <div>
                <label className="text-sm theme-text-secondary mb-1.5 block"><DollarSign size={14} className="inline mr-1" />Tariff (₹/kWh)</label>
                <input type="number" step="0.01" min={0} value={form.electricity_tariff} onChange={e => setForm(f => ({ ...f, electricity_tariff: parseFloat(e.target.value) || 0 }))} className="input-field" />
              </div>
              <div className="col-span-2">
                <label className="text-sm theme-text-secondary mb-1.5 block"><Battery size={14} className="inline mr-1" />Power Backup Type</label>
                <select value={form.power_backup} onChange={e => setForm(f => ({ ...f, power_backup: e.target.value }))} className="input-field">
                  <option>No Backup</option><option>Inverter</option><option>Solar + Inverter</option><option>Generator</option>
                </select>
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  )
}
