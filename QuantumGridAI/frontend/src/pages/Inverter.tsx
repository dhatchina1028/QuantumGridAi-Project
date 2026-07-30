import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Battery, Zap, Sun, Clock, TrendingUp, Activity, Save, Loader, Brain, ChevronDown } from 'lucide-react'
import { api } from '../lib/api'
import type { InverterData } from '../types'
import AreaChart from '../components/charts/AreaChart'

export default function Inverter({ addToast }: { addToast: (msg: string, type: 'success' | 'error' | 'info') => void }) {
  const [data, setData] = useState<InverterData>({ battery_capacity: 0, current_percentage: 0, charging_status: 'Idle', charging_rate: 0, current_load: 0, backup_time: 0, solar_generation: 0 })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.inverter.get().then(d => { setData(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.inverter.update(data)
      addToast('Inverter data updated!', 'success')
    } catch { addToast('Failed to update', 'error') }
    finally { setSaving(false) }
  }

  const handleChange = (field: string, value: number) => {
    const updated = { ...data, [field]: value }
    if (updated.battery_capacity > 0 && updated.current_percentage > 0) {
      const load = updated.current_load > 0 ? updated.current_load : 1
      updated.backup_time = Math.round((updated.battery_capacity * updated.current_percentage / 100) / load * 100) / 100
    }
    setData(updated)
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Loader size={32} className="animate-spin text-primary-500" /></div>

  const batteryHealth = Math.round(Math.min(100, data.current_percentage * (data.charging_status === 'Charging' ? 0.98 : 0.95)))
  const chargeTrend = Array.from({ length: 12 }, (_, i) => ({
    name: `${i * 2}:00`,
    value: Math.max(0, Math.min(100, Math.round(data.current_percentage + Math.sin(i * 0.8) * 15 - 5))),
  }))

  const aiRecs = [
    data.current_percentage < 30 ? 'Charge battery during off-peak hours (midnight-6 AM) to reduce tariff impact' : null,
    data.charging_status === 'Charging' && data.charging_rate < 2 ? 'Consider increasing charging rate for faster full charge' : null,
    data.current_load > 3 ? 'High load detected — consider shifting non-critical appliances to solar hours' : null,
    data.solar_generation > 0 && data.current_percentage < 90 ? 'Solar generation available — prioritize battery charging' : null,
    data.backup_time < 1 ? 'Backup time critically low — reduce load or charge battery' : null,
  ].filter(Boolean)

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="p-4 lg:p-6 space-y-4 lg:space-y-6">
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Smart Inverter</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Monitor and manage your inverter & battery system</p>
        </div>
        <button onClick={handleSave} disabled={saving}
          className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2">
          <Save size={14} /> {saving ? 'Saving...' : 'Save'}
        </button>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {[
          { label: 'Battery Capacity', value: `${data.battery_capacity} kWh`, icon: Battery, color: '#00bfff' },
          { label: 'Current Charge', value: `${data.current_percentage}%`, icon: Zap, color: '#22c55e' },
          { label: 'Backup Time', value: `${data.backup_time} hrs`, icon: Clock, color: '#f59e0b' },
          { label: 'Battery Health', value: `${batteryHealth}%`, icon: Activity, color: '#7c3aed' },
        ].map(card => (
          <motion.div key={card.label} whileHover={{ y: -2 }} className="glass-card p-4 flex items-center gap-3 lg:gap-4">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${card.color}15` }}>
              <card.icon size={18} style={{ color: card.color }} />
            </div>
            <div>
              <div className="text-lg lg:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{card.value}</div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{card.label}</div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        <motion.div variants={itemVariants} className="glass-card p-4 lg:p-6">
          <h3 className="text-base font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Inverter Details</h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Battery Capacity (kWh)</label>
              <input type="number" step="0.1" min={0} value={data.battery_capacity}
                onChange={e => handleChange('battery_capacity', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Current Battery Percentage</label>
              <div className="flex items-center gap-3">
                <input type="range" min={0} max={100} value={data.current_percentage}
                  onChange={e => handleChange('current_percentage', parseFloat(e.target.value))}
                  className="flex-1 accent-primary-500" />
                <span className="text-sm font-bold w-12 text-right" style={{ color: 'var(--text-primary)' }}>{Math.round(data.current_percentage)}%</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Charging Status</label>
                <select value={data.charging_status} onChange={e => setData(d => ({ ...d, charging_status: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
                  <option>Idle</option><option>Charging</option><option>Discharging</option>
                </select>
              </div>
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Charging Rate (kW)</label>
                <input type="number" step="0.1" min={0} value={data.charging_rate}
                  onChange={e => handleChange('charging_rate', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Current Load (kW)</label>
                <input type="number" step="0.1" min={0} value={data.current_load}
                  onChange={e => handleChange('current_load', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
              </div>
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}><Sun size={12} className="inline mr-1" />Solar (kWh)</label>
                <input type="number" step="0.1" min={0} value={data.solar_generation}
                  onChange={e => handleChange('solar_generation', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
              </div>
            </div>
            <div>
              <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Estimated Backup Time</label>
              <input type="text" value={`${data.backup_time} hours`} disabled
                className="w-full px-3 py-2 rounded-lg text-sm border bg-transparent opacity-70" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
            </div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-4 lg:space-y-6">
          <div className="glass-card p-4 lg:p-6">
            <h3 className="text-base font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Charge/Discharge Trend</h3>
            <div className="h-48">
              <AreaChart data={chargeTrend} dataKey="value" color={data.current_percentage > 60 ? '#22c55e' : '#f59e0b'} height={180} />
            </div>
          </div>

          <div className="glass-card p-4 lg:p-6">
            <h3 className="text-base font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Brain size={16} className="text-pink-500" /> AI Recommendations
            </h3>
            <div className="space-y-2">
              {aiRecs.length > 0 ? aiRecs.map((rec, i) => (
                <div key={i} className="flex items-start gap-2 text-xs p-2.5 rounded-lg" style={{ background: 'var(--input-bg)' }}>
                  <Brain size={12} className="mt-0.5 text-pink-500 flex-shrink-0" />
                  <span style={{ color: 'var(--text-primary)' }}>{rec}</span>
                </div>
              )) : (
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>No specific recommendations at this time.</p>
              )}
            </div>
            <div className="mt-3 pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Current: {data.charging_status} | Load: {data.current_load}kW | Backup: {data.backup_time}h
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
