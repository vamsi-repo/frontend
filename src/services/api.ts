import axios from 'axios'
import toast from 'react-hot-toast'

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user_data')
      window.location.href = '/login'
    }
    
    const message = error.response?.data?.message || error.response?.data?.error || 'An error occurred'
    
    return Promise.reject(error)
  }
)

// Types
export interface User {
  id: string
  email: string
  role: 'admin' | 'tenant' | 'user'
  tenant_id?: string
  name?: string
  status: 'active' | 'inactive' | 'pending'
}

export interface Template {
  template_id: number
  template_name: string
  file_name: string
  headers: string[]
  status: string
  created_at: string
}

export interface Rule {
  rule_type_id: number
  rule_name: string
  description: string
  parameters: any
  is_custom: boolean
}

export interface ErrorLocation {
  row: number
  value: string
  rule_failed: string
  reason: string
}

// ============================================================================
// RULE CONFIGURATION WORKFLOW API (Steps 1-3)
// FIXED: Using correct backend endpoints
// ============================================================================

export const ruleConfigAPI = {
  // Step 0: Upload file for rule configuration
  // CORRECT: Using /rule-config/upload endpoint
  uploadFile: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    console.log('📤 [API] Calling /rule-config/upload for file:', file.name)
    return api.post('/rule-config/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },

  // Step 1: Select headers for rule configuration
  selectHeaders: (data: { selected_headers: string[] }) => {
    console.log('📋 [API] Calling /rule-config/select-headers')
    return api.post('/rule-config/select-headers', data)
  },

  // Step 2: Configure validation rules
  configureRules: (data: { rules_config: Record<string, string[]> }) => {
    console.log('⚙️ [API] Calling /rule-config/configure-rules')
    return api.post('/rule-config/configure-rules', data)
  },

  // Get template by ID
  getTemplate: (templateId: number, sheetName?: string) => {
    console.log(`📄 [API] Calling /rule-config/get-template/${templateId}`)
    return api.get(`/rule-config/get-template/${templateId}`)
  },

  // Get template rules
  getTemplateRules: (templateId: number) => {
    console.log(`📋 [API] Calling /rule-config/get-template-rules/${templateId}`)
    return api.get(`/rule-config/get-template-rules/${templateId}`)
  },

  // Get all available validation rules
  getAllRules: () => {
    console.log('📜 [API] Calling /rule-config/get-all-rules')
    return api.get('/rule-config/get-all-rules')
  },

  // Finish rule configuration
  finish: () => {
    console.log('✅ [API] Calling /rule-config/finish')
    return api.post('/rule-config/finish')
  },

  // Get configuration history
  getHistory: () => {
    console.log('📊 [API] Calling /rule-config/history')
    return api.get('/rule-config/history')
  },

  // Delete template
  deleteTemplate: (templateId: string) => {
    console.log(`🗑️ [API] Calling /rule-config/delete/${templateId}`)
    return api.delete(`/rule-config/delete/${templateId}`)
  },
}

// Data Validation API removed - only Rule Configuration remains

// ============================================================================
// LEGACY/COMPATIBILITY API EXPORTS
// ============================================================================

// For backward compatibility - map to new rule config API
export const getTemplate = (templateId: number, sheetName?: string) =>
  ruleConfigAPI.getTemplate(templateId, sheetName)

export const getTemplateRules = (templateId: number) =>
  ruleConfigAPI.getTemplateRules(templateId)

export const getRules = () =>
  ruleConfigAPI.getAllRules()

export const submitStepOne = (data: { headers: string[]; new_header_row?: number }) =>
  ruleConfigAPI.selectHeaders({ selected_headers: data.headers })

export const submitStepTwo = (data: { validations: any; action: string }) => {
  // FIX: Backend expects 'validations' key, not 'rules_config'
  return api.post('/rule-config/configure-rules', {
    validations: data.validations,
    action: data.action
  })
}

// Legacy validation functions removed - no longer supported

export const setValidationFrequency = (templateId: number, data: { validation_frequency: string }) =>
  api.post(`/templates/${templateId}/frequency`, data)

export const approveSftpFile = (templateId: number, data: any) =>
  api.post(`/sftp/approve/${templateId}`, data)

// ============================================================================
// AUTH API
// ============================================================================

export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', { username: credentials.email, password: credentials.password }),
    
  register: (data: { email: string; password: string; first_name: string; last_name: string }) =>
    api.post('/auth/register', data),
    
  logout: () =>
    api.post('/auth/logout'),
    
  me: () =>
    api.get('/auth/me'),
    
  refreshToken: () =>
    api.post('/auth/refresh'),
}

