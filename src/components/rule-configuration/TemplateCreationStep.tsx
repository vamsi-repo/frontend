import React, { useState, useEffect } from 'react'
import { useData } from '../../contexts/DataContext'
import { ruleAPI, Template, TemplateColumn } from '../../services/api'
import toast from 'react-hot-toast'

const TemplateCreationStep: React.FC = () => {
  const { uploadedFile, setCurrentTemplate, setProcessing } = useData()
  const [templateName, setTemplateName] = useState('')
  const [columns, setColumns] = useState<TemplateColumn[]>([])

  useEffect(() => {
    if (uploadedFile) {
      setTemplateName(`Template_${uploadedFile.filename.replace(/\.[^/.]+$/, "")}`)
      
      // Convert uploaded file columns to template columns
      const templateColumns: TemplateColumn[] = uploadedFile.columns.map((colName, index) => ({
        id: `col_${index}`,
        name: colName,
        data_type: detectDataType(colName, uploadedFile.preview_data),
        is_required: false,
        validation_rules: []
      }))
      
      setColumns(templateColumns)
    }
  }, [uploadedFile])

  const detectDataType = (columnName: string, previewData: any[]): string => {
    const lowerName = columnName.toLowerCase()
    
    if (lowerName.includes('email')) return 'email'
    if (lowerName.includes('date') || lowerName.includes('time')) return 'date'
    if (lowerName.includes('phone') || lowerName.includes('number')) return 'numeric'
    
    // Analyze sample data
    if (previewData && previewData.length > 0) {
      const sampleValue = previewData[0][columnName]
      if (typeof sampleValue === 'number') return 'numeric'
      if (typeof sampleValue === 'boolean') return 'boolean'
    }
    
    return 'text'
  }

  const handleColumnChange = (index: number, field: keyof TemplateColumn, value: any) => {
    const updatedColumns = [...columns]
    updatedColumns[index] = { ...updatedColumns[index], [field]: value }
    setColumns(updatedColumns)
  }

  const handleCreateTemplate = async () => {
    if (!templateName.trim()) {
      toast.error('Please enter a template name')
      return
    }

    if (!uploadedFile) {
      toast.error('No file uploaded')
      return
    }

    try {
      setProcessing(true)
      
      const response = await ruleAPI.createTemplate({
        file_id: uploadedFile.file_id,
        template_name: templateName.trim(),
        columns: columns.map(col => ({
          name: col.name,
          data_type: col.data_type,
          is_required: col.is_required
        }))
      })

      const template: Template = response.data
      setCurrentTemplate(template)
      toast.success('Template created successfully!')
    } catch (error: any) {
      console.error('Template creation failed:', error)
      toast.error(error.response?.data?.message || 'Template creation failed')
    } finally {
      setProcessing(false)
    }
  }

  if (!uploadedFile) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Please upload a file first</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Create Validation Template
        </h2>
        <p className="text-gray-600">
          Configure your template based on the uploaded file structure.
        </p>
      </div>

      {/* Template Name */}
      <div className="mb-6">
        <label htmlFor="templateName" className="block text-sm font-medium text-gray-700 mb-2">
          Template Name
        </label>
        <input
          type="text"
          id="templateName"
          value={templateName}
          onChange={(e) => setTemplateName(e.target.value)}
          className="input-primary"
          placeholder="Enter template name"
        />
      </div>

      {/* File Info */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h4 className="text-sm font-medium text-gray-900 mb-2">File Information</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Filename:</span>
            <span className="ml-2 font-medium">{uploadedFile.filename}</span>
          </div>
          <div>
            <span className="text-gray-600">Size:</span>
            <span className="ml-2 font-medium">{(uploadedFile.size / 1024).toFixed(1)} KB</span>
          </div>
          <div>
            <span className="text-gray-600">Columns:</span>
            <span className="ml-2 font-medium">{uploadedFile.columns.length}</span>
          </div>
          <div>
            <span className="text-gray-600">Preview Rows:</span>
            <span className="ml-2 font-medium">{uploadedFile.preview_data?.length || 0}</span>
          </div>
        </div>
      </div>

      {/* Column Configuration */}
      <div className="mb-6">
        <h4 className="text-lg font-medium text-gray-900 mb-4">Column Configuration</h4>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Column Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Required
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sample Data
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {columns.map((column, index) => (
                <tr key={column.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {column.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={column.data_type}
                      onChange={(e) => handleColumnChange(index, 'data_type', e.target.value)}
                      className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="text">Text</option>
                      <option value="numeric">Numeric</option>
                      <option value="email">Email</option>
                      <option value="date">Date</option>
                      <option value="boolean">Boolean</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={column.is_required}
                      onChange={(e) => handleColumnChange(index, 'is_required', e.target.checked)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {uploadedFile.preview_data?.[0]?.[column.name] || 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Button */}
      <div className="flex justify-end">
        <button
          onClick={handleCreateTemplate}
          className="btn-primary"
        >
          Create Template
        </button>
      </div>
    </div>
  )
}

export default TemplateCreationStep
