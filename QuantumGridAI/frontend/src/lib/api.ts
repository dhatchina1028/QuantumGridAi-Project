import type {
  DashboardData, ForecastResult, InverterData, VoltageData,
  QuantumResult, ChatMessage, EnergyDataRecord, SavingsData, WastageData,
} from '../types'

const BASE_URL = import.meta.env.VITE_API_URL || "https://quantumgridai-project.onrender.com/api"

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('token')
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { ...headers, ...options?.headers },
    ...options,
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || `Request failed: ${res.status}`)
  }
  return res.json()
}

export const api = {
  predict: (data: any) => request<ForecastResult>('/predict', { method: 'POST', body: JSON.stringify(data) }),
  history: (params?: string) => request<{ date: string; demand: number; consumption: number; temperature: number; humidity: number }[]>(`/history${params || ''}`),
  bill: (data: any) => request<{ current_bill: number; future_bill: number; bill_comparison: number; tariff: number; tax: number; total: number }>('/bill', { method: 'POST', body: JSON.stringify(data) }),
  simulation: (scenario: string, base_load?: number) => request<{ prediction: number; bill: number; demand: number; savings: number; hourly: { time: string; demand: number }[] }>(`/simulation/${scenario}${base_load ? `?base_load=${base_load}` : ''}`),
  savings: (data: any) => request<SavingsData>('/savings', { method: 'POST', body: JSON.stringify(data) }),
  wastage: (data: any) => request<WastageData>('/wastage', { method: 'POST', body: JSON.stringify(data) }),
  quantum: () => request<QuantumResult>('/quantum'),
  dashboard: () => request<DashboardData>('/dashboard'),

  inverter: {
    get: () => request<InverterData>('/inverter'),
    update: (data: any) => request<InverterData>('/inverter', { method: 'POST', body: JSON.stringify(data) }),
  },
  voltage: {
    get: () => request<VoltageData>('/voltage'),
    record: (data: any) => request<{ message: string }>('/voltage/record', { method: 'POST', body: JSON.stringify(data) }),
  },
  usage: {
    get: () => request<{ id: number; date: string; consumption: number; time: string; temperature: number; humidity: number }[]>('/usage'),
    record: (data: any) => request<{ message: string }>('/usage/record', { method: 'POST', body: JSON.stringify(data) }),
  },
  chat: {
    send: (message: string) => request<ChatMessage>('/chat', { method: 'POST', body: JSON.stringify({ message }) }),
    history: () => request<ChatMessage[]>('/chat/history'),
  },
  energyData: {
    get: () => request<EnergyDataRecord[]>('/energy-data'),
    add: (data: any) => request<EnergyDataRecord>('/energy-data', { method: 'POST', body: JSON.stringify(data) }),
  },
}
