/*
Data Sync AI Enterprise - Complete Application Implementation
Multi-tenant architecture: Admin, Tenant, User roles
Rule Configuration & Data Validation workflows
*/
import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import './index.css'

// Import context providers
import { AuthProvider } from './contexts/AuthContext'
import { ValidationProvider } from './contexts/ValidationContext'

// Import separate page components
import LoginPage from './pages/LoginPage'
import UserDashboard from './pages/UserDashboard'
import RuleConfigurations from './pages/RuleConfigurations'
import Validate from './pages/Validate'

// Types
interface User {
  id: number
  email: string
  first_name: string
  last_name: string
  role: 'admin' | 'tenant' | 'user'
  is_approved: boolean
  domain: string
  created_at: string
}

interface AuthState {
  isAuthenticated: boolean
  user: User | null
  loading: boolean
}

// API Service
const api = {
  baseURL: 'http://localhost:5000/api',
  
  async checkAuth() {
    const response = await fetch(`${this.baseURL}/auth/me`, {
      credentials: 'include'
    })
    return response.json()
  },
  
  async logout() {
    const response = await fetch(`${this.baseURL}/auth/logout`, {
      method: 'POST',
      credentials: 'include'
    })
    return response.json()
  }
}

// Main App Component
const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    loading: true
  })

  useEffect(() => {
    checkAuthentication()
  }, [])

  const checkAuthentication = async () => {
    try {
      const response = await api.checkAuth()
      if (response.success) {
        setAuth({
          isAuthenticated: true,
          user: response.user,
          loading: false
        })
      } else {
        setAuth({ isAuthenticated: false, user: null, loading: false })
      }
    } catch (error) {
      setAuth({ isAuthenticated: false, user: null, loading: false })
    }
  }

  if (auth.loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!auth.isAuthenticated) {
    return (
      <>
        <Router>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
        <Toaster position="top-right" />
      </>
    )
  }

  return (
    <AuthProvider>
      <ValidationProvider>
        <Router>
          <Routes>
            {/* Dashboard */}
            <Route path="/" element={<UserDashboard />} />
            <Route path="/dashboard" element={<UserDashboard />} />
            
            {/* Rule Configuration */}
            <Route path="/rule-configurations" element={<RuleConfigurations />} />
            
            {/* Validate Component - 3-step workflow (Rule Configuration only) */}
            <Route path="/validate/:templateId" element={<Validate />} />
            
            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <Toaster position="top-right" />
        </Router>
      </ValidationProvider>
    </AuthProvider>
  )
}

export default App
