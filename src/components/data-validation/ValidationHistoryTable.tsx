import React from 'react'
import { ValidationResult } from '../../services/api'
import { formatDistanceToNow } from 'date-fns'
import { 
  CheckCircleIcon, 
  XCircleIcon, 
  ClockIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline'

interface ValidationHistoryTableProps {
  validations: ValidationResult[]
  onDownload: (validationId: string, filename: string) => void
  onRefresh: () => void
}

const ValidationHistoryTable: React.FC<ValidationHistoryTableProps> = ({
  validations,
  onDownload,
  onRefresh
}) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />
      case 'failed':
        return <XCircleIcon className="h-5 w-5 text-red-500" />
      case 'pending':
        return <ClockIcon className="h-5 w-5 text-yellow-500" />
      default:
        return <ClockIcon className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    const classes = {
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      pending: 'bg-yellow-100 text-yellow-800'
    }

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Validation ID
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Total Rows
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Errors
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Created
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {validations.map((validation) => (
            <tr key={validation.validation_id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  {getStatusIcon(validation.status)}
                  <span className="ml-2 text-sm font-medium text-gray-900">
                    {validation.validation_id.substring(0, 8)}...
                  </span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getStatusBadge(validation.status)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {validation.total_rows?.toLocaleString() || 'N/A'}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`text-sm font-medium ${validation.error_count > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {validation.error_count || 0}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {validation.created_at ? formatDistanceToNow(new Date(validation.created_at), { addSuffix: true }) : 'N/A'}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div className="flex space-x-2">
                  {validation.status === 'completed' && validation.corrected_file_url && (
                    <button
                      onClick={() => onDownload(validation.validation_id, `corrected_${validation.validation_id}.xlsx`)}
                      className="text-primary-600 hover:text-primary-700 flex items-center"
                    >
                      <ArrowDownIcon className="h-4 w-4 mr-1" />
                      Download
                    </button>
                  )}
                  <button
                    className="text-gray-600 hover:text-gray-700"
                    onClick={() => {/* View details */}}
                  >
                    View
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ValidationHistoryTable
