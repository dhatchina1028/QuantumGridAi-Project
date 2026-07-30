import { useState } from 'react'
import { motion } from 'framer-motion'
import { PiggyBank, DollarSign, Leaf, TrendingDown, ArrowRight, CheckCircle, Sparkles, Loader, Brain, Lightbulb } from 'lucide-react'
import { api } from '../lib/api'
import { formatCurrency } from '../lib/utils'
import AreaChart from '../components/charts/AreaChart'
import { useAuth } from '../context/AuthContext'

export default function Savings() {
  const { user } = useAuth()
  const [monthlyUsage, setMonthlyUsage] = useState(user?.monthly_usage || 1500)
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleCalculate = async () => {
    setLoading(true)
    try {
      const res = await api.savings({ monthly_consumption: monthlyUsage })
      setData(res)
    } catch {}
    setLoading(false)
  }

  const savingsOverTime = data?.savings_chart
    ? data.savings_chart.map((s: any, i: number) => ({ name: `M${s.month}`, value: Math.round(s.savings) }))
    : data ? Array.from({ length: 12 }, (_, i) => ({
        name: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i],
        value: Math.round((data.monthly_savings || 128) * (i + 1)),
      })) : []

  const personalizedTips = user ? [
    `Your ${user.house_type} uses ~${monthlyUsage} kWh/month — consider energy-efficient appliances rated 5-star`,
    familyTip(user.family_members, monthlyUsage),
    user.power_backup === 'yes' ? 'Schedule inverter charging during off-peak (midnight-6 AM) to reduce grid draw' : null,
    monthlyUsage > 1000 ? 'You exceed 1000 kWh/month — install solar panels to cut bills by 30-40%' : null,
    monthlyUsage < 500 ? 'Your consumption is low — maintain efficient habits with smart plugs' : null,
  ].filter(Boolean) : []

  function familyTip(members: number, usage: number) {
    const perPerson = usage / Math.max(members, 1)
    if (perPerson > 300) return `Each family member uses ${perPerson.toFixed(0)} kWh — review individual usage patterns`
    return `${perPerson.toFixed(0)} kWh/person is efficient — keep it up`
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="p-4 lg:p-6 space-y-4 lg:space-y-6">
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Cost Savings</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Personalized savings based on your consumption, wastage, and forecast</p>
      </motion.div>

      <motion.div variants={itemVariants} className="glass-card p-4 lg:p-6">
        <div className="flex flex-col sm:flex-row items-end gap-3">
          <div className="flex-1 w-full">
            <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Monthly Consumption (kWh)</label>
            <input type="number" min={0} value={monthlyUsage} onChange={e => setMonthlyUsage(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg text-sm border bg-transparent" style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              placeholder="Enter your monthly usage" />
          </div>
          <button onClick={handleCalculate} disabled={loading}
            className="px-5 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2 whitespace-nowrap">
            {loading ? <Loader size={14} className="animate-spin" /> : <Sparkles size={14} />}
            Calculate Savings
          </button>
        </div>
      </motion.div>

      {data && (
        <>
          <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            {[
              { label: 'Monthly Savings', value: formatCurrency(data.monthly_savings), icon: DollarSign, color: '#22c55e' },
              { label: 'Yearly Savings', value: formatCurrency(data.yearly_savings), icon: PiggyBank, color: '#00bfff' },
              { label: 'Carbon Reduction', value: `${data.carbon_reduction} kg`, icon: Leaf, color: '#22c55e' },
              { label: 'Bill Reduction', value: `${data.bill_reduction}%`, icon: TrendingDown, color: '#7c3aed' },
            ].map(card => (
              <motion.div key={card.label} whileHover={{ y: -2 }} className="glass-card p-4 flex items-center gap-3">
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
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <CheckCircle size={14} className="text-green-500" /> Recommendations
              </h3>
              <div className="space-y-2">
                {data.recommendations?.map((rec: any, i: number) => (
                  <motion.div key={rec.title} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 p-3 rounded-lg" style={{ background: 'var(--input-bg)' }}>
                    <CheckCircle size={16} className="text-green-400 flex-shrink-0" />
                    <span className="flex-1 text-xs" style={{ color: 'var(--text-primary)' }}>{rec.title}</span>
                    <span className="text-xs font-semibold" style={{ color: '#00bfff' }}>{rec.savings}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="glass-card p-4 lg:p-6">
              <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Projected Savings Over Time</h3>
              {savingsOverTime.length > 0 ? (
                <AreaChart data={savingsOverTime} dataKey="value" color="#10b981" gradientId="savingsGradient" height={250} />
              ) : (
                <div className="h-[250px] flex items-center justify-center text-xs" style={{ color: 'var(--text-secondary)' }}>Calculate savings to see chart</div>
              )}
            </motion.div>
          </div>

          {/* Personalized AI Tips */}
          <motion.div variants={itemVariants} className="glass-card p-4 lg:p-6">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Brain size={14} className="text-pink-500" /> Personalized AI Tips for Your Home
            </h3>
            <div className="space-y-2">
              {personalizedTips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2 text-xs p-2.5 rounded-lg" style={{ background: 'var(--input-bg)' }}>
                  <Lightbulb size={12} className="mt-0.5 text-yellow-500 flex-shrink-0" />
                  <span style={{ color: 'var(--text-primary)' }}>{tip}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t text-xs" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
              Following all recommendations could save up to <span className="text-primary-400 font-bold">{formatCurrency(data.yearly_savings)} annually</span>
            </div>
          </motion.div>
        </>
      )}
    </motion.div>
  )
}
