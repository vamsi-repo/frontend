import React from 'react'

interface StatsCardProps {
  title: string
  value: number | string
  change?: React.ReactNode
  percentage?: string
  icon: React.ElementType
  color: 'blue' | 'green' | 'emerald' | 'red' | 'yellow'
}

const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  change,
  percentage,
  icon: Icon,
  color
}) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    red: 'bg-red-50 text-red-600',
    yellow: 'bg-yellow-50 text-yellow-600'
  }

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Icon className={`h-6 w-6 ${colorClasses[color]}`} />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">
                {title}
              </dt>
              <dd className="flex items-baseline">
                <div className="text-2xl font-semibold text-gray-900">
                  {typeof value === 'number' ? value.toLocaleString() : value}
                </div>
                {percentage && (
                  <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                    {percentage}%
                  </div>
                )}
                {change && (
                  <div className="ml-2 flex items-baseline text-sm">
                    {change}
                  </div>
                )}
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StatsCard
