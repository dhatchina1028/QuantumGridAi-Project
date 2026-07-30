import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import {
  Zap, DollarSign, Leaf, TrendingUp, Brain, Battery, AlertTriangle,
  Activity, Sun, Bell, User, SunDim, Moon, Database,
  BarChart3, Atom, PiggyBank, Clock, LayoutDashboard,
} from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { formatNumber, formatCurrency } from '../lib/utils'
import type { DashboardData, InverterData, VoltageData, QuantumResult } from '../types'
import AreaChartWidget from '../components/charts/AreaChart'
import BarChartWidget from '../components/charts/BarChart'
import LineChartWidget from '../components/charts/LineChart'
import { CardSkeleton, ChartSkeleton } from '../components/ui/LoadingSkeleton'

function useDateTime() {
  const [now, setNow] = useState(new Date())
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t) }, [])
  return now
}

function getGreeting(h: number) { return h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening' }

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
}
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}

export default function Dashboard() {
  const { user } = useAuth()
  const { theme, toggle: toggleTheme } = useTheme()
  const navigate = useNavigate()
  const now = useDateTime()

  const [dash, setDash] = useState<DashboardData | null>(null)
  const [inverterData, setInverter] = useState<InverterData | null>(null)
  const [voltageData, setVoltage] = useState<VoltageData | null>(null)
  const [quantum, setQuantum] = useState<QuantumResult | null>(null)
  const [wastageData, setWastage] = useState<any>(null)
  const [savingsData, setSavings] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [notifOpen, setNotifOpen] = useState(false)

  const [entryForm, setEntryForm] = useState({ consumption: '', voltage: '', battery: '' })
  const [entryLoading, setEntryLoading] = useState(false)
  const [entryMsg, setEntryMsg] = useState('')

  useEffect(() => {
    Promise.all([
      api.dashboard().catch(() => null as unknown as DashboardData),
      api.inverter.get().catch(() => null as unknown as InverterData),
      api.voltage.get().catch(() => null as unknown as VoltageData),
      api.quantum().catch(() => null as unknown as QuantumResult),
    ]).then(([d, i, v, q]) => {
      if (d) setDash(d)
      if (i) setInverter(i)
      if (v) setVoltage(v)
      if (q) setQuantum(q)
      setLoading(false)
    }).catch(() => setLoading(false))

    api.wastage({ consumption_data: [1200, 1450, 1300, 1600, 1400] }).then(setWastage).catch(() => {})
    api.savings({ monthly_consumption: user?.monthly_usage || 1500 }).then(setSavings).catch(() => {})
  }, [])

  const handleEntry = useCallback(async () => {
    const c = parseFloat(entryForm.consumption)
    if (!c || c <= 0) { setEntryMsg('Enter valid daily consumption'); return }
    setEntryLoading(true); setEntryMsg('')
    try {
      await api.energyData.add({ date: new Date().toISOString().slice(0, 10), daily_consumption: c, voltage: parseFloat(entryForm.voltage) || 0, battery_percentage: parseFloat(entryForm.battery) || 0 })
      setEntryMsg('Data saved! Refresh to see charts update.')
      setEntryForm({ consumption: '', voltage: '', battery: '' })
    } catch (e: any) { setEntryMsg(e.message || 'Save failed') }
    finally { setEntryLoading(false) }
  }, [entryForm])

  if (loading) return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="h-10 w-64 skeleton rounded-lg" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">{Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">{Array.from({ length: 6 }).map((_, i) => <ChartSkeleton key={i} />)}</div>
    </div>
  )

  const kpiCards = [
    { label: 'Current Consumption', value: `${formatNumber(dash?.current_consumption ?? 0)} kWh`, sub: `${getGreeting(now.getHours())}`, icon: Zap, color: '#00bfff', route: '/history' },
    { label: 'Forecast Demand', value: `${formatNumber(dash?.predicted_consumption ?? 0)} kWh`, sub: `${((dash?.accuracy ?? 0) >= 0 ? '+' : '')}${(dash?.accuracy ?? 0).toFixed(1)}% accuracy`, icon: TrendingUp, color: '#7c3aed', route: '/forecast' },
    { label: 'Monthly Bill', value: formatCurrency(dash?.bill ?? 0), sub: `${formatCurrency(dash?.savings ?? 0)} saved`, icon: DollarSign, color: '#10b981', route: '/savings' },
    { label: 'Battery', value: inverterData ? `${inverterData.current_percentage}%` : '--', sub: inverterData?.charging_status ?? '', icon: Battery, color: '#f59e0b', route: '/inverter' },
    { label: 'Voltage', value: voltageData ? `${voltageData.avg_voltage?.toFixed(1)}V` : '--', sub: voltageData?.current_risk ?? '', icon: Activity, color: '#ef4444', route: '/voltage' },
    { label: 'Carbon', value: `${dash?.carbon_reduction ?? 0} kg`, sub: 'reduced this month', icon: Leaf, color: '#22c55e', route: '/savings' },
    { label: 'Prediction Accuracy', value: `${((dash?.accuracy ?? 0)).toFixed(1)}%`, sub: 'model confidence', icon: Brain, color: '#f472b6', route: '/quantum' },
    { label: 'Energy Saved', value: `${formatNumber(dash?.savings ?? 0)} kWh`, sub: 'via smart optimization', icon: PiggyBank, color: '#06b6d4', route: '/savings' },
  ]

  const monthlyAll = dash?.monthly ?? []
  const peakMonthly = monthlyAll.length > 0 ? Math.max(...monthlyAll.map(m => m.demand)) : 0
  const avgMonthly = monthlyAll.length > 0 ? Math.round(monthlyAll.reduce((s, m) => s + m.demand, 0) / monthlyAll.length) : 0

  const voltageReadings = voltageData?.readings ?? []
  const voltageSeries = voltageReadings.slice(-12).map(r => ({ name: r.time, voltage: r.voltage }))

  const batteryPct = inverterData?.current_percentage ?? 0
  const chargeStatus = inverterData?.charging_status ?? ''

  const hasQuantum = quantum && !quantum.needs_more_data
  const accuracyGain = quantum?.accuracy_improvement ?? 0

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="p-4 lg:p-6 space-y-4 lg:space-y-6">

      {/* TOP BAR */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/20 to-secondary-500/20 flex items-center justify-center">
            <Zap className="text-primary-500" size={20} />
          </div>
          <div>
            <h1 className="text-xl lg:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {getGreeting(now.getHours())}, {user?.name || 'User'}
            </h1>
            <p className="text-xs lg:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              <span className="ml-2 font-mono">{now.toLocaleTimeString()}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="glass-card px-3 py-1.5 flex items-center gap-2">
            <Sun size={14} style={{ color: 'var(--text-secondary)' }} />
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Grid Connected</span>
          </div>
          <button onClick={toggleTheme} className="glass-card p-2 hover:border-primary-500/30 transition-all">
            {theme === 'dark' ? <SunDim size={16} className="text-yellow-500" /> : <Moon size={16} className="text-primary-500" />}
          </button>
          <div className="relative">
            <button onClick={() => setNotifOpen(o => !o)} className="glass-card p-2 hover:border-primary-500/30 transition-all relative">
              <Bell size={16} style={{ color: 'var(--text-secondary)' }} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <AnimatePresence>
              {notifOpen && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  className="absolute right-0 top-full mt-2 w-72 glass-card p-4 z-50">
                  <p className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Notifications</p>
                  <div className="space-y-2">
                    {[
                      { msg: 'Peak usage expected at 6 PM', t: '2m ago', c: '#00bfff' },
                      { msg: `Grid voltage ${voltageData ? voltageData.avg_voltage?.toFixed(1) + 'V' : 'normal'}`, t: '15m ago', c: '#22c55e' },
                      { msg: inverterData ? `Battery at ${inverterData.current_percentage}%` : 'No inverter data', t: '1h ago', c: '#f59e0b' },
                    ].map((n, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs">
                        <Bell size={12} className="mt-0.5" style={{ color: n.c }} />
                        <div><p style={{ color: 'var(--text-primary)' }}>{n.msg}</p><p style={{ color: 'var(--text-secondary)' }}>{n.t}</p></div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Link to="/profile" className="glass-card p-1.5 hover:border-primary-500/30 transition-all flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
              <User size={14} className="text-white" />
            </div>
            <span className="text-xs pr-1.5 hidden sm:inline" style={{ color: 'var(--text-primary)' }}>{user?.name?.split(' ')[0]}</span>
          </Link>
        </div>
      </motion.div>

      {/* DATA ENTRY MINI */}
      <motion.div variants={itemVariants} className="glass-card p-4 lg:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Database size={18} className="text-primary-500" />
            <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Quick Energy Entry</span>
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>— add today's data</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input value={entryForm.consumption} onChange={e => setEntryForm(p => ({ ...p, consumption: e.target.value }))}
              placeholder="kWh today" type="number" step="0.1"
              className="w-24 lg:w-28 px-3 py-1.5 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
            <input value={entryForm.voltage} onChange={e => setEntryForm(p => ({ ...p, voltage: e.target.value }))}
              placeholder="Voltage" type="number" step="0.1"
              className="w-20 lg:w-24 px-3 py-1.5 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
            <input value={entryForm.battery} onChange={e => setEntryForm(p => ({ ...p, battery: e.target.value }))}
              placeholder="Battery %" type="number" step="1" min="0" max="100"
              className="w-24 lg:w-28 px-3 py-1.5 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
            <button onClick={handleEntry} disabled={entryLoading}
              className="px-4 py-1.5 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-1.5">
              {entryLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Database size={14} />}
              Save
            </button>
            <Link to="/data-entry" className="text-xs underline" style={{ color: 'var(--text-secondary)' }}>Full form →</Link>
          </div>
        </div>
        {entryMsg && <p className={`text-xs mt-2 ${entryMsg.includes('fail') ? 'text-red-400' : 'text-green-400'}`}>{entryMsg}</p>}
      </motion.div>

      {/* SUMMARY CARDS */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-2.5 lg:gap-3">
        {kpiCards.map((card, i) => (
          <motion.div key={card.label} whileHover={{ y: -2 }} onClick={() => navigate(card.route)}
            className="glass-card p-3 lg:p-4 text-center group hover:border-primary-500/30 cursor-pointer">
            <div className="w-8 h-8 mx-auto rounded-lg flex items-center justify-center mb-1.5" style={{ background: `${card.color}15` }}>
              <card.icon size={14} color={card.color} />
            </div>
            <div className="text-lg lg:text-xl font-bold truncate" style={{ color: 'var(--text-primary)' }}>{card.value}</div>
            <div className="text-[10px] lg:text-xs truncate" style={{ color: 'var(--text-secondary)' }}>{card.label}</div>
            <div className="text-[9px] lg:text-[10px] truncate mt-0.5 opacity-60" style={{ color: 'var(--text-secondary)' }}>{card.sub}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* MAIN GRID */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">

        {/* Consumption Analytics */}
        <div onClick={() => navigate('/history')} className="xl:col-span-2 glass-card p-4 lg:p-6 cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap size={18} className="text-primary-500" />
              <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>Consumption Analytics</h3>
            </div>
            <span className="text-xs flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
              View all <BarChart3 size={12} />
            </span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>Daily Consumption</p>
              <AreaChartWidget data={dash?.daily ?? []} xKey="day" dataKey="demand" color="#00bfff" height={180} />
            </div>
            <div>
              <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>Weekly Consumption</p>
              <BarChartWidget data={dash?.weekly ?? []} xKey="week" dataKey="demand" color="#7c3aed" height={180} />
            </div>
          </div>
        </div>

        {/* Forecasting */}
        <div onClick={() => navigate('/forecast')} className="glass-card p-4 lg:p-6 cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp size={18} className="text-secondary-500" />
              <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>Forecast</h3>
            </div>
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Details →</span>
          </div>
          <LineChartWidget
            data={(dash?.future_prediction ?? []).length > 0 ? dash!.future_prediction.map(fp => ({ name: fp.year, demand: fp.demand })) : [
              { name: 'Current', demand: dash?.current_consumption ?? 0 },
              { name: 'Forecast', demand: dash?.predicted_consumption ?? 0 },
            ]}
            lines={[{ key: 'demand', color: '#7c3aed', name: 'Demand' }]}
            height={180}
          />
          {dash && (
            <div className="flex items-center justify-between mt-3 pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
              <div className="text-center">
                <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{formatNumber(dash.predicted_consumption)}</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Predicted kWh</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold" style={{ color: dash.accuracy >= 0 ? '#22c55e' : '#ef4444' }}>{dash.accuracy >= 0 ? '+' : ''}{dash.accuracy.toFixed(1)}%</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Confidence</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{formatCurrency(dash.bill)}</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Est. Bill</div>
              </div>
            </div>
          )}
        </div>

        {/* Historical Trends */}
        <div onClick={() => navigate('/history')} className="glass-card p-4 lg:p-6 cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 size={18} className="text-emerald-500" />
              <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>Historical Trends</h3>
            </div>
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>View →</span>
          </div>
          <LineChartWidget
            data={(dash?.monthly ?? []).map(m => ({ name: m.month, demand: m.demand, consumption: m.consumption }))}
            lines={[
              { key: 'demand', color: '#00bfff', name: 'Demand' },
              { key: 'consumption', color: '#7c3aed', name: 'Consumption' },
            ]}
            height={180}
          />
          <div className="flex items-center justify-between mt-3 pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
            <div className="text-center">
              <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{monthlyAll.length}</div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Months</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{formatNumber(peakMonthly)}</div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Peak kWh</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{formatNumber(avgMonthly)}</div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Avg kWh</div>
            </div>
          </div>
        </div>

        {/* Voltage Monitoring */}
        <div onClick={() => navigate('/voltage')} className="glass-card p-4 lg:p-6 cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity size={18} className="text-red-500" />
              <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>Voltage Monitor</h3>
            </div>
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Details →</span>
          </div>
          {voltageData ? (
            <>
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center text-lg font-bold"
                  style={{ background: `${voltageData.avg_voltage < 210 ? '#ef444415' : '#10b98115'}`, color: voltageData.avg_voltage < 210 ? '#ef4444' : '#10b981' }}>
                  {voltageData.avg_voltage?.toFixed(0) ?? '--'}V
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`text-xs font-medium ${voltageData.current_risk === 'High' ? 'text-red-400' : voltageData.current_risk === 'Low' ? 'text-yellow-400' : 'text-green-400'}`}>
                    {voltageData.current_risk ?? 'Unknown'}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Grid: {voltageData.avg_voltage >= 220 ? 'Stable' : voltageData.avg_voltage >= 200 ? 'Fair' : 'Unstable'}</div>
                </div>
              </div>
              {voltageSeries.length > 0 ? (
                <LineChartWidget data={voltageSeries} lines={[{ key: 'voltage', color: '#ef4444', name: 'Voltage' }]} height={120} />
              ) : (
                <div className="h-[120px] flex items-center justify-center text-xs" style={{ color: 'var(--text-secondary)' }}>No readings yet</div>
              )}
            </>
          ) : (
            <div className="h-[140px] flex items-center justify-center text-xs" style={{ color: 'var(--text-secondary)' }}>No voltage data</div>
          )}
        </div>

        {/* Smart Inverter */}
        <div onClick={() => navigate('/inverter')} className="glass-card p-4 lg:p-6 cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Battery size={18} className="text-amber-500" />
              <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>Smart Inverter</h3>
            </div>
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Details →</span>
          </div>
          {inverterData ? (
            <>
              <div className="flex items-center gap-4 mb-3">
                <div className="relative w-14 h-14">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="2" />
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="#f59e0b" strokeWidth="2"
                      strokeDasharray={`${batteryPct} ${100 - batteryPct}`} strokeLinecap="round" />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-bold" style={{ color: batteryPct > 20 ? '#f59e0b' : '#ef4444' }}>
                    {batteryPct}%
                  </span>
                </div>
                <div className="flex-1 min-w-0 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                  <span style={{ color: 'var(--text-secondary)' }}>Status:</span>
                  <span className="font-medium" style={{ color: chargeStatus === 'charging' ? '#22c55e' : 'var(--text-primary)' }}>{chargeStatus}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>Backup:</span>
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{inverterData.backup_time}h</span>
                  <span style={{ color: 'var(--text-secondary)' }}>Load:</span>
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{inverterData.current_load}W</span>
                  <span style={{ color: 'var(--text-secondary)' }}>Capacity:</span>
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{inverterData.battery_capacity}Ah</span>
                </div>
              </div>
              <div className="text-xs p-2 rounded-lg" style={{ background: chargeStatus === 'discharging' && batteryPct < 30 ? '#ef444415' : '#10b98115', color: chargeStatus === 'discharging' && batteryPct < 30 ? '#ef4444' : '#10b981' }}>
                {batteryPct < 20 ? 'Critical — charge immediately' :
                 batteryPct < 40 ? 'Low — charge during off-peak' :
                 chargeStatus === 'charging' ? 'Charging optimally' :
                 batteryPct > 80 ? 'Ready for backup' :
                 'Level adequate'}
              </div>
            </>
          ) : (
            <div className="h-[140px] flex items-center justify-center text-xs" style={{ color: 'var(--text-secondary)' }}>Connect an inverter</div>
          )}
        </div>

        {/* Wastage */}
        <div onClick={() => navigate('/wastage')} className="glass-card p-4 lg:p-6 cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} className="text-orange-500" />
              <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>Wastage Detection</h3>
            </div>
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Analyze →</span>
          </div>
          {wastageData ? (
            <div className="space-y-3">
              <div className="flex items-center justify-around">
                <div className="text-center">
                  <div className="text-lg font-bold text-green-400">{wastageData.normal_usage} kWh</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Normal</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-red-400">{wastageData.abnormal_usage} kWh</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Abnormal</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-yellow-400">₹{wastageData.total_wastage_cost}/mo</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Wasted</div>
                </div>
              </div>
              {wastageData.anomalies?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {wastageData.anomalies.slice(0, 3).map((a: any, i: number) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: 'var(--input-bg)', color: '#f59e0b' }}>
                      {a.possible_appliance}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="h-[120px] flex items-center justify-center text-xs" style={{ color: 'var(--text-secondary)' }}>
              Click to run analysis
            </div>
          )}
        </div>

        {/* Cost Savings */}
        <div onClick={() => navigate('/savings')} className="glass-card p-4 lg:p-6 cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <PiggyBank size={18} className="text-green-500" />
              <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>Cost Savings</h3>
            </div>
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Details →</span>
          </div>
          {savingsData ? (
            <div className="flex items-center justify-around mb-3">
              <div className="text-center">
                <div className="text-lg font-bold text-green-400">{formatCurrency(savingsData.monthly_savings)}/mo</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Monthly Savings</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-emerald-400">{formatCurrency(savingsData.yearly_savings)}/yr</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Yearly Savings</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-green-500">{savingsData.carbon_reduction} kg</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>CO₂ Reduced</div>
              </div>
            </div>
          ) : (
            <BarChartWidget
              data={monthlyAll.slice(-6).map(m => ({ name: m.month, demand: m.demand, savings: Math.round(m.demand * 0.12) }))}
              dataKey="savings" color="#10b981" height={180}
            />
          )}
        </div>

        {/* Quantum AI */}
        <div onClick={() => navigate('/quantum')} className="glass-card p-4 lg:p-6 cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Atom size={18} className="text-purple-500" />
              <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>Quantum AI Insights</h3>
            </div>
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Details →</span>
          </div>
          {hasQuantum ? (
            <>
              <div className="flex items-center justify-around mb-3">
                <div className="text-center">
                  <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{quantum!.classical_features?.length ?? 0}</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Classical Feat.</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-primary-500">{quantum!.quantum_features?.length ?? 0}</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Quantum Feat.</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold" style={{ color: accuracyGain >= 0 ? '#22c55e' : '#ef4444' }}>
                    {accuracyGain >= 0 ? '+' : ''}{accuracyGain.toFixed(1)}%
                  </div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Accuracy Gain</div>
                </div>
              </div>
              {quantum?.circuit && (
                <div className="text-xs flex flex-wrap gap-2 justify-center" style={{ color: 'var(--text-secondary)' }}>
                  <span className="glass-card px-2 py-0.5">{quantum.circuit.n_qubits} qubits</span>
                  <span className="glass-card px-2 py-0.5">{quantum.circuit.n_gates} gates</span>
                  <span className="glass-card px-2 py-0.5">depth {quantum.circuit.circuit_depth}</span>
                </div>
              )}
            </>
          ) : quantum?.needs_more_data ? (
            <div className="h-[120px] flex flex-col items-center justify-center text-xs gap-1" style={{ color: 'var(--text-secondary)' }}>
              <span className="text-yellow-400">Need {quantum.current_record_count ? `20 records (have ${quantum.current_record_count})` : 'more data'}</span>
              <Link to="/data-entry" className="underline text-primary-500">Add data →</Link>
            </div>
          ) : (
            <div className="h-[120px] flex items-center justify-center text-xs" style={{ color: 'var(--text-secondary)' }}>Run Quantum AI</div>
          )}
        </div>

        {/* AI Recommendations */}
        <div className="glass-card p-4 lg:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Brain size={18} className="text-pink-500" />
            <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>AI Recommendations</h3>
          </div>
          <div className="space-y-2">
            {[
              batteryPct < 30 ? 'Charge battery during off-peak hours to save on tariff' : null,
              voltageData && voltageData.avg_voltage < 210 ? 'Low voltage detected — consider a voltage stabilizer' : null,
              dash && dash.current_consumption > (dash.predicted_consumption ?? 9999) ? 'Peak consumption exceeds forecast — reduce usage during 4-7 PM' : null,
              'Schedule heavy appliances during solar generation hours',
              'Review monthly bill comparison for savings opportunities',
            ].filter(Boolean).slice(0, 4).map((rec, i) => (
              <div key={i} className="flex items-start gap-2 text-xs p-2 rounded-lg" style={{ background: 'var(--input-bg)' }}>
                <Brain size={12} className="mt-0.5 text-pink-500 flex-shrink-0" />
                <span style={{ color: 'var(--text-primary)' }}>{rec}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-card p-4 lg:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={18} className="text-blue-500" />
            <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>Recent Activity</h3>
          </div>
          <div className="space-y-3 text-xs">
            {[
              { label: 'Dashboard viewed', time: 'Just now', icon: LayoutDashboard },
              { label: 'Forecast updated', time: '5m ago', icon: TrendingUp },
              { label: 'Voltage read', time: voltageSeries.length > 0 ? '15m ago' : '--', icon: Activity },
              { label: 'Battery checked', time: inverterData ? '1h ago' : '--', icon: Battery },
              { label: 'Quantum analysis', time: hasQuantum ? '2h ago' : '--', icon: Atom },
            ].filter(a => a.time !== '--').map((a, i) => {
              const Icon = a.icon
              return (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: 'var(--input-bg)' }}>
                    <Icon size={10} className="text-primary-500" />
                  </div>
                  <span className="flex-1" style={{ color: 'var(--text-primary)' }}>{a.label}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{a.time}</span>
                </div>
              )
            })}
          </div>
        </div>
      </motion.div>

      {/* BOTTOM YEARLY */}
      <motion.div variants={itemVariants} className="glass-card p-4 lg:p-6">
        <h3 className="text-base font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Yearly Consumption</h3>
        <BarChartWidget data={(dash?.yearly ?? []).map(y => ({ name: y.year, demand: y.demand }))} dataKey="demand" color="#10b981" height={200} />
      </motion.div>
    </motion.div>
  )
}
