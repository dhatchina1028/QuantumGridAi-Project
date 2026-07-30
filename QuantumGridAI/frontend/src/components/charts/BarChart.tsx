import { BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface BarChartProps {
  data: any[]
  dataKey: string
  xKey?: string
  height?: number
  color?: string
}

export default function BarChart({ data, dataKey, xKey = 'name', height = 300, color = '#7c3aed' }: BarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReBarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis dataKey={xKey} tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            background: 'rgba(26,26,46,0.95)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 12,
            backdropFilter: 'blur(12px)',
          }}
          labelStyle={{ color: '#fff' }}
          itemStyle={{ color }}
        />
        <Bar dataKey={dataKey} fill={color} radius={[6, 6, 0, 0]} />
      </ReBarChart>
    </ResponsiveContainer>
  )
}
