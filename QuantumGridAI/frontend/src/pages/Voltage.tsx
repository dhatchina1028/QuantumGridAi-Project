import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Zap, AlertTriangle, Activity, Plus, Loader, TrendingUp, Brain, Gauge } from 'lucide-react'
import { api } from '../lib/api'
import type { VoltageData } from '../types'
import AreaChart from '../components/charts/AreaChart'
import LineChart from '../components/charts/LineChart'

export default function Voltage({ addToast }: { addToast: (msg: string, type: 'success' | 'error' | 'info') => void }) {
  const [data, setData] = useState<VoltageData | null>(null)
  const [loading, setLoading] = useState(true)
  const [voltage, setVoltage] = useState('')
  const [frequency, setFrequency] = useState('')
  const [load, setLoad] = useState('')
  const [timeOfDay, setTimeOfDay] = useState(new Date().toTimeString().slice(0, 5))
  const [saving, setSaving] = useState(false)

  const fetchData = () => {
    api.voltage.get().then(d => { setData(d); setLoading(false) }).catch(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [])

  const handleRecord = async () => {
    if (!voltage) { addToast('Voltage reading is required', 'error'); return }
    setSaving(true)
    try {
      await api.voltage.record({
        voltage: parseFloat(voltage),
        grid_frequency: parseFloat(frequency) || 0,
        current_load: parseFloat(load) || 0,
        time_of_day: timeOfDay,
      })
      addToast('Voltage reading recorded!', 'success')
      setVoltage(''); setFrequency(''); setLoad('')
      fetchData()
    } catch { addToast('Failed to record', 'error') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Loader size={32} className="animate-spin text-primary-500" /></div>

  const chartData = data?.readings?.map(r => ({ name: r.time, value: r.voltage })) || []

  const avgV = data?.avg_voltage ?? 0
  const minV = data?.min_voltage ?? 0
  const maxV = data?.max_voltage ?? 0

  const aiPrediction = avgV > 0 ? (
    avgV < 210 ? `High risk of voltage drop in next ${Math.round(2 + (220 - avgV) / 10)} hours` :
    avgV < 220 ? `Moderate — voltage may drop 2-5V during peak load (4-7 PM)` :
    `Stable — no significant voltage drop expected in next 12 hours`
  ) : 'Add readings to enable AI prediction'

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
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Voltage Monitor</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Monitor voltage levels, detect anomalies, and predict drops using AI</p>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {[
          { label: 'Average Voltage', value: `${avgV.toFixed(1)} V`, sub: 'Last 24h', icon: Zap, color: avgV < 210 ? '#ef4444' : avgV < 220 ? '#f59e0b' : '#22c55e' },
          { label: 'Min / Max', value: `${minV.toFixed(0)} / ${maxV.toFixed(0)} V`, sub: 'Range', icon: Activity, color: '#00bfff' },
          { label: 'Abnormal Readings', value: `${data?.abnormal_count ?? 0}`, sub: `${data?.total_readings ?? 0} total`, icon: AlertTriangle, color: (data?.abnormal_count ?? 0) > 0 ? '#ef4444' : '#22c55e' },
          { label: 'Grid Health', value: avgV >= 220 ? 'Stable' : avgV >= 200 ? 'Fair' : 'Unstable', sub: `Risk: ${data?.current_risk ?? 'Unknown'}`, icon: Gauge, color: avgV >= 220 ? '#22c55e' : avgV >= 200 ? '#f59e0b' : '#ef4444' },
        ].map(card => (
          <motion.div key={card.label} whileHover={{ y: -2 }} className="glass-card p-4">
            <div className="flex items-center gap-2 mb-1">
              <card.icon size={14} style={{ color: card.color }} />
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{card.label}</span>
            </div>
            <div className="text-lg lg:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{card.value}</div>
            <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{card.sub}</div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <motion.div variants={itemVariants} className="glass-card p-4 lg:p-6 lg:col-span-2">
          <h3 className="text-base font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Activity size={16} className="text-primary-500" /> Voltage Trend
          </h3>
          {chartData.length > 0 ? (
            <LineChart data={chartData} lines={[{ key: 'value', color: '#f59e0b', name: 'Voltage' }]} height={250} />
          ) : (
            <div className="h-48 flex items-center justify-center text-sm" style={{ color: 'var(--text-secondary)' }}>No readings yet. Add your first voltage reading.</div>
          )}
        </motion.div>

        <motion.div variants={itemVariants} className="glass-card p-4 lg:p-6">
          <h3 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Plus size={16} className="text-primary-500" /> Record Reading
          </h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Voltage (V) *</label>
              <input type="number" step="0.1" value={voltage} onChange={e => setVoltage(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} placeholder="e.g. 230" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Frequency (Hz)</label>
                <input type="number" step="0.01" value={frequency} onChange={e => setFrequency(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} placeholder="50.00" />
              </div>
              <div>
                <label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Load (kW)</label>
                <input type="number" step="0.1" value={load} onChange={e => setLoad(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} placeholder="0.0" />
              </div>
            </div>
            <div>
              <label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Time</label>
              <input type="time" value={timeOfDay} onChange={e => setTimeOfDay(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
            </div>
            <button onClick={handleRecord} disabled={saving}
              className="w-full px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2">
              <Zap size={14} /> {saving ? 'Recording...' : 'Record'}
            </button>
          </div>
        </motion.div>
      </div>

      {/* AI Prediction */}
      <motion.div variants={itemVariants} className="glass-card p-4 lg:p-6">
        <h3 className="text-base font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Brain size={16} className="text-pink-500" /> AI Voltage Prediction
        </h3>
        <div className="flex items-start gap-3">
          <Brain size={20} className="text-pink-500 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm" style={{ color: 'var(--text-primary)' }}>{aiPrediction}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              Based on {data?.total_readings ?? 0} readings | Current: {avgV.toFixed(1)}V | Min: {minV.toFixed(0)}V | Max: {maxV.toFixed(0)}V
            </p>
          </div>
        </div>
      </motion.div>

      {/* Risk & Recent */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        {data && data.risk_distribution && data.risk_distribution.length > 0 && (
          <div className="glass-card p-4 lg:p-6">
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Risk Distribution</h3>
            <div className="space-y-3">
              {data.risk_distribution.map((r: any) => (
                <div key={r.name} className="flex items-center gap-3">
                  <span className="text-xs w-16" style={{ color: 'var(--text-secondary)' }}>{r.name}</span>
                  <div className="flex-1 rounded-full h-3" style={{ background: 'var(--input-bg)' }}>
                    <div className={`h-3 rounded-full ${r.name === 'High' ? 'bg-red-500' : r.name === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}`}
                      style={{ width: `${data.total_readings > 0 ? (r.value / data.total_readings) * 100 : 0}%` }} />
                  </div>
                  <span className="text-xs w-10 text-right" style={{ color: 'var(--text-primary)' }}>{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="glass-card p-4 lg:p-6">
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Recent Readings</h3>
          {data?.readings && data.readings.length > 0 ? (
            <div className="space-y-1.5">
              {data.readings.slice(-5).reverse().map((r: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-2 rounded-lg" style={{ background: 'var(--input-bg)' }}>
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{r.time}</span>
                  <span className="text-xs font-bold" style={{ color: r.voltage < 220 ? '#ef4444' : r.voltage < 230 ? '#f59e0b' : '#22c55e' }}>
                    {r.voltage} V
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-xs" style={{ color: 'var(--text-secondary)' }}>No readings yet</div>
          )}
        </div>
      </motion.div>

      {/* Alert */}
      {data && (data.abnormal_count ?? 0) > 0 && (
        <motion.div variants={itemVariants} className="glass-card p-4 lg:p-6 border-l-4 border-l-red-500">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Low Voltage Alert</h3>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                {data.abnormal_count} abnormal voltage readings detected. Possible causes: grid instability, high load demand, or transformer issues.
                Reduce heavy appliance usage during peak hours, consider voltage stabilizer installation.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
