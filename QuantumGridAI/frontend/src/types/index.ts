export interface User {
  id: number
  name: string
  email: string
  country: string
  house_type: string
  family_members: number
  monthly_usage: number
  electricity_tariff: number
  power_backup: string
}

export interface ForecastInput {
  temperature: number
  humidity: number
  date: string
  time: string
  weather: string
  solar_generation: number
  ev_charging: number
  previous_demand: number
}

export interface ForecastResult {
  predicted_demand: number
  confidence_score: number
  peak_time: string
  battery_recommendation: string
  grid_recommendation: string
}

export interface HistoryData {
  date: string
  demand: number
  consumption: number
  temperature: number
  humidity: number
}

export interface BillEstimate {
  current_bill: number
  future_bill: number
  bill_comparison: number
  tariff: number
  tax: number
  total: number
}

export interface SimulationScenario {
  id: string
  name: string
  description: string
  icon: string
  prediction: number
  bill: number
  demand: number
  savings: number
  data: { time: string; demand: number }[]
}

export interface SavingsData {
  monthly_savings: number
  yearly_savings: number
  carbon_reduction: number
  bill_reduction: number
  savings_chart?: { month: number; savings: number }[]
  recommendations: { title: string; savings: string; description: string }[]
}

export interface WastageData {
  normal_usage: number
  abnormal_usage: number
  total_wastage_cost: number
  anomalies: { index: number; value: number; possible_appliance: string; estimated_wastage: number; recommendation: string }[]
  wastage_trend?: { index: number; consumption: number; mean: number }[]
  appliance_comparison: { name: string; normal: number; abnormal: number }[]
}

export interface QuantumResult {
  classical_features: string[]
  quantum_features: string[]
  accuracy_improvement: number
  training_time_reduction: number
  comparison: {
    accuracy: { name: string; value: number }[]
    features: { name: string; count: number }[]
    training_time: { epoch: string; Classical: number; Quantum: number }[]
  }
  circuit: QuantumCircuitInfo
  needs_more_data?: boolean
  message?: string
  current_record_count?: number
  data_points?: number
}

export interface QuantumCircuitInfo {
  n_qubits: number
  n_gates: number
  circuit_depth: number
  execution_time_ms: number
  gates: { RX: number; RY: number; RZ: number; CNOT: number }
  layers: (string | null)[][]
  gate_sequence: string[]
  qubits: string[]
  final_output: number[]
  measurement: { qubit: string; prob0: number; prob1: number }[]
  feature_embedding?: { qubit: string; encoding: string; processing: string; entanglement: string }[]
}

export interface DashboardData {
  current_consumption: number
  predicted_consumption: number
  bill: number
  savings: number
  carbon_reduction: number
  accuracy: number
  daily: { day: string; demand: number }[]
  weekly: { week: string; demand: number }[]
  monthly: { month: string; demand: number; consumption: number }[]
  yearly: { year: string; demand: number }[]
  future_prediction: { year: string; demand: number }[]
  peak_demand: { time: string; demand: number }[]
}

export interface InverterData {
  battery_capacity: number
  current_percentage: number
  charging_status: string
  charging_rate: number
  current_load: number
  backup_time: number
  solar_generation: number
}

export interface VoltageReading {
  time: string
  voltage: number
  frequency: number
  load: number
}

export interface VoltageData {
  readings: VoltageReading[]
  abnormal_count: number
  total_readings: number
  avg_voltage: number
  min_voltage: number
  max_voltage: number
  risk_distribution: { name: string; value: number }[]
  current_risk: string
}

export interface EnergyDataRecord {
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

export interface ChatMessage {
  id?: number
  message: string
  response: string
  created_at?: string
}

export interface TeamMember {
  name: string
  role: string
  photo: string
  linkedin: string
  github: string
}
