import React, { createContext, useContext, useReducer, ReactNode } from 'react'
import { Template, ValidationResult, FileUploadResponse } from '../services/api'

interface DataState {
  // Rule Configuration State
  uploadedFile: FileUploadResponse | null
  currentTemplate: Template | null
  templates: Template[]
  
  // Validation State
  validationFile: FileUploadResponse | null
  validationResults: ValidationResult | null
  validationHistory: ValidationResult[]
  
  // UI State
  isProcessing: boolean
  currentStep: number
  error: string | null
}

type DataAction =
  | { type: 'SET_UPLOADED_FILE'; payload: FileUploadResponse }
  | { type: 'SET_CURRENT_TEMPLATE'; payload: Template }
  | { type: 'SET_TEMPLATES'; payload: Template[] }
  | { type: 'ADD_TEMPLATE'; payload: Template }
  | { type: 'UPDATE_TEMPLATE'; payload: Template }
  | { type: 'DELETE_TEMPLATE'; payload: string }
  | { type: 'SET_VALIDATION_FILE'; payload: FileUploadResponse }
  | { type: 'SET_VALIDATION_RESULTS'; payload: ValidationResult }
  | { type: 'SET_VALIDATION_HISTORY'; payload: ValidationResult[] }
  | { type: 'SET_PROCESSING'; payload: boolean }
  | { type: 'SET_CURRENT_STEP'; payload: number }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_RULE_CONFIG_DATA' }
  | { type: 'CLEAR_VALIDATION_DATA' }
  | { type: 'RESET_STATE' }

const initialState: DataState = {
  uploadedFile: null,
  currentTemplate: null,
  templates: [],
  validationFile: null,
  validationResults: null,
  validationHistory: [],
  isProcessing: false,
  currentStep: 1,
  error: null,
}

function dataReducer(state: DataState, action: DataAction): DataState {
  switch (action.type) {
    case 'SET_UPLOADED_FILE':
      return { ...state, uploadedFile: action.payload, error: null }
    case 'SET_CURRENT_TEMPLATE':
      return { ...state, currentTemplate: action.payload, error: null }
    case 'SET_TEMPLATES':
      return { ...state, templates: action.payload, error: null }
    case 'ADD_TEMPLATE':
      return { 
        ...state, 
        templates: [...state.templates, action.payload],
        currentTemplate: action.payload,
        error: null 
      }
    case 'UPDATE_TEMPLATE':
      return {
        ...state,
        templates: state.templates.map(t => 
          t.id === action.payload.id ? action.payload : t
        ),
        currentTemplate: action.payload,
        error: null
      }
    case 'DELETE_TEMPLATE':
      return {
        ...state,
        templates: state.templates.filter(t => t.id !== action.payload),
        currentTemplate: state.currentTemplate?.id === action.payload ? null : state.currentTemplate,
        error: null
      }
    case 'SET_VALIDATION_FILE':
      return { ...state, validationFile: action.payload, error: null }
    case 'SET_VALIDATION_RESULTS':
      return { ...state, validationResults: action.payload, error: null }
    case 'SET_VALIDATION_HISTORY':
      return { ...state, validationHistory: action.payload, error: null }
    case 'SET_PROCESSING':
      return { ...state, isProcessing: action.payload }
    case 'SET_CURRENT_STEP':
      return { ...state, currentStep: action.payload }
    case 'SET_ERROR':
      return { ...state, error: action.payload }
    case 'CLEAR_RULE_CONFIG_DATA':
      return {
        ...state,
        uploadedFile: null,
        currentTemplate: null,
        currentStep: 1,
        error: null
      }
    case 'CLEAR_VALIDATION_DATA':
      return {
        ...state,
        validationFile: null,
        validationResults: null,
        currentStep: 1,
        error: null
      }
    case 'RESET_STATE':
      return initialState
    default:
      return state
  }
}

