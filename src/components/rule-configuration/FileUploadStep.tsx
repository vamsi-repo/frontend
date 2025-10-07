import React, { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { CloudArrowUpIcon, DocumentTextIcon } from '@heroicons/react/24/outline'
import { useData } from '../../contexts/DataContext'
import { ruleAPI, FileUploadResponse } from '../../services/api'
import toast from 'react-hot-toast'

const FileUploadStep: React.FC = () => {
  const { setUploadedFile, setProcessing } = useData()

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return

    const file = acceptedFiles[0]
    
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel'
    ]
    
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload an Excel file (.xlsx or .xls)')
      return
    }

    try {
      setProcessing(true)
      const response = await ruleAPI.uploadFileForRules(file)
      const uploadedFile: FileUploadResponse = response.data
      
      setUploadedFile(uploadedFile)
      toast.success('File uploaded successfully!')
    } catch (error: any) {
      console.error('Upload failed:', error)
      toast.error(error.response?.data?.message || 'Upload failed')
    } finally {
      setProcessing(false)
    }
  }, [setUploadedFile, setProcessing])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    multiple: false
  })

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">
          Upload Excel File
        </h2>
        <p className="text-gray-700 text-base">
          Upload your Excel file to analyze structure and create a validation template.
          The file will be processed in DuckDB for column analysis.
        </p>
      </div>

      {/* Upload Area with Fixed Visibility */}
      <div
        {...getRootProps()}
        className={`relative border-3 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200 ${
          isDragActive
            ? 'border-blue-500 bg-blue-50 shadow-lg scale-105'
            : 'border-gray-400 bg-white hover:border-blue-400 hover:bg-blue-50 hover:shadow-md'
        }`}
      >
        <input {...getInputProps()} />
        
        <div className="mb-6">
          {isDragActive ? (
            <CloudArrowUpIcon className="mx-auto h-20 w-20 text-blue-500 animate-bounce" />
          ) : (
            <DocumentTextIcon className="mx-auto h-20 w-20 text-gray-500" />
          )}
        </div>
        
        <div className="mb-6">
          <p className="text-xl font-semibold text-gray-900 mb-3">
            {isDragActive
              ? 'Drop the file here...'
              : 'Drag and drop your Excel file here'
            }
          </p>
          <p className="text-base text-gray-600 mb-4">
            or
          </p>
          <button
            type="button"
            className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
          >
            <DocumentTextIcon className="h-5 w-5 mr-2" />
            Browse Files
          </button>
        </div>
        
        <p className="text-sm text-gray-600 font-medium">
          Supports .xlsx and .xls files up to 10MB
        </p>
      </div>

      {/* Info Section */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h4 className="font-semibold text-gray-900 mb-3 text-base">
          File Processing Workflow:
        </h4>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start">
            <span className="text-blue-600 mr-2">•</span>
            <span>File uploaded to temporary storage</span>
          </li>
          <li className="flex items-start">
            <span className="text-blue-600 mr-2">•</span>
            <span>DuckDB loads and analyzes file structure</span>
          </li>
          <li className="flex items-start">
            <span className="text-blue-600 mr-2">•</span>
            <span>Column names and data types detected</span>
          </li>
          <li className="flex items-start">
            <span className="text-blue-600 mr-2">•</span>
            <span>File discarded after template creation (security)</span>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default FileUploadStep
