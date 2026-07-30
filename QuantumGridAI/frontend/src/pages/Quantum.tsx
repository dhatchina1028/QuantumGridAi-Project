import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Atom, Brain, Cpu, TrendingUp, ArrowRight, CheckCircle, XCircle,
  BarChart3, Zap, Sparkles, Loader, CircuitBoard, Clock, Gauge,
  Layers, GitBranch, Activity,
} from 'lucide-react'
import { api } from '../lib/api'
import BarChart from '../components/charts/BarChart'
import LineChart from '../components/charts/LineChart'
import type { QuantumResult } from '../types'

function PipelineStep({ label, icon: Icon, color }: { label: string; icon: any; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl min-w-[80px]" style={{ background: `${color}10`, border: `1px solid ${color}20` }}>
      <Icon size={16} style={{ color }} />
      <span className="text-[10px] font-medium text-center leading-tight" style={{ color: 'var(--text-primary)' }}>{label}</span>
    </div>
  )
}

const GATE_COLORS: Record<string, string> = {
  RX: '#00bfff', RY: '#7c3aed', RZ: '#22c55e',
  '\u2022': '#ef4444', '\u2295': '#ef4444',
  M: '#f59e0b',
}

function QuantumCircuitView({ circuit }: { circuit: QuantumResult['circuit'] }) {
  if (!circuit) return null
  const { n_qubits, n_gates, circuit_depth, execution_time_ms, gates, layers, gate_sequence, qubits, final_output, measurement, feature_embedding } = circuit
  const maxQ = Math.min(n_qubits, 16)
  const displayQubits = qubits.slice(0, maxQ)
  const displayLayers = layers ? layers.slice(0, 20) : []

  return (
    <div className="space-y-6">
      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Qubits', value: n_qubits, icon: Atom, color: '#00bfff' },
          { label: 'Gates', value: n_gates, icon: GitBranch, color: '#7c3aed' },
          { label: 'Circuit Depth', value: circuit_depth, icon: Layers, color: '#22c55e' },
          { label: 'Exec Time', value: `${execution_time_ms}ms`, icon: Clock, color: '#f59e0b' },
        ].map(m => (
          <div key={m.label} className="glass-card p-3 text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <m.icon size={12} style={{ color: m.color }} />
              <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{m.label}</span>
            </div>
            <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* Gate Breakdown */}
      <div className="grid grid-cols-4 gap-2">
        {Object.entries(gates).map(([name, count]) => {
          const gateColor: Record<string, string> = {
            RX: '#00bfff', RY: '#7c3aed', RZ: '#22c55e',
            CNOT: '#ef4444',
          }
          return (
            <div key={name} className="glass-card p-2 text-center">
              <div className="text-xs font-bold font-mono" style={{ color: gateColor[name] || '#00bfff' }}>{name}</div>
              <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{count}</div>
              <div className="text-[9px]" style={{ color: 'var(--text-secondary)' }}>gates</div>
            </div>
          )
        })}
      </div>

      {/* Feature Embedding */}
      {feature_embedding && feature_embedding.length > 0 && (
        <div className="glass-card p-4">
          <h4 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Sparkles size={14} className="text-purple-500" /> Feature Embedding Process
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--border-color)' }}>
                  <th className="text-left py-2 px-2 font-medium" style={{ color: 'var(--text-secondary)' }}>Qubit</th>
                  <th className="text-left py-2 px-2 font-medium" style={{ color: 'var(--text-secondary)' }}>Encoding</th>
                  <th className="text-left py-2 px-2 font-medium" style={{ color: 'var(--text-secondary)' }}>Processing</th>
                  <th className="text-left py-2 px-2 font-medium" style={{ color: 'var(--text-secondary)' }}>Entanglement</th>
                </tr>
              </thead>
              <tbody>
                {feature_embedding.map((fe, i) => (
                  <tr key={i} className="border-b border-opacity-50" style={{ borderColor: 'var(--border-color)' }}>
                    <td className="py-2 px-2 font-mono font-bold" style={{ color: '#00bfff' }}>{fe.qubit}</td>
                    <td className="py-2 px-2 font-mono" style={{ color: '#f472b6' }}>{fe.encoding}</td>
                    <td className="py-2 px-2 font-mono" style={{ color: '#7c3aed' }}>{fe.processing}</td>
                    <td className="py-2 px-2 font-mono" style={{ color: '#ef4444' }}>{fe.entanglement}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Circuit Diagram */}
      <div className="glass-card p-4">
        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <CircuitBoard size={14} className="text-primary-500" /> PennyLane Circuit — {n_qubits} qubits
        </h4>
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[500px] font-mono text-xs">
            {/* Header */}
            <div className="flex items-end mb-1" style={{ color: 'var(--text-secondary)' }}>
              <div className="w-10 flex-shrink-0" />
              {displayLayers.map((_, li) => (
                <div key={li} className="w-16 text-center text-[8px] leading-none pb-1">L{li + 1}</div>
              ))}
            </div>
            {/* Qubit wires */}
            {displayQubits.map((q, qi) => (
              <div key={q} className="flex items-center h-9 border-t last:border-b" style={{ borderColor: 'var(--border-color)' }}>
                <div className="w-10 flex-shrink-0 text-[10px] font-bold" style={{ color: '#00bfff' }}>{q}</div>
                {displayLayers.map((layer, li) => {
                  const gate = layer ? layer[qi] ?? null : null
                  const gateType = gate || ''
                  const color = GATE_COLORS[gateType] || '#6b7280'
                  const isControlDot = gate === '\u2022'
                  const isTargetX = gate === '\u2295'
                  const isMeasure = gate === 'M'
                  return (
                    <div key={li} className="w-16 flex items-center justify-center relative">
                      {!gate ? (
                        <div className="w-full h-0.5" style={{ background: 'var(--border-color)' }} />
                      ) : isControlDot ? (
                        <div className="w-3 h-3 rounded-full" style={{ background: color }} />
                      ) : isTargetX ? (
                        <div className="w-10 h-6 rounded flex items-center justify-center text-sm font-bold"
                          style={{ background: `${color}20`, border: `1px solid ${color}40`, color }}>
                          ⊕
                        </div>
                      ) : isMeasure ? (
                        <div className="w-10 h-6 rounded flex items-center justify-center text-[8px] font-bold"
                          style={{ background: '#f59e0b20', border: '1px solid #f59e0b40', color: '#f59e0b' }}>
                          M\u00b3
                        </div>
                      ) : (
                        <div className="w-10 h-6 rounded flex items-center justify-center text-[8px] font-bold"
                          style={{ background: `${color}20`, border: `1px solid ${color}40`, color }}>
                          {gate}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Final Output & Measurement */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card p-4">
          <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Final Output</h4>
          <div className="space-y-1.5">
            {final_output.slice(0, maxQ).map((val, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs w-6 font-mono" style={{ color: '#00bfff' }}>q{i}</span>
                <div className="flex-1 h-2 rounded-full" style={{ background: 'var(--input-bg)' }}>
                  <div className="h-2 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500"
                    style={{ width: `${Math.min(Math.abs(val) * 100, 100)}%` }} />
                </div>
                <span className="text-xs font-mono w-14 text-right" style={{ color: 'var(--text-primary)' }}>{val.toFixed(4)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="glass-card p-4">
          <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Measurement Probabilities</h4>
          <div className="space-y-1.5">
            {(measurement ?? []).slice(0, maxQ).map((m, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs w-6 font-mono" style={{ color: '#22c55e' }}>{m.qubit}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-1 h-4">
                    <div className="flex-1 h-2 rounded-full" style={{ background: 'var(--input-bg)' }}>
                      <div className="h-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-500"
                        style={{ width: `${m.prob0 * 100}%` }} />
                    </div>
                    <span className="text-[9px] w-8 text-right" style={{ color: '#22c55e' }}>|0⟩</span>
                    <span className="text-[9px] w-8 text-right" style={{ color: '#ef4444' }}>|1⟩</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Gate Sequence */}
      <details className="glass-card p-4">
        <summary className="text-sm font-semibold cursor-pointer" style={{ color: 'var(--text-primary)' }}>
          Gate Sequence ({gate_sequence.length} operations)
        </summary>
        <div className="mt-3 flex flex-wrap gap-1 max-h-32 overflow-y-auto">
          {gate_sequence.map((g, i) => {
            const gt = g.split('(')[0]
            const colors: Record<string, string> = { RX: '#00bfff', RY: '#7c3aed', RZ: '#22c55e', CNOT: '#ef4444' }
            return (
              <span key={i} className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                style={{ background: `${colors[gt] || '#6b7280'}15`, color: colors[gt] || '#6b7280', border: `1px solid ${colors[gt] || '#6b7280'}20` }}>
                {g}
              </span>
            )
          })}
        </div>
      </details>
    </div>
  )
}

export default function Quantum() {
  const [data, setData] = useState<QuantumResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeView, setActiveView] = useState<'overview' | 'circuit'>('overview')

  useEffect(() => {
    api.quantum().then(d => { setData(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><Loader size={32} className="animate-spin text-primary-500" /></div>

  if (data?.needs_more_data) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Quantum AI Module</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>PennyLane-powered quantum optimization for electricity demand forecasting</p>
        </div>
        <div className="glass-card p-12 text-center">
          <Atom size={48} className="text-primary-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Not Enough Data</h2>
          <p style={{ color: 'var(--text-secondary)' }} className="max-w-md mx-auto text-sm">
            The quantum feature selector needs at least <span className="text-primary-400 font-bold">20 usage records</span>.
            You currently have <span className="text-yellow-400 font-bold">{data.current_record_count}</span>.
          </p>
          <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>Go to <span className="text-primary-400">Data Entry</span> to add more.</p>
        </div>
      </motion.div>
    )
  }

  const metrics = data ? [
    { label: 'Accuracy Improvement', value: `${data.accuracy_improvement >= 0 ? '+' : ''}${data.accuracy_improvement.toFixed(1)}%`, icon: TrendingUp, color: data.accuracy_improvement >= 0 ? '#22c55e' : '#ef4444' },
    { label: 'Training Time Reduction', value: `-${Math.abs(data.training_time_reduction).toFixed(0)}%`, icon: Cpu, color: '#00bfff' },
    { label: 'Feature Reduction', value: data.comparison?.features ? `${Math.round((1 - data.comparison.features[1].count / data.comparison.features[0].count) * 100)}%` : '-42%', icon: BarChart3, color: '#7c3aed' },
  ] : []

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
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Quantum AI Module</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>PennyLane-powered quantum optimization for demand forecasting</p>
        </div>
        <div className="flex gap-2">
          {(['overview', 'circuit'] as const).map(view => (
            <button key={view} onClick={() => setActiveView(view)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                activeView === view
                  ? 'bg-primary-500/20 text-primary-500 border border-primary-500/30'
                  : 'glass-card text-xs hover:border-primary-500/30'
              }`}>
              {view === 'overview' ? 'Overview' : 'Circuit'}
            </button>
          ))}
        </div>
      </motion.div>

      {activeView === 'circuit' && data?.circuit ? (
        <motion.div variants={itemVariants}><QuantumCircuitView circuit={data.circuit} /></motion.div>
      ) : (
        <>
          {/* Pipeline */}
          <motion.div variants={itemVariants} className="glass-card p-4 lg:p-6">
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <CircuitBoard size={16} className="text-primary-500" /> Pipeline: Data → Quantum → LSTM → Forecast
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {[
                { label: 'Input Data', icon: Zap, color: '#6b7280' },
                { label: 'Preprocessing', icon: Activity, color: '#00bfff' },
                { label: 'Quantum Embedding', icon: Atom, color: '#7c3aed' },
                { label: 'Quantum Circuit', icon: CircuitBoard, color: '#f59e0b' },
                { label: 'Measurement', icon: Gauge, color: '#22c55e' },
                { label: 'LSTM', icon: Brain, color: '#f472b6' },
                { label: 'Prediction', icon: TrendingUp, color: '#10b981' },
              ].map((step, i) => (
                <div key={step.label} className="flex items-center gap-2">
                  <PipelineStep {...step} />
                  {i < 6 && <ArrowRight size={14} className="text-gray-500 flex-shrink-0" />}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Classical vs Quantum */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            <div className="glass-card p-4 lg:p-6">
              <div className="flex items-center gap-2 mb-4">
                <XCircle size={16} className="text-red-400" />
                <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Classical Features</h3>
                <span className="text-[10px] ml-auto bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">
                  {data?.comparison?.features[0]?.count || 12}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {data?.classical_features?.slice(0, 12).map(f => (
                  <div key={f} className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <XCircle size={10} className="text-red-400 shrink-0" />{f}
                  </div>
                ))}
              </div>
            </div>
            <div className="glass-card p-4 lg:p-6">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle size={16} className="text-green-400" />
                <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Quantum-Selected Features</h3>
                <span className="text-[10px] ml-auto bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">
                  {data?.comparison?.features[1]?.count || 7}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {data?.quantum_features?.slice(0, 12).map(f => (
                  <div key={f} className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <CheckCircle size={10} className="text-green-400 shrink-0" />{f}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Metrics */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {metrics.map((metric, i) => (
              <motion.div key={metric.label} whileHover={{ y: -2 }}
                className="glass-card p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${metric.color}15` }}>
                  <metric.icon size={20} style={{ color: metric.color }} />
                </div>
                <div>
                  <div className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{metric.value}</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{metric.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Comparison Charts */}
          {data?.comparison && (
            <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
              <div className="glass-card p-4 lg:p-6">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <BarChart3 size={14} className="text-primary-500" /> Accuracy Comparison
                </h3>
                <BarChart data={data.comparison.accuracy} dataKey="value" color="#7c3aed" />
              </div>
              <div className="glass-card p-4 lg:p-6">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <TrendingUp size={14} className="text-primary-500" /> Training Time per Epoch
                </h3>
                <LineChart data={data.comparison.training_time} lines={[
                  { key: 'Classical', color: '#ef4444', name: 'Classical' },
                  { key: 'Quantum', color: '#22c55e', name: 'Quantum' },
                ]} />
              </div>
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  )
}
