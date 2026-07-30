import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { PlayCircle, Sun, CloudRain, PartyPopper, Car, Zap, Thermometer, DollarSign, BarChart3, TrendingUp, Loader, AlertCircle, Sliders } from 'lucide-react'
import { api } from '../lib/api'
import { formatCurrency, formatNumber } from '../lib/utils'
import AreaChart from '../components/charts/AreaChart'
import BarChart from '../components/charts/BarChart'

const hours = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`)

const scenarioMeta = [
  { id: 'normal', name: 'Normal Day', icon: 'Sun' },
  { id: 'summer', name: 'Summer', icon: 'Thermometer' },
  { id: 'rain', name: 'Heavy Rain', icon: 'CloudRain' },
  { id: 'festival', name: 'Festival', icon: 'PartyPopper' },
  { id: 'ev', name: 'High EV Charging', icon: 'Car' },
  { id: 'fault', name: 'Transformer Fault', icon: 'Zap' },
]

const iconMap: Record<string, React.ElementType> = {
  Sun, Thermometer, CloudRain, PartyPopper, Car, Zap,
}

const colors = ['#00bfff', '#f59e0b', '#60a5fa', '#f472b6', '#34d399', '#ef4444']

interface ScenarioData {
  id: string
  name: string
  icon: string
  prediction: number
  bill: number
  demand: number
  savings: number
  hourly?: { time: string; demand: number }[]
  running?: boolean
}

export default function Simulation() {
  const [activeIdx, setActiveIdx] = useState(0)
  const [baseLoad, setBaseLoad] = useState('')
  const [scenarios, setScenarios] = useState<ScenarioData[]>(
    scenarioMeta.map(s => ({ ...s, prediction: 0, bill: 0, demand: 0, savings: 0 }))
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const runSimulation = async (id: string) => {
    const load = parseFloat(baseLoad)
    if (!load || load <= 0) {
      setError('Enter your monthly consumption (kWh) first')
      return
    }
    setScenarios(prev => prev.map(s => s.id === id ? { ...s, running: true } : s))
    setError('')
    try {
      const res = await api.simulation(id, load)
      if (res.hourly) {
        setScenarios(prev => prev.map(s => s.id === id ? {
          ...s,
          prediction: res.prediction,
          bill: res.bill,
          demand: res.demand,
          savings: res.savings,
          hourly: res.hourly,
          running: false,
        } : s))
      }
    } catch (e: any) {
      setError(e.message || 'Simulation failed — check your connection')
      setScenarios(prev => prev.map(s => s.id === id ? { ...s, running: false } : s))
    }
  }

  const runAll = async () => {
    const load = parseFloat(baseLoad)
    if (!load || load <= 0) {
      setError('Enter your monthly consumption (kWh) first')
      return
    }
    setLoading(true)
    setError('')
    for (const s of scenarioMeta) {
      await runSimulation(s.id)
    }
    setLoading(false)
  }

  const current = scenarios[activeIdx]
  const IconComponent = iconMap[current.icon]
  const hourlyData = current.hourly
    ? current.hourly.map(h => ({ name: h.time, value: h.demand }))
    : hours.map((h, i) => ({ name: h, value: 0 }))

  const anyRunning = scenarios.some(s => s.running)

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Scenario Simulation</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Enter your monthly consumption, pick a scenario, and see predicted outcomes</p>
      </div>

      <div className="glass-card p-4 lg:p-6">
        <div className="flex flex-col sm:flex-row items-end gap-4">
          <div className="flex-1 w-full">
            <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>
              <Sliders size={12} className="inline mr-1" />Your Monthly Consumption (kWh)
            </label>
            <input type="number" min={1} value={baseLoad} onChange={e => setBaseLoad(e.target.value)}
              placeholder="e.g. 1500"
              className="w-full px-3 py-2 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
          </div>
          <button onClick={runAll} disabled={anyRunning || !baseLoad}
            className="px-5 py-2 rounded-lg text-sm font-medium theme-text-primary bg-gradient-to-r from-primary-500 to-secondary-500 hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2 whitespace-nowrap">
            {anyRunning ? <Loader size={14} className="animate-spin" /> : <PlayCircle size={14} />}
            {anyRunning ? 'Running...' : 'Run All Scenarios'}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm p-3 rounded-lg" style={{ background: '#ef444415', color: '#ef4444' }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {scenarios.map((scenario, index) => {
          const Icon = iconMap[scenario.icon]
          const isActive = activeIdx === index
          return (
            <motion.button key={scenario.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => { setActiveIdx(index); if (!scenario.hourly && !scenario.running) runSimulation(scenario.id) }}
              className={`glass-card p-4 flex flex-col items-center gap-3 cursor-pointer transition-all duration-200 ${
                isActive ? 'border-primary-500 bg-primary-500/10 ring-1 ring-primary-500/30' : 'hover:border-white/20'
              }`}>
              <div className={`p-2.5 rounded-full transition-colors ${isActive ? 'bg-primary-500/20 text-primary-400' : 'theme-bg theme-text-secondary'}`}>
                {scenario.running ? <Loader size={22} className="animate-spin" /> : <Icon size={22} />}
              </div>
              <span className={`text-sm font-medium text-center leading-tight ${isActive ? 'theme-text-primary' : 'theme-text-secondary'}`}>
                {scenario.name}
              </span>
              {scenario.prediction > 0 && (
                <span className="text-[10px] opacity-60" style={{ color: 'var(--text-secondary)' }}>
                  {formatNumber(scenario.prediction)} kWh
                </span>
              )}
            </motion.button>
          )
        })}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Predicted Demand', value: current.prediction > 0 ? formatNumber(current.prediction) : '--', unit: 'kWh', icon: BarChart3, color: 'text-primary-400' },
          { label: 'Estimated Bill', value: current.bill > 0 ? formatCurrency(current.bill) : '--', icon: DollarSign, color: 'text-green-400' },
          { label: 'Peak Demand', value: current.demand > 0 ? formatNumber(current.demand) : '--', unit: 'kW', icon: TrendingUp, color: 'text-yellow-400' },
          { label: 'Potential Savings', value: current.savings > 0 ? formatCurrency(current.savings) : '--', icon: DollarSign, color: 'text-emerald-400' },
        ].map((metric, index) => (
          <motion.div key={metric.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }} className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{metric.label}</span>
              <metric.icon size={18} className={metric.color} />
            </div>
            <div className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{metric.value}</div>
            {metric.unit && <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{metric.unit}</div>}
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Hourly Demand Prediction</h3>
          <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)' }}>{current.name} scenario</p>
          {current.hourly ? (
            <AreaChart data={hourlyData} dataKey="value" color={colors[activeIdx]} />
          ) : (
            <div className="h-[300px] flex items-center justify-center text-sm" style={{ color: 'var(--text-secondary)' }}>
              Enter consumption and click "Run All Scenarios"
            </div>
          )}
        </div>
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Demand Comparison</h3>
          <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)' }}>Across all scenarios</p>
          {scenarios.some(s => s.prediction > 0) ? (
            <BarChart data={scenarios.map(s => ({ name: s.name.split(' ')[0], value: s.prediction }))} dataKey="value" color="#7c3aed" />
          ) : (
            <div className="h-[300px] flex items-center justify-center text-sm" style={{ color: 'var(--text-secondary)' }}>
              Enter consumption and click "Run All Scenarios"
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
