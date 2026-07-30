import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Database, Plus, Save, Loader, Calendar, Zap, Battery, Thermometer, Droplets, Gauge, List } from 'lucide-react'
import { api } from '../lib/api'

interface EnergyDataRecord {
  id: number
  date: string
  daily_consumption: number
  weekly_consumption: number
  monthly_consumption: number
  yearly_consumption: number
  voltage: number
  current_load: number
  battery_percentage: number
  temperature: number
  humidity: number
}

export default function DataEntry({ addToast }: { addToast: (msg: string, type: 'success' | 'error' | 'info') => void }) {
  const [records, setRecords] = useState<EnergyDataRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    daily_consumption: '', weekly_consumption: '', monthly_consumption: '', yearly_consumption: '',
    voltage: '', current_load: '', battery_percentage: '', temperature: '', humidity: '',
  })

  const fetchRecords = () => {
    api.energyData.get().then(d => { setRecords(d); setLoading(false) }).catch(() => setLoading(false))
  }

  useEffect(() => { fetchRecords() }, [])

  const handleSave = async () => {
    if (!form.date) { addToast('Date is required', 'error'); return }
    setSaving(true)
    try {
      await api.energyData.add({
        date: form.date,
        daily_consumption: parseFloat(form.daily_consumption) || 0,
        weekly_consumption: parseFloat(form.weekly_consumption) || 0,
        monthly_consumption: parseFloat(form.monthly_consumption) || 0,
        yearly_consumption: parseFloat(form.yearly_consumption) || 0,
        voltage: parseFloat(form.voltage) || 0,
        current_load: parseFloat(form.current_load) || 0,
        battery_percentage: parseFloat(form.battery_percentage) || 0,
        temperature: parseFloat(form.temperature) || 0,
        humidity: parseFloat(form.humidity) || 0,
      })
      addToast('Energy data saved!', 'success')
      setShowForm(false)
      setForm({ date: new Date().toISOString().slice(0, 10), daily_consumption: '', weekly_consumption: '', monthly_consumption: '', yearly_consumption: '', voltage: '', current_load: '', battery_percentage: '', temperature: '', humidity: '' })
      fetchRecords()
    } catch { addToast('Failed to save', 'error') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Loader size={32} className="animate-spin text-primary-500" /></div>

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Energy Data Entry</h1>
          <p className="theme-text-secondary mt-1">Record daily, weekly, monthly, and yearly energy consumption</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> {showForm ? 'Close' : 'New Entry'}
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="glass-card p-6">
          <h3 className="text-lg font-semibold theme-text-primary mb-4 flex items-center gap-2"><Database size={18} className="text-primary-500" /> New Energy Data Record</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-sm theme-text-secondary mb-1 block"><Calendar size={14} className="inline mr-1" />Date *</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="text-sm theme-text-secondary mb-1 block"><Zap size={14} className="inline mr-1" />Daily Consumption (kWh)</label>
              <input type="number" step="0.1" value={form.daily_consumption} onChange={e => setForm(f => ({ ...f, daily_consumption: e.target.value }))} className="input-field" placeholder="0.0" />
            </div>
            <div>
              <label className="text-sm theme-text-secondary mb-1 block"><Zap size={14} className="inline mr-1" />Weekly Consumption (kWh)</label>
              <input type="number" step="0.1" value={form.weekly_consumption} onChange={e => setForm(f => ({ ...f, weekly_consumption: e.target.value }))} className="input-field" placeholder="0.0" />
            </div>
            <div>
              <label className="text-sm theme-text-secondary mb-1 block"><Zap size={14} className="inline mr-1" />Monthly Consumption (kWh)</label>
              <input type="number" step="0.1" value={form.monthly_consumption} onChange={e => setForm(f => ({ ...f, monthly_consumption: e.target.value }))} className="input-field" placeholder="0.0" />
            </div>
            <div>
              <label className="text-sm theme-text-secondary mb-1 block"><Zap size={14} className="inline mr-1" />Yearly Consumption (kWh)</label>
              <input type="number" step="0.1" value={form.yearly_consumption} onChange={e => setForm(f => ({ ...f, yearly_consumption: e.target.value }))} className="input-field" placeholder="0.0" />
            </div>
            <div>
              <label className="text-sm theme-text-secondary mb-1 block"><Gauge size={14} className="inline mr-1" />Voltage (V)</label>
              <input type="number" step="0.1" value={form.voltage} onChange={e => setForm(f => ({ ...f, voltage: e.target.value }))} className="input-field" placeholder="230.0" />
            </div>
            <div>
              <label className="text-sm theme-text-secondary mb-1 block"><Zap size={14} className="inline mr-1" />Current Load (kW)</label>
              <input type="number" step="0.1" value={form.current_load} onChange={e => setForm(f => ({ ...f, current_load: e.target.value }))} className="input-field" placeholder="0.0" />
            </div>
            <div>
              <label className="text-sm theme-text-secondary mb-1 block"><Battery size={14} className="inline mr-1" />Battery %</label>
              <input type="number" step="1" min={0} max={100} value={form.battery_percentage} onChange={e => setForm(f => ({ ...f, battery_percentage: e.target.value }))} className="input-field" placeholder="0" />
            </div>
            <div>
              <label className="text-sm theme-text-secondary mb-1 block"><Thermometer size={14} className="inline mr-1" />Temperature (°C)</label>
              <input type="number" step="0.1" value={form.temperature} onChange={e => setForm(f => ({ ...f, temperature: e.target.value }))} className="input-field" placeholder="25.0" />
            </div>
            <div>
              <label className="text-sm theme-text-secondary mb-1 block"><Droplets size={14} className="inline mr-1" />Humidity (%)</label>
              <input type="number" step="1" min={0} max={100} value={form.humidity} onChange={e => setForm(f => ({ ...f, humidity: e.target.value }))} className="input-field" placeholder="60" />
            </div>
          </div>
          <button onClick={handleSave} disabled={saving} className="btn-primary mt-4 flex items-center gap-2">
            <Save size={16} /> {saving ? 'Saving...' : 'Save Record'}
          </button>
        </motion.div>
      )}

      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold theme-text-primary mb-4 flex items-center gap-2">
          <List size={18} className="text-primary-500" /> Recent Energy Data
        </h3>
        {records.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="theme-text-secondary border-b theme-border">
                  <th className="text-left py-2 px-3">Date</th>
                  <th className="text-right py-2 px-3">Daily</th>
                  <th className="text-right py-2 px-3">Weekly</th>
                  <th className="text-right py-2 px-3">Monthly</th>
                  <th className="text-right py-2 px-3">Yearly</th>
                  <th className="text-right py-2 px-3">Voltage</th>
                  <th className="text-right py-2 px-3">Load</th>
                  <th className="text-right py-2 px-3">Battery</th>
                  <th className="text-right py-2 px-3">Temp</th>
                  <th className="text-right py-2 px-3">Humidity</th>
                </tr>
              </thead>
              <tbody>
                {records.slice(0, 20).map(r => (
                  <tr key={r.id} className="border-b theme-border hover:opacity-80 transition-colors">
                    <td className="py-2 px-3 theme-text-primary">{r.date}</td>
                    <td className="py-2 px-3 text-right theme-text-primary">{r.daily_consumption}</td>
                    <td className="py-2 px-3 text-right theme-text-primary">{r.weekly_consumption}</td>
                    <td className="py-2 px-3 text-right theme-text-primary">{r.monthly_consumption}</td>
                    <td className="py-2 px-3 text-right theme-text-primary">{r.yearly_consumption}</td>
                    <td className="py-2 px-3 text-right theme-text-primary">{r.voltage}</td>
                    <td className="py-2 px-3 text-right theme-text-primary">{r.current_load}</td>
                    <td className="py-2 px-3 text-right theme-text-primary">{r.battery_percentage}%</td>
                    <td className="py-2 px-3 text-right theme-text-primary">{r.temperature}°C</td>
                    <td className="py-2 px-3 text-right theme-text-primary">{r.humidity}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center theme-text-secondary py-12">No records yet. Add your first energy data entry above.</div>
        )}
      </div>
    </motion.div>
  )
}
