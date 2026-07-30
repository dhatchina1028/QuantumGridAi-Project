import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, ArrowUpRight, ArrowDownRight, Loader, Calendar, Clock, Zap } from 'lucide-react'
import { api } from '../lib/api'
import AreaChart from '../components/charts/AreaChart'
import LineChart from '../components/charts/LineChart'

const periods = [
  { key: 'week', label: 'Last Week' },
  { key: 'month', label: 'Last Month' },
  { key: 'year', label: 'Last Year' },
  { key: 'five_years', label: 'Five Years' },
] as const

type Period = (typeof periods)[number]['key']

export default function History() {
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('week')
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.history(`?period=${selectedPeriod}`)
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [selectedPeriod])

  const stats = useMemo(() => {
    const cur = data?.current || []
    if (!cur.length) return { total: 0, avg: 0, peak: 0, peakDate: '', change: 0, days: 0 }
    const total = cur.reduce((s: number, d: any) => s + (d.consumption || 0), 0)
    const avg = total / cur.length
    const peak = Math.max(...cur.map((d: any) => d.consumption || 0))
    const peakEntry = cur.find((d: any) => d.consumption === peak)
    return { total, avg, peak, peakDate: peakEntry?.date || '', change: data?.change_percent || 0, days: cur.length }
  }, [data])

  if (loading) return (
    <div className="p-4 lg:p-6 flex items-center justify-center h-64">
      <Loader size={32} className="animate-spin text-primary-500" />
    </div>
  )

  const cur = data?.current || []
  const prev = data?.previous || []
  const hasData = cur.length > 0
  const isIncrease = stats.change > 0

  const currentData = cur.map((d: any) => ({ name: d.date?.slice(5) || d.date, value: d.consumption || 0 }))

  const comparisonData = currentData.map((d: any, i: number) => ({
    name: d.name,
    current: d.value,
    previous: prev[i]?.consumption || 0,
  }))

  const heatmap = data?.heatmap || []
  const heatmapMax = data?.heatmap_max || 1
  const heatmapDays = Math.min(7, Math.ceil(heatmap.length / 24))
  const hours = Array.from({ length: 24 }, (_, h) => h)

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
        <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Historical Analysis</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Review past electricity consumption patterns</p>
      </motion.div>

      <motion.div variants={itemVariants} className="flex flex-wrap gap-2">
        {periods.map(p => (
          <button key={p.key} onClick={() => setSelectedPeriod(p.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedPeriod === p.key
                ? 'bg-primary-500/20 text-primary-500 border border-primary-500/30'
                : 'glass-card text-xs hover:border-primary-500/30'
            }`}>{p.label}</button>
        ))}
      </motion.div>

      {!hasData ? (
        <motion.div variants={itemVariants} className="glass-card p-12 text-center">
          <BarChart3 size={40} className="mx-auto mb-3 opacity-30" style={{ color: 'var(--text-secondary)' }} />
          <h3 className="text-base font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>No Historical Data</h3>
          <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
            You haven't recorded any electricity usage yet. Go to <strong>Data Entry</strong> to add your first readings, then come back here to see your consumption history.
          </p>
        </motion.div>
      ) : (
        <>
          <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:gap-4">
            {[
              {
                label: 'Change', value: `${isIncrease ? '+' : ''}${stats.change.toFixed(1)}%`,
                sub: 'vs previous period', icon: isIncrease ? ArrowUpRight : ArrowDownRight,
                color: isIncrease ? '#ef4444' : '#22c55e',
              },
              { label: 'Total', value: `${Math.round(stats.total).toLocaleString()} kWh`, sub: `${stats.days} days`, icon: Zap, color: '#00bfff' },
              { label: 'Daily Avg', value: `${Math.round(stats.avg).toLocaleString()} kWh`, sub: 'per day', icon: TrendingUp, color: '#7c3aed' },
              { label: 'Peak', value: `${Math.round(stats.peak).toLocaleString()} kWh`, sub: stats.peakDate || '--', icon: Calendar, color: '#f59e0b' },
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            <motion.div variants={itemVariants} className="glass-card p-4 lg:p-6">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <BarChart3 size={14} className="text-primary-500" /> Consumption Trend
              </h3>
              <AreaChart data={currentData} dataKey="value" color="#00bfff" height={250} />
            </motion.div>

            <motion.div variants={itemVariants} className="glass-card p-4 lg:p-6">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Clock size={14} className="text-primary-500" /> Hourly Heatmap
              </h3>
              {heatmap.length > 0 ? (
                <div className="overflow-x-auto">
                  <div className="min-w-[500px]">
                    <div className="flex mb-1">
                      <div className="w-10 flex-shrink-0" />
                      {hours.map(h => (
                        <div key={h} className="flex-1 text-[7px] text-center" style={{ color: 'var(--text-secondary)' }}>
                          {h.toString().padStart(2, '0')}
                        </div>
                      ))}
                    </div>
                    {Array.from({ length: heatmapDays }, (_, row) => (
                      <div key={row} className="flex items-center mb-0.5">
                        <div className="w-10 text-[8px] flex-shrink-0" style={{ color: 'var(--text-secondary)' }}>
                          D{row + 1}
                        </div>
                        {Array.from({ length: 24 }, (_, col) => {
                          const cell = heatmap[row * 24 + col]
                          const val = cell?.value || 0
                          const pct = heatmapMax > 0 ? val / heatmapMax : 0
                          return (
                            <div key={col}
                              className="flex-1 aspect-square rounded-sm mx-px"
                              title={`${val.toFixed(1)} kWh`}
                              style={{ background: `rgba(0, 191, 255, ${0.04 + pct * 0.92})` }}
                            />
                          )
                        })}
                      </div>
                    ))}
                    <div className="flex items-center justify-end mt-2 gap-1 text-[9px]" style={{ color: 'var(--text-secondary)' }}>
                      <span>Low</span>
                      {[0.05, 0.25, 0.5, 0.75, 0.95].map(v => (
                        <div key={v} className="w-4 h-2.5 rounded-sm" style={{ background: `rgba(0, 191, 255, ${v})` }} />
                      ))}
                      <span>High</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-[200px] flex flex-col items-center justify-center" style={{ color: 'var(--text-secondary)' }}>
                  <Clock size={24} className="mb-2 opacity-30" />
                  <p className="text-sm">Not enough hourly data</p>
                  <p className="text-xs mt-1">Record usage with time entries to populate the heatmap</p>
                </div>
              )}
            </motion.div>
          </div>

          <motion.div variants={itemVariants} className="glass-card p-4 lg:p-6">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <TrendingUp size={14} className="text-secondary-500" /> Current vs Previous Period
            </h3>
            {comparisonData.length > 0 && comparisonData.some((d: any) => d.previous > 0) ? (
              <LineChart data={comparisonData} lines={[
                { key: 'current', color: '#00bfff', name: 'Current' },
                { key: 'previous', color: '#7c3aed', name: 'Previous' },
              ]} height={250} />
            ) : (
              <div className="h-[250px] flex items-center justify-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                Need data from two consecutive periods to show comparison
              </div>
            )}
          </motion.div>

          {stats.peak > 0 && (
            <motion.div variants={itemVariants} className="glass-card p-4 border-l-4 border-l-amber-500">
              <div className="flex items-start gap-3">
                <Zap size={18} className="text-amber-500 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Peak Usage Insight</h3>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    Highest consumption was <strong>{Math.round(stats.peak).toLocaleString()} kWh</strong> on {stats.peakDate}.
                    {stats.avg > 0 ? ` Your daily average is ${Math.round(stats.avg).toLocaleString()} kWh.` : ''}
                    {isIncrease ? ' Consumption is trending up — consider energy-saving measures.' : ' Consumption is trending down — great work!'}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  )
}
