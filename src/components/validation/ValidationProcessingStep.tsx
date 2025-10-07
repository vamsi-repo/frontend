import React, { useEffect, useState } from 'react'
import { Template } from '../../services/api'
import LoadingSpinner from '../ui/LoadingSpinner'
import { Cog6ToothIcon } from '@heroicons/react/24/outline'

interface ValidationProcessingStepProps {
  validationId: string | null
  selectedTemplate: Template | null
}

const ValidationProcessingStep: React.FC<ValidationProcessingStepProps> = ({
  validationId,
  selectedTemplate
}) => {
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState('Initializing...')

  useEffect(() => {
    if (validationId) {
      simulateProgress()
    }
  }, [validationId])

  const simulateProgress = () => {
    const steps = [
      'Loading file into Lakehouse...',
      'Processing with DuckDB...',
      'Applying validation rules...',
      'Detecting errors...',
      'Generating corrections...',
      'Finalizing results...'
    ]

    let currentStepIndex = 0
    let currentProgress = 0

    const interval = setInterval(() => {
      currentProgress += Math.random() * 15
      
      if (currentProgress > (currentStepIndex + 1) * (100 / steps.length)) {
        currentStepIndex++
        if (currentStepIndex < steps.length) {
          setCurrentStep(steps[currentStepIndex])
        }
      }

      setProgress(Math.min(currentProgress, 95))

      if (currentProgress >= 95) {
        clearInterval(interval)
        setProgress(100)
        setCurrentStep('Validation complete!')
      }
    }, 500)

    return () => clearInterval(interval)
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Processing Validation
        </h2>
        <p className="text-gray-600">
          Your file is being processed according to the selected template rules.
        </p>
      </div>

      {/* Progress Section */}
      <div className="bg-gray-50 rounded-lg p-6 mb-6">
        <div className="flex items-center mb-4">
          <LoadingSpinner size="medium" className="mr-3" />
          <span className="text-lg font-medium text-gray-900">{currentStep}</span>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="flex justify-between text-sm text-gray-600">
          <span>Progress</span>
          <span>{progress.toFixed(0)}%</span>
        </div>
      </div>

      {/* Template Info */}
      {selectedTemplate && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Cog6ToothIcon className="h-6 w-6 text-gray-400 mr-3" />
            <h3 className="text-lg font-medium text-gray-900">
              Validation Template: {selectedTemplate.name}
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Columns ({selectedTemplate.columns.length})</h4>
              <div className="space-y-1">
                {selectedTemplate.columns.slice(0, 5).map(col => (
                  <div key={col.id} className="flex items-center text-sm text-gray-600">
                    <span className="w-2 h-2 bg-gray-400 rounded-full mr-2"></span>
                    {col.name} ({col.data_type})
                  </div>
                ))}
                {selectedTemplate.columns.length > 5 && (
                  <div className="text-sm text-gray-500 italic">
                    ...and {selectedTemplate.columns.length - 5} more columns
                  </div>
                )}
              </div>
            </div>
            
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Validation Rules</h4>
              <div className="space-y-1">
                {selectedTemplate.columns.filter(col => col.validation_rules.length > 0).slice(0, 5).map(col => (
                  <div key={col.id} className="text-sm text-gray-600">
                    <span className="font-medium">{col.name}:</span> {col.validation_rules.length} rules
                  </div>
                ))}
                {selectedTemplate.columns.filter(col => col.validation_rules.length > 0).length === 0 && (
                  <div className="text-sm text-gray-500 italic">No validation rules configured</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Workflow Info */}
      <div className="mt-6 text-sm text-gray-600">
        <h4 className="font-medium mb-2">Data Validation Workflow:</h4>
        <ul className="space-y-1">
          <li>• Original file stored in MS Fabric Lakehouse</li>
          <li>• Data loaded into DuckDB for processing</li>
          <li>• Validation rules applied row by row</li>
          <li>• Errors detected and corrections suggested</li>
          <li>• Corrected file generated and stored</li>
          <li>• Results saved to SQL Fabric database</li>
        </ul>
      </div>
    </div>
  )
}

export default ValidationProcessingStep
