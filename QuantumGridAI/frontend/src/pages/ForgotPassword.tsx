import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Mail, Send } from 'lucide-react'

export default function ForgotPassword({ addToast }: { addToast: (msg: string, type: 'success' | 'error' | 'info') => void }) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) { addToast('Please enter your email', 'error'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (res.ok) {
        setSent(true)
        addToast('Temporary password has been sent', 'success')
      } else {
        addToast(data.detail || 'Request failed', 'error')
      }
    } catch {
      addToast('Network error', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-20">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="glass-card p-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg rotate-45 flex items-center justify-center">
                <Zap className="w-5 h-5 theme-text-primary -rotate-45" />
              </div>
              <span className="text-xl font-bold"><span className="gradient-text">Quantum</span>Grid<span className="text-primary-500">AI</span></span>
            </div>
            <h1 className="text-2xl font-bold theme-text-primary">Forgot Password</h1>
            <p className="theme-text-secondary text-sm mt-1">{sent ? 'Check your email for the temporary password' : 'Enter your email to receive a temporary password'}</p>
          </div>

          {!sent ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm theme-text-secondary mb-1.5 block">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-secondary" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field pl-10" placeholder="you@example.com" />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                <Send size={16} /> {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          ) : (
            <div className="text-center">
              <p className="text-green-400 mb-4">Temporary password sent successfully!</p>
              <p className="theme-text-secondary text-sm mb-4">Use the temporary password to log in, then update your password in Profile settings.</p>
            </div>
          )}

          <p className="text-center text-sm theme-text-secondary mt-6">
            Remember your password? <Link to="/login" className="text-primary-500 hover:underline">Sign In</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
