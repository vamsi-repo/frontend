import React, { useEffect, useState } from 'react'
import { validationAPI, ValidationResult, ValidationError } from '../../services/api'
import { 
  CheckCircleIcon, 
  ExclamationTriangleIcon, 
  ArrowDownIcon,
  DocumentArrowDownIcon 
} from '@heroicons/react/24/outline'
import toast from 'react-hot-toast'

interface ValidationResultsStepProps {
  validationId: string | null
  onComplete: () => void
}

const ValidationResultsStep: React.FC<ValidationResultsStepProps> = ({
  validationId,
  onComplete
}) => {
  const [results, setResults] = useState<ValidationResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [downloadingCorrections, setDownloadingCorrections] = useState(false)

  useEffect(() => {
    if (validationId) {
      fetchResults()
    }
  }, [validationId])

  const fetchResults = async () => {
    if (!validationId) return

    try {
      setLoading(true)
      const response = await validationAPI.getValidationResults(validationId)
      setResults(response.data)
    } catch (error) {
      console.error('Failed to fetch results:', error)
      toast.error('Failed to load validation results')
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadCorrectedFile = async () => {
    if (!validationId) return

    try {
      setDownloadingCorrections(true)
      const response = await validationAPI.downloadCorrectedFile(validationId)
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `corrected_${validationId}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      
      toast.success('Corrected file downloaded successfully!')
    } catch (error) {
      console.error('Download failed:', error)
      toast.error('Failed to download corrected file')
    } finally {
      setDownloadingCorrections(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!results) {
    return (
      <div className="text-center py-12">
        <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No results found</h3>
        <p className="mt-1 text-sm text-gray-500">Unable to load validation results.</p>
      </div>
    )
  }

  const successRate = results.total_rows > 0 
    ? ((results.total_rows - results.error_count) / results.total_rows) * 100 
    : 100

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Validation Results
        </h2>
        <p className="text-gray-600">
          Review the validation results and download the corrected file.
        </p>
      </div>

      {/* Results Summary */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-900">{results.total_rows?.toLocaleString()}</div>
            <div className="text-sm text-gray-500">Total Rows</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600">{results.error_count?.toLocaleString()}</div>
            <div className="text-sm text-gray-500">Errors Found</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {(results.total_rows - results.error_count)?.toLocaleString()}
            </div>
            <div className="text-sm text-gray-500">Valid Rows</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600">{successRate.toFixed(1)}%</div>
            <div className="text-sm text-gray-500">Success Rate</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
            <span>Data Quality</span>
            <span>{successRate.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full ${
                successRate >= 90 ? 'bg-green-500' : 
                successRate >= 70 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${successRate}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Status Badge */}
      <div className="flex items-center justify-center mb-6">
        {results.status === 'completed' ? (
          <div className="flex items-center bg-green-50 text-green-800 px-4 py-2 rounded-full">
            <CheckCircleIcon className="h-5 w-5 mr-2" />
            Validation Completed Successfully
          </div>
        ) : (
          <div className="flex items-center bg-red-50 text-red-800 px-4 py-2 rounded-full">
            <ExclamationTriangleIcon className="h-5 w-5 mr-2" />
            Validation Failed
          </div>
        )}
      </div>

      {/* Error Preview */}
      {results.errors && results.errors.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Error Preview (First 5 errors)
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Row</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Column</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Error</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Suggestion</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {results.errors.slice(0, 5).map((error, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{error.row}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{error.column}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{error.value}</td>
                    <td className="px-6 py-4 text-sm text-red-600">{error.message}</td>
                    <td className="px-6 py-4 text-sm text-green-600">{error.suggested_correction || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {results.errors.length > 5 && (
            <div className="mt-4 text-sm text-gray-500 text-center">
              ...and {results.errors.length - 5} more errors. Download the full report for details.
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        {results.status === 'completed' && results.corrected_file_url && (
          <button
            onClick={handleDownloadCorrectedFile}
            disabled={downloadingCorrections}
            className="btn-primary flex items-center justify-center"
          >
            {downloadingCorrections ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Downloading...
              </>
            ) : (
              <>
                <ArrowDownIcon className="h-5 w-5 mr-2" />
                Download Corrected File
              </>
            )}
          </button>
        )}
        
        <button
          onClick={() => {
            // Download error report logic here
            toast.info('Error report download not implemented yet')
          }}
          className="btn-secondary flex items-center justify-center"
        >
          <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
          Download Error Report
        </button>
        
        <button
          onClick={onComplete}
          className="btn-secondary"
        >
          Done
        </button>
      </div>

      {/* Workflow Info */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Files Stored:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Original file: Stored in MS Fabric Lakehouse</li>
          <li>• Corrected file: Generated and stored in Lakehouse</li>
          <li>• Validation results: Saved to SQL Fabric database</li>
          <li>• Error details: Available for download and review</li>
        </ul>
      </div>
    </div>
  )
}

export default ValidationResultsStep