interface DataContextType extends DataState {
  // Rule Configuration Actions
  setUploadedFile: (file: FileUploadResponse) => void
  setCurrentTemplate: (template: Template) => void
  setTemplates: (templates: Template[]) => void
  addTemplate: (template: Template) => void
  updateTemplate: (template: Template) => void
  deleteTemplate: (templateId: string) => void
  clearRuleConfigData: () => void
  
  // Validation Actions
  setValidationFile: (file: FileUploadResponse) => void
  setValidationResults: (results: ValidationResult) => void
  setValidationHistory: (history: ValidationResult[]) => void
  clearValidationData: () => void
  
  // UI Actions
  setProcessing: (processing: boolean) => void
  setCurrentStep: (step: number) => void
  setError: (error: string | null) => void
  resetState: () => void
  
  // Computed Properties
  hasUploadedFile: boolean
  hasValidationFile: boolean
  hasValidationResults: boolean
  canProceedToNextStep: boolean
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export const useData = () => {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}

interface DataProviderProps {
  children: ReactNode
}

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(dataReducer, initialState)

  // Rule Configuration Actions
  const setUploadedFile = (file: FileUploadResponse) => {
    dispatch({ type: 'SET_UPLOADED_FILE', payload: file })
  }

  const setCurrentTemplate = (template: Template) => {
    dispatch({ type: 'SET_CURRENT_TEMPLATE', payload: template })
  }

  const setTemplates = (templates: Template[]) => {
    dispatch({ type: 'SET_TEMPLATES', payload: templates })
  }

  const addTemplate = (template: Template) => {
    dispatch({ type: 'ADD_TEMPLATE', payload: template })
  }

  const updateTemplate = (template: Template) => {
    dispatch({ type: 'UPDATE_TEMPLATE', payload: template })
  }

  const deleteTemplate = (templateId: string) => {
    dispatch({ type: 'DELETE_TEMPLATE', payload: templateId })
  }

  const clearRuleConfigData = () => {
    dispatch({ type: 'CLEAR_RULE_CONFIG_DATA' })
  }

  // Validation Actions
  const setValidationFile = (file: FileUploadResponse) => {
    dispatch({ type: 'SET_VALIDATION_FILE', payload: file })
  }

  const setValidationResults = (results: ValidationResult) => {
    dispatch({ type: 'SET_VALIDATION_RESULTS', payload: results })
  }

  const setValidationHistory = (history: ValidationResult[]) => {
    dispatch({ type: 'SET_VALIDATION_HISTORY', payload: history })
  }

  const clearValidationData = () => {
    dispatch({ type: 'CLEAR_VALIDATION_DATA' })
  }

  // UI Actions
  const setProcessing = (processing: boolean) => {
    dispatch({ type: 'SET_PROCESSING', payload: processing })
  }

  const setCurrentStep = (step: number) => {
    dispatch({ type: 'SET_CURRENT_STEP', payload: step })
  }

  const setError = (error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error })
  }

  const resetState = () => {
    dispatch({ type: 'RESET_STATE' })
  }

  // Computed Properties
  const hasUploadedFile = state.uploadedFile !== null
  const hasValidationFile = state.validationFile !== null
  const hasValidationResults = state.validationResults !== null
  
  const canProceedToNextStep = () => {
    switch (state.currentStep) {
      case 1:
        return hasUploadedFile
      case 2:
        return state.currentTemplate !== null
      case 3:
        return true // Rules can be optional
      default:
        return false
    }
  }

  const value: DataContextType = {
    ...state,
    setUploadedFile,
    setCurrentTemplate,
    setTemplates,
    addTemplate,
    updateTemplate,
    deleteTemplate,
    clearRuleConfigData,
    setValidationFile,
    setValidationResults,
    setValidationHistory,
    clearValidationData,
    setProcessing,
    setCurrentStep,
    setError,
    resetState,
    hasUploadedFile,
    hasValidationFile,
    hasValidationResults,
    canProceedToNextStep: canProceedToNextStep(),
  }

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  )
}
