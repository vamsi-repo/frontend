import React from 'react'
import { Link } from 'react-router-dom'
import { 
  DocumentTextIcon,
  CheckCircleIcon,
  ChartBarIcon,
  PlusIcon
} from '@heroicons/react/24/outline'

const QuickActions: React.FC = () => {
  const actions = [
    {
      title: 'Create Template',
      description: 'Build new validation rules',
      icon: DocumentTextIcon,
      href: '/rule-configurations',
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      title: 'Validate Data',
      description: 'Run data validation',
      icon: CheckCircleIcon,
      href: '/validate',
      color: 'bg-green-500 hover:bg-green-600'
    },
    {
      title: 'View Reports',
      description: 'Check validation history',
      icon: ChartBarIcon,
      href: '/data-validations',
      color: 'bg-purple-500 hover:bg-purple-600'
    }
  ]

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {actions.map((action) => (
          <Link
            key={action.title}
            to={action.href}
            className="group relative p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
          >
            <div className="flex items-center">
              <div className={`p-2 rounded-lg ${action.color} text-white`}>
                <action.icon className="h-5 w-5" />
              </div>
              <div className="ml-3">
                <h4 className="text-sm font-medium text-gray-900 group-hover:text-primary-600">
                  {action.title}
                </h4>
                <p className="text-xs text-gray-500">
                  {action.description}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default QuickActions
