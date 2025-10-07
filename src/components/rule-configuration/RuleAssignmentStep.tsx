import React, { useState } from 'react'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import { useData } from '../../contexts/DataContext'
import { ruleAPI, ValidationRule } from '../../services/api'
import toast from 'react-hot-toast'

const RuleAssignmentStep: React.FC = () => {
  const { currentTemplate, updateTemplate } = useData()
  const [selectedColumn, setSelectedColumn] = useState<string | null>(null)
  const [availableRules] = useState<ValidationRule[]>([
    { id: 'required', type: 'required', message: 'This field is required', value: '' },
    { id: 'min_length', type: 'min_length', message: 'Minimum length not met', value: 3 },
    { id: 'max_length', type: 'max_length', message: 'Maximum length exceeded', value: 50 },
    { id: 'email', type: 'email', message: 'Invalid email format', value: '' },
    { id: 'numeric', type: 'numeric', message: 'Must be a number', value: '' },
    { id: 'pattern', type: 'pattern', message: 'Invalid format', value: '' }
  ])

  const handleSaveRules = async () => {
    if (!currentTemplate) {
      toast.error('No template selected')
      return
    }

    try {
      const rules = currentTemplate.columns.map(column => ({
        column_id: column.id,
        rules: column.validation_rules
      }))

      await ruleAPI.addValidationRules(currentTemplate.id, rules)
      toast.success('Validation rules saved successfully!')
    } catch (error: any) {
      console.error('Failed to save rules:', error)
      toast.error(error.response?.data?.message || 'Failed to save rules')
    }
  }

  if (!currentTemplate) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Please create a template first</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Assign Validation Rules
        </h2>
        <p className="text-gray-600">
          Configure validation rules for each column using drag-and-drop.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Available Rules */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Available Rules</h3>
          <DragDropContext onDragEnd={() => {}}>
            <Droppable droppableId="available-rules">
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="space-y-2"
                >
                  {availableRules.map((rule, index) => (
                    <Draggable key={rule.id} draggableId={rule.id} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-move"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="text-sm font-medium text-gray-900 capitalize">
                                {rule.type.replace('_', ' ')}
                              </h4>
                              <p className="text-xs text-gray-500">{rule.message}</p>
                            </div>
                            {rule.value && (
                              <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                                {rule.value}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>

        {/* Column Rules */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Column Rules</h3>
          <div className="space-y-4">
            {currentTemplate.columns.map((column) => (
              <div key={column.id} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-900">
                    {column.name}
                  </h4>
                  <span className="text-xs text-gray-500 capitalize">
                    {column.data_type}
                  </span>
                </div>
                
                <div className="min-h-[60px] border-2 border-dashed border-gray-300 rounded-lg p-2">
                  {column.validation_rules.length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-4">
                      Drag rules here
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {column.validation_rules.map((rule, index) => (
                        <div key={index} className="bg-white border border-gray-200 rounded px-2 py-1 text-xs">
                          {rule.type.replace('_', ' ')}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="mt-8 flex justify-end">
        <button
          onClick={handleSaveRules}
          className="btn-primary"
        >
          Save Validation Rules
        </button>
      </div>

      {/* Workflow Info */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Rule Configuration Workflow:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Rules are saved to SQL Fabric database</li>
          <li>• Original file is discarded for security</li>
          <li>• Template is ready for data validation</li>
          <li>• Rules can be edited later if needed</li>
        </ul>
      </div>
    </div>
  )
}

export default RuleAssignmentStep
