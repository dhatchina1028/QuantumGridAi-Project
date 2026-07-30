import { useState } from 'react'
import { motion } from 'framer-motion'
import { Calculator, DollarSign, Receipt, TrendingUp, FileText, Sliders, Sun, Moon } from 'lucide-react'
import { formatCurrency } from '../lib/utils'
import { api } from '../lib/api'
import BarChart from '../components/charts/BarChart'

const seasonalFactors: Record<string, number> = {
  Summer: 1.25, Winter: 1.15, Spring: 0.9, Fall: 0.95,
}

export default function Bill() {
  const [consumption, setConsumption] = useState(1200)
  const [tariffRate, setTariffRate] = useState(0.12)
  const [taxRate, setTaxRate] = useState(8.5)
  const [season, setSeason] = useState('Summer')
  const [result, setResult] = useState<any>(null)

  const currentBill = consumption * tariffRate
  const taxAmount = currentBill * (taxRate / 100)
  const totalCurrent = currentBill + taxAmount
  const seasonalMultiplier = seasonalFactors[season] || 1.0
  const projectedConsumption = consumption * seasonalMultiplier
  const futureBill = projectedConsumption * tariffRate
  const futureTax = futureBill * (taxRate / 100)
  const totalFuture = futureBill + futureTax
  const difference = totalFuture - totalCurrent
  const isSavings = difference < 0

  const chartData = [
    { name: 'Current Bill', value: Math.round(totalCurrent) },
    { name: 'Future Bill', value: Math.round(totalFuture) },
  ]

  const handleSave = async () => {
    try {
      await api.bill({ consumption, tariff: tariffRate, tax_rate: taxRate, season })
      setResult({ current: totalCurrent, future: totalFuture })
    } catch {}
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Bill Estimator</h1>
          <p className="theme-text-secondary mt-1 text-sm">Predict and compare your electricity bills</p>
        </div>
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500/20 to-secondary-500/20 flex items-center justify-center">
          <Receipt className="text-primary-500" size={24} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 lg:col-span-1">
          <h2 className="text-lg font-semibold theme-text-primary mb-4 flex items-center gap-2">
            <Sliders size={18} className="text-primary-500" /> Input Parameters
          </h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm theme-text-secondary mb-1.5 block">Current Consumption (kWh)</label>
              <input type="number" value={consumption} onChange={e => setConsumption(Number(e.target.value))} className="input-field" />
            </div>
            <div>
              <label className="text-sm theme-text-secondary mb-1.5 block">Tariff Rate (₹/kWh)</label>
              <input type="number" step="0.01" value={tariffRate} onChange={e => setTariffRate(Number(e.target.value))} className="input-field" />
            </div>
            <div>
              <label className="text-sm theme-text-secondary mb-1.5 block">Tax Rate (%)</label>
              <input type="number" step="0.1" value={taxRate} onChange={e => setTaxRate(Number(e.target.value))} className="input-field" />
            </div>
            <div>
              <label className="text-sm theme-text-secondary mb-1.5 block">Season</label>
              <div className="relative">
                {season === 'Summer' || season === 'Spring' ? (
                  <Sun size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400" />
                ) : (
                  <Moon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400" />
                )}
                <select value={season} onChange={e => setSeason(e.target.value)} className="input-field pl-10 appearance-none">
                  <option>Summer</option><option>Winter</option><option>Spring</option><option>Fall</option>
                </select>
              </div>
            </div>
            <button onClick={handleSave} className="btn-primary w-full">Calculate & Save</button>
          </div>
        </div>

        <div className="glass-card p-6 lg:col-span-2 space-y-6">
          <h2 className="text-lg font-semibold theme-text-primary">Estimated Bills</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="glass-card p-5 text-center border theme-border">
              <p className="text-sm theme-text-secondary mb-1">Current Bill</p>
              <p className="text-3xl font-bold gradient-text">{formatCurrency(totalCurrent)}</p>
              <p className="text-xs theme-text-secondary mt-1">including taxes</p>
            </div>
            <div className="glass-card p-5 text-center border theme-border">
              <p className="text-sm theme-text-secondary mb-1">Future Bill (projected)</p>
              <p className="text-3xl font-bold theme-text-primary">{formatCurrency(totalFuture)}</p>
              <p className="text-xs theme-text-secondary mt-1">{season} season adjustment</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="glass-card p-4">
              <p className="text-xs theme-text-secondary mb-1">Bill Comparison</p>
              <p className={`text-lg font-bold ${isSavings ? 'text-green-400' : 'text-red-400'}`}>
                {isSavings ? '-' : '+'}{formatCurrency(Math.abs(difference))}
              </p>
            </div>
            <div className="glass-card p-4">
              <p className="text-xs theme-text-secondary mb-1">Tariff</p>
              <p className="text-lg font-bold theme-text-primary">₹{tariffRate.toFixed(2)}/kWh</p>
            </div>
            <div className="glass-card p-4">
              <p className="text-xs theme-text-secondary mb-1">Effective Rate</p>
              <p className="text-lg font-bold theme-text-primary">₹{(totalCurrent / consumption).toFixed(2)}/kWh</p>
            </div>
            <div className="glass-card p-4">
              <p className="text-xs theme-text-secondary mb-1">Taxes</p>
              <p className="text-lg font-bold theme-text-primary">{formatCurrency(taxAmount)}</p>
            </div>
          </div>

          <div className="glass-card p-5 border theme-border">
            <h3 className="text-sm font-semibold theme-text-primary mb-4">Current vs Future Bill Comparison</h3>
            <BarChart data={chartData} dataKey="value" color="#7c3aed" />
          </div>
        </div>
      </div>
    </motion.div>
  )
}
