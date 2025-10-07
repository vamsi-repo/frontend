import React from 'react'
import { 
  DocumentTextIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon 
} from '@heroicons/react/24/outline'

interface ValidationStatsCardsProps {
  stats: {
    total: number
    completed: number
    failed: number
    pending: number
    totalErrors: number
  }
}

const ValidationStatsCards: React.FC<ValidationStatsCardsProps> = ({ stats }) => {
  const cards = [
    {
      title: 'Total Validations',
      value: stats.total,
      icon: DocumentTextIcon,
      color: 'bg-blue-50 text-blue-600'
    },
    {
      title: 'Completed',
      value: stats.completed,
      icon: CheckCircleIcon,
      color: 'bg-green-50 text-green-600'
    },
    {
      title: 'Failed',
      value: stats.failed,
      icon: XCircleIcon,
      color: 'bg-red-50 text-red-600'
    },
    {
      title: 'Pending',
      value: stats.pending,
      icon: ExclamationTriangleIcon,
      color: 'bg-yellow-50 text-yellow-600'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card) => (
        <div key={card.title} className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <card.icon className={`h-6 w-6 ${card.color}`} />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    {card.title}
                  </dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    {card.value.toLocaleString()}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default ValidationStatsCards
