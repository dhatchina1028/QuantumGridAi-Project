import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, Lightbulb, Zap, Home, AlertCircle, CheckCircle, RefreshCw, Loader, Brain } from 'lucide-react'
import { api } from '../lib/api'
import BarChart from '../components/charts/BarChart'
import AreaChart from '../components/charts/AreaChart'
import { useAuth } from '../context/AuthContext'
import { formatCurrency } from '../lib/utils'

export default function Wastage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [usageInput, setUsageInput] = useState('1200, 1450, 1300, 1600, 1400, 1550, 1250, 1800, 1350, 1500')

  const handleDetect = async () => {
    setLoading(true)
    try {
      const values = usageInput.split(',').map(v => parseFloat(v.trim())).filter(v => !isNaN(v))
      if (values.length < 3) return
      const res = await api.wastage({ consumption_data: values })
      setData(res)
    } catch {}
    setLoading(false)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 lg:p-6 space-y-4 lg:space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Wastage Detection</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Detect abnormal usage and identify energy-wasting appliances</p>
      </div>

      <div className="glass-card p-4 lg:p-6">
        <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Consumption data (comma-separated kWh)</label>
        <div className="flex gap-3">
          <input type="text" value={usageInput} onChange={e => setUsageInput(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
            placeholder="1200, 1300, 1400, ..." />
          <button onClick={handleDetect} disabled={loading}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2">
            {loading ? <Loader size={14} className="animate-spin" /> : <RefreshCw size={14} />} Detect
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4">
        {(data ? [
          { label: 'Normal Usage', value: `${data.normal_usage} kWh`, icon: CheckCircle, color: '#22c55e' },
          { label: 'Abnormal Usage', value: `${data.abnormal_usage} kWh`, icon: AlertTriangle, color: '#ef4444' },
          { label: 'Wastage Cost', value: `₹${data.total_wastage_cost}/mo`, icon: AlertCircle, color: '#f59e0b' },
        ] : [
          { label: 'Normal Usage', value: '--', icon: CheckCircle, color: '#22c55e' },
          { label: 'Abnormal Usage', value: '--', icon: AlertTriangle, color: '#ef4444' },
          { label: 'Wastage Cost', value: '--', icon: AlertCircle, color: '#f59e0b' },
        ]).map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }} whileHover={{ y: -2 }} className="glass-card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${card.color}15` }}>
              <card.icon size={18} style={{ color: card.color }} />
            </div>
            <div>
              <div className="text-lg lg:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{card.value}</div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{card.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {data && data.anomalies && data.anomalies.length > 0 && (
        <div>
          <AnimatePresence mode="popLayout">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4">
              {data.anomalies.map((item: any, idx: number) => (
                <motion.div key={idx} layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3, delay: idx * 0.06 }}
                  className="glass-card p-4 border-l-4 border-l-red-500/50">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                        <AlertTriangle size={14} className="text-red-400" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{item.possible_appliance}</h3>
                        <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>Index #{item.index}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-red-400">{item.value} kWh</div>
                      <div className="text-[10px]" style={{ color: '#f59e0b' }}>{formatCurrency(item.estimated_wastage)}</div>
                    </div>
                  </div>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{item.recommendation}</p>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        {data && data.appliance_comparison && (
          <div className="glass-card p-4 lg:p-6">
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Normal vs Abnormal Usage by Appliance</h3>
            <BarChart data={data.appliance_comparison} dataKey="abnormal" color="#ef4444" />
          </div>
        )}

        {data && data.wastage_trend && data.wastage_trend.length > 0 && (
          <div className="glass-card p-4 lg:p-6">
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Usage Trend & Mean</h3>
            <AreaChart data={data.wastage_trend.map((p: any) => ({ name: `#${p.index}`, value: p.consumption, mean: p.mean }))} dataKey="value" color="#f59e0b" />
          </div>
        )}
      </div>
    </motion.div>
  )
}
