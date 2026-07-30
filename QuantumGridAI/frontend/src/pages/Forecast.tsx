import { useState } from 'react'
import { motion } from 'framer-motion'
import { Zap, Thermometer, Droplets, Calendar, Clock, Sun, Car, BarChart3, RotateCcw, Trophy, Clock3, Battery, Grid, Loader } from 'lucide-react'
import { api } from '../lib/api'
import { formatNumber } from '../lib/utils'
import AreaChart from '../components/charts/AreaChart'
import type { ForecastResult } from '../types'

export default function Forecast() {
  const [temperature, setTemperature] = useState(25)
  const [humidity, setHumidity] = useState(60)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [time, setTime] = useState(new Date().toTimeString().slice(0, 5))
  const [weather, setWeather] = useState('Sunny')
  const [solar, setSolar] = useState(120)
  const [evCharging, setEvCharging] = useState(45)
  const [prevDemand, setPrevDemand] = useState(1500)
  const [result, setResult] = useState<ForecastResult | null>(null)
  const [loading, setLoading] = useState(false)

  const handlePredict = async () => {
    setLoading(true)
    try {
      const res = await api.predict({
        temperature, humidity, date, time, weather,
        solar_generation: solar, ev_charging: evCharging, previous_demand: prevDemand,
      })
      setResult(res)
    } catch {
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setTemperature(25); setHumidity(60); setDate(new Date().toISOString().split('T')[0])
    setTime(new Date().toTimeString().slice(0, 5)); setWeather('Sunny')
    setSolar(120); setEvCharging(45); setPrevDemand(1500); setResult(null)
  }

  const predictionData = result
    ? Array.from({ length: 24 }, (_, h) => ({
        name: `${h.toString().padStart(2, '0')}:00`,
        value: Math.round(result.predicted_demand * (0.7 + 0.6 * Math.sin(2 * Math.PI * h / 24) + 0.3 * Math.sin(4 * Math.PI * h / 24))),
      }))
    : []

  const resultCards = result ? [
    { label: 'Confidence Score', value: `${result.confidence_score}%`, icon: Trophy, color: 'text-green-400' },
    { label: 'Peak Time', value: result.peak_time, icon: Clock3, color: 'text-yellow-400' },
    { label: 'Battery Recommendation', value: result.battery_recommendation, icon: Battery, color: 'text-purple-400' },
    { label: 'Grid Recommendation', value: result.grid_recommendation, icon: Grid, color: 'text-cyan-400' },
  ] : []

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text">AI Demand Forecasting</h1>
        <p className="theme-text-secondary mt-1">Predict electricity demand using Quantum AI-powered LSTM networks</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold theme-text-primary mb-4">Input Parameters</h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Temperature (°C)', icon: Thermometer, color: 'text-primary-500', value: temperature, set: setTemperature, type: 'number' },
              { label: 'Humidity (%)', icon: Droplets, color: 'text-blue-400', value: humidity, set: setHumidity, type: 'number' },
              { label: 'Date', icon: Calendar, color: 'text-secondary-500', value: date, set: setDate, type: 'date' },
              { label: 'Time', icon: Clock, color: 'text-green-400', value: time, set: setTime, type: 'time' },
            ].map(f => (
              <div key={f.label} className="space-y-2">
                <label className="text-sm theme-text-secondary flex items-center gap-2"><f.icon size={14} className={f.color} />{f.label}</label>
                <input type={f.type} value={f.value} onChange={e => (f.set as (v: any) => void)(e.target.value)} className="input-field" />
              </div>
            ))}
            {[
              { label: 'Weather Condition', icon: Sun, color: 'text-yellow-400', value: weather, set: setWeather, type: 'select', options: ['Sunny', 'Cloudy', 'Rainy', 'Stormy'] },
              { label: 'Solar Generation (kWh)', icon: Sun, color: 'text-yellow-400', value: solar, set: setSolar, type: 'number' },
              { label: 'EV Charging (kW)', icon: Car, color: 'text-emerald-400', value: evCharging, set: setEvCharging, type: 'number' },
              { label: 'Previous Demand (kWh)', icon: BarChart3, color: 'text-orange-400', value: prevDemand, set: setPrevDemand, type: 'number' },
            ].map(f => (
              <div key={f.label} className="space-y-2">
                <label className="text-sm theme-text-secondary flex items-center gap-2"><f.icon size={14} className={f.color} />{f.label}</label>
                {f.type === 'select' ? (
                  <select value={f.value} onChange={e => (f.set as (v: any) => void)(e.target.value)} className="input-field">
                    {f.options?.map(o => <option key={o}>{o}</option>)}
                  </select>
                ) : (
                  <input type={f.type} value={f.value} onChange={e => (f.set as (v: any) => void)(parseFloat(e.target.value) || e.target.value)} className="input-field" />
                )}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3 mt-6">
            <button onClick={handlePredict} disabled={loading} className="btn-primary flex items-center gap-2 px-6 py-2.5">
              {loading ? <Loader size={16} className="animate-spin" /> : <Zap size={16} />}
              {loading ? 'Predicting...' : 'Predict Demand'}
            </button>
            <button onClick={handleReset} className="btn-secondary flex items-center gap-2 px-4 py-2.5">
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold theme-text-primary mb-4">Prediction Results</h3>
          {result ? (
            <>
              <div className="text-center py-6 border-b theme-border mb-6">
                <div className="text-sm theme-text-secondary mb-1">Predicted Demand</div>
                <div className="text-5xl font-bold gradient-text">{formatNumber(result.predicted_demand)} kWh</div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                {resultCards.map((card, index) => (
                  <div key={card.label} className="theme-bg rounded-xl p-4 border theme-border">
                    <div className="flex items-center gap-2 mb-2">
                      <card.icon size={16} className={card.color} />
                      <span className="text-xs theme-text-secondary">{card.label}</span>
                    </div>
                    <div className={`text-sm font-semibold theme-text-primary ${index > 1 ? 'text-xs leading-relaxed' : ''}`}>{card.value}</div>
                  </div>
                ))}
              </div>
              <div>
                <h4 className="text-sm font-semibold theme-text-primary mb-3 flex items-center gap-2">
                  <BarChart3 size={14} className="text-primary-500" /> Hourly Demand Prediction
                </h4>
                <AreaChart data={predictionData} dataKey="value" color="#00bfff" />
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-80 theme-text-secondary">
              <p>Enter parameters and click "Predict Demand" to see results</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
