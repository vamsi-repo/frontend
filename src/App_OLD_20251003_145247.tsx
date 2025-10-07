/*
Data Sync AI Enterprise - Main Application
Fixed to use separate page components with proper routing
*/
import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'

// Import separate page components
import LoginPage from './pages/LoginPage'
import AdminDashboard from './pages/AdminDashboard'
import TenantDashboard from './pages/TenantDashboard'
import UserDashboard from './pages/UserDashboard'
import RuleConfigurations from './pages/RuleConfigurations'
import DataValidations from './pages/DataValidations'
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

// API Service - simplified version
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

// Protected Route wrapper
const ProtectedRoute: React.FC<{ children: React.ReactElement, allowedRoles?: string[] }> = ({ children, allowedRoles }) => {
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
    return <div className="loading">Loading...</div>
  }

  if (!auth.isAuthenticated || !auth.user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(auth.user.role)) {
    return <Navigate to="/" replace />
  }

  return children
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

  const handleLogout = async () => {
    try {
      await api.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setAuth({ isAuthenticated: false, user: null, loading: false })
      window.location.href = '/login'
    }
  }

  if (auth.loading) {
    return <div className="flex items-center justify-center min-h-screen">
      <div className="text-xl">Loading Data Sync AI Enterprise...</div>
    </div>
  }

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        
        {/* Protected Routes */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              {auth.user?.role === 'admin' ? <AdminDashboard /> :
               auth.user?.role === 'tenant' ? <TenantDashboard /> :
               <UserDashboard />}
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/rule-configurations" 
          element={
            <ProtectedRoute>
              <RuleConfigurations />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/data-validations" 
          element={
            <ProtectedRoute>
              <DataValidations />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/validate/:templateId" 
          element={
            <ProtectedRoute>
              <Validate />
            </ProtectedRoute>
          } 
        />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to={auth.isAuthenticated ? "/" : "/login"} replace />} />
      </Routes>
    </Router>
  )
}

export default App
