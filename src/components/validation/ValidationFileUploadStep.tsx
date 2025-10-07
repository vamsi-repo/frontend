import React, { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { CloudArrowUpIcon, DocumentTextIcon } from '@heroicons/react/24/outline'
import { useData } from '../../contexts/DataContext'
import { validationAPI, Template } from '../../services/api'
import toast from 'react-hot-toast'

interface ValidationFileUploadStepProps {
  templates: Template[]
  selectedTemplate: Template | null
  onTemplateSelect: (template: Template) => void
}

const ValidationFileUploadStep: React.FC<ValidationFileUploadStepProps> = ({
  templates,
  selectedTemplate,
  onTemplateSelect
}) => {
  const { setValidationFile, setProcessing } = useData()

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return
    if (!selectedTemplate) {
      toast.error('Please select a template first')
      return
    }

    const file = acceptedFiles[0]
    
    try {
      setProcessing(true)
      const response = await validationAPI.uploadFileForValidation(file, selectedTemplate.id)
      setValidationFile(response.data)
      toast.success('File uploaded successfully!')
    } catch (error: any) {
      console.error('Upload failed:', error)
      toast.error(error.response?.data?.message || 'Upload failed')
    } finally {
      setProcessing(false)
    }
  }, [selectedTemplate, setValidationFile, setProcessing])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    multiple: false
  })

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Upload File for Validation
        </h2>
        <p className="text-gray-600">
          Select a template and upload your data file for validation.
        </p>
      </div>

      {/* Template Selection */}
      <div className="mb-6">
        <label htmlFor="template" className="block text-sm font-medium text-gray-700 mb-2">
          Select Template
        </label>
        <select
          id="template"
          value={selectedTemplate?.id || ''}
          onChange={(e) => {
            const template = templates.find(t => t.id === e.target.value)
            if (template) onTemplateSelect(template)
          }}
          className="input-primary"
        >
          <option value="">Choose a template...</option>
          {templates.map(template => (
            <option key={template.id} value={template.id}>
              {template.name} ({template.columns.length} columns)
            </option>
          ))}
        </select>
      </div>

      {/* File Upload */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-primary-500 bg-primary-50'
            : selectedTemplate
            ? 'border-gray-300 hover:border-primary-400'
            : 'border-gray-200 bg-gray-50 cursor-not-allowed'
        }`}
      >
        <input {...getInputProps()} disabled={!selectedTemplate} />
        
        <div className="mb-4">
          {isDragActive ? (
            <CloudArrowUpIcon className="mx-auto h-16 w-16 text-primary-500" />
          ) : (
            <DocumentTextIcon className={`mx-auto h-16 w-16 ${selectedTemplate ? 'text-gray-400' : 'text-gray-300'}`} />
          )}
        </div>
        
        <div>
          <p className={`text-lg mb-2 ${selectedTemplate ? 'text-gray-600' : 'text-gray-400'}`}>
            {!selectedTemplate
              ? 'Select a template first'
              : isDragActive
              ? 'Drop the file here...'
              : 'Drag and drop your data file here, or click to select'
            }
          </p>
          <p className="text-sm text-gray-500">
            Supports .xlsx and .xls files up to 10MB
          </p>
        </div>
      </div>

      {selectedTemplate && (
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Template: {selectedTemplate.name}</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-blue-800">
            {selectedTemplate.columns.map(col => (
              <div key={col.id} className="flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                {col.name}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ValidationFileUploadStep
