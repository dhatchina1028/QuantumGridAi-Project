import { useState } from 'react'
import { motion } from 'framer-motion'
import { Lock, Eye, EyeOff, Save, Loader } from 'lucide-react'

export default function ChangePassword({ addToast }: { addToast: (msg: string, type: 'success' | 'error' | 'info') => void }) {
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!oldPassword || !newPassword || !confirmPassword) {
      addToast('Please fill all fields', 'error'); return
    }
    if (newPassword !== confirmPassword) {
      addToast('New passwords do not match', 'error'); return
    }
    if (newPassword.length < 6) {
      addToast('New password must be at least 6 characters', 'error'); return
    }
    setSaving(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
      })
      const data = await res.json()
      if (res.ok) {
        addToast('Password changed successfully!', 'success')
        setOldPassword(''); setNewPassword(''); setConfirmPassword('')
      } else {
        addToast(data.detail || 'Failed to change password', 'error')
      }
    } catch {
      addToast('Network error', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 lg:p-6 max-w-lg mx-auto">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Change Password</h1>
        <p className="theme-text-secondary mt-1">Update your account password</p>
      </div>

      <div className="glass-card p-6 mt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm theme-text-secondary mb-1.5 block">Current Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-secondary" />
              <input type={showOld ? 'text' : 'password'} value={oldPassword} onChange={e => setOldPassword(e.target.value)} className="input-field pl-10 pr-10" placeholder="Enter current password" />
              <button type="button" onClick={() => setShowOld(!showOld)} className="absolute right-3 top-1/2 -translate-y-1/2 theme-text-secondary hover:theme-text-primary transition-colors" tabIndex={-1}>
                {showOld ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div>
            <label className="text-sm theme-text-secondary mb-1.5 block">New Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-secondary" />
              <input type={showNew ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} className="input-field pl-10 pr-10" placeholder="Min 6 characters" />
              <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 theme-text-secondary hover:theme-text-primary transition-colors" tabIndex={-1}>
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div>
            <label className="text-sm theme-text-secondary mb-1.5 block">Confirm New Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-secondary" />
              <input type={showConfirm ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="input-field pl-10 pr-10" placeholder="Repeat new password" />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 theme-text-secondary hover:theme-text-primary transition-colors" tabIndex={-1}>
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            {saving ? <Loader size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      </div>
    </motion.div>
  )
}
