import React, { useEffect, useState } from 'react'
import { dashboardAPI } from '../../services/api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface ChartCardProps {
  title: string
  subtitle: string
  period: '7d' | '30d' | '90d'
  onPeriodChange: (period: '7d' | '30d' | '90d') => void
  chartType: 'validation' | 'templates' | 'errors'
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  period,
  onPeriodChange,
  chartType
}) => {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchChartData()
  }, [period, chartType])

  const fetchChartData = async () => {
    try {
      setLoading(true)
      const response = await dashboardAPI.getChartData(chartType, period)
      setData(response.data)
    } catch (error) {
      console.error('Failed to fetch chart data:', error)
      // Use mock data for demo
      setData([
        { date: '2024-01-01', value: 10 },
        { date: '2024-01-02', value: 15 },
        { date: '2024-01-03', value: 12 },
        { date: '2024-01-04', value: 18 },
        { date: '2024-01-05', value: 22 },
        { date: '2024-01-06', value: 25 },
        { date: '2024-01-07', value: 30 },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <p className="text-sm text-gray-500">{subtitle}</p>
          </div>
          <select
            value={period}
            onChange={(e) => onPeriodChange(e.target.value as any)}
            className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
        
        <div className="h-64">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  )
}

export default ChartCard
