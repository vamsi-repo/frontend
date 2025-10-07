import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import './App.css'

// Import the simple page-based components from documents
import Dashboard from './pages/Dashboard'
import RuleConfigurations from './pages/RuleConfigurations'
import DataValidations from './pages/DataValidations'
import Login from './pages/Login'

// Simple authentication wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  // For now, assume user is authenticated after login
  // You can add proper auth check here later
  return <>{children}</>
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Main routes matching your document structure */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/rule-configurations" element={<ProtectedRoute><RuleConfigurations /></ProtectedRoute>} />
        <Route path="/data-validations" element={<ProtectedRoute><DataValidations /></ProtectedRoute>} />
        <Route path="/login" element={<Login />} />
        
        {/* Catch all - redirect to dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  )
}

export default App