// ============================================================================
// TEMPLATE MANAGEMENT API
// ============================================================================

export const templateAPI = {
  // Get all templates
  getAll: () =>
    api.get('/templates'),
    
  // Get template by ID
  getById: (id: number) =>
    api.get(`/templates/${id}`),
    
  // Delete template
  delete: (id: number) =>
    api.delete(`/templates/${id}`),
    
  // Update template
  update: (id: number, data: any) =>
    api.put(`/templates/${id}`, data),
}

// ============================================================================
// DASHBOARD API
// ============================================================================

export const dashboardAPI = {
  getStats: () =>
    api.get('/dashboard/stats'),
    
  getRecentActivity: () =>
    api.get('/dashboard/activity'),
    
  getChartData: (type: 'validation' | 'templates' | 'errors', period: '7d' | '30d' | '90d') =>
    api.get(`/dashboard/charts/${type}?period=${period}`),
}

// ============================================================================
// ADMIN API
// ============================================================================

export const adminAPI = {
  // User management
  getUsers: () =>
    api.get('/admin/users'),
    
  createUser: (userData: any) =>
    api.post('/admin/users', userData),
    
  updateUser: (id: string, userData: any) =>
    api.put(`/admin/users/${id}`, userData),
    
  deleteUser: (id: string) =>
    api.delete(`/admin/users/${id}`),
    
  approveUser: (userId: number) =>
    api.post(`/admin/users/${userId}/approve`),
    
  rejectUser: (userId: number) =>
    api.post(`/admin/users/${userId}/reject`),
    
  changeUserRole: (userId: number, role: string) =>
    api.post(`/admin/users/${userId}/change-role`, { role }),
    
  // Tenant management
  getTenants: () =>
    api.get('/admin/tenants'),
    
  createTenant: (tenantData: any) =>
    api.post('/admin/tenants', tenantData),
    
  // System stats
  getSystemStats: () =>
    api.get('/admin/stats'),
    
  // Audit logs
  getAuditLogs: (page = 1, limit = 50) =>
    api.get(`/admin/audit-logs?page=${page}&limit=${limit}`),
}

// ============================================================================
// TENANT API
// ============================================================================

export const tenantAPI = {
  // Domain user management
  getDomainUsers: () =>
    api.get('/tenant/domain-users'),
    
  approveUser: (user_id: number) =>
    api.post(`/tenant/users/${user_id}/approve`),
    
  rejectUser: (user_id: number) =>
    api.post(`/tenant/users/${user_id}/reject`),
    
  // Tenant stats
  getTenantStats: () =>
    api.get('/dashboard/stats'),
}

// ============================================================================
// CONVENIENCE EXPORTS
// ============================================================================

export const uploadFile = (file: File) => ruleConfigAPI.uploadFile(file)
export const getRuleConfigurations = () => templateAPI.getAll()
export const deleteTemplate = (id: string | number) => templateAPI.delete(Number(id))

// Validation API removed

// Validation Result type for components
export interface ValidationResult {
  id: string
  template_name: string
  filename: string
  status: 'completed' | 'failed' | 'pending'
  total_rows: number
  valid_rows: number
  error_count: number
  created_at: string
  user_email: string
}

export default api
