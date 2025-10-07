import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChartBarIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  PlusIcon,
} from '@heroicons/react/24/outline'
import { dashboardAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import StatsCard from '../components/dashboard/StatsCard'
import ActivityFeed from '../components/dashboard/ActivityFeed'
import ChartCard from '../components/dashboard/ChartCard'
import QuickActions from '../components/dashboard/QuickActions'

interface DashboardStats {
  total_templates: number
  total_validations: number
  successful_validations: number
  failed_validations: number
  pending_validations: number
  total_errors_detected: number
  total_errors_corrected: number
  templates_change: number
  validations_change: number
  errors_change: number
}

interface Activity {
  id: string
  type: 'template_created' | 'validation_completed' | 'validation_failed' | 'rule_updated'
  message: string
  timestamp: string
  user: string
  status: 'success' | 'error' | 'warning' | 'info'
}

const Dashboard: React.FC = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d'>('7d')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const [statsResponse, activityResponse] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getRecentActivity()
      ])
      
      setStats(statsResponse.data)
      setActivities(activityResponse.data)
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  const formatChange = (change: number) => {
    const isPositive = change >= 0
    const Icon = isPositive ? ArrowUpIcon : ArrowDownIcon
    const colorClass = isPositive ? 'text-green-600' : 'text-red-600'
    
    return (
      <div className={`flex items-center ${colorClass}`}>
        <Icon className="h-4 w-4 mr-1" />
        <span className="text-sm font-medium">{Math.abs(change)}%</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {getGreeting()}, {user?.name || user?.email}
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Welcome to your Data Sync AI dashboard
              </p>
            </div>
            <div className="flex space-x-3">
              <Link
                to="/rule-configurations"
                className="btn-primary flex items-center"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                New Template
              </Link>
              <Link
                to="/validate"
                className="btn-secondary flex items-center"
              >
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                Validate Data
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Templates"
            value={stats?.total_templates || 0}
            change={formatChange(stats?.templates_change || 0)}
            icon={DocumentTextIcon}
            color="blue"
          />
          <StatsCard
            title="Total Validations"
            value={stats?.total_validations || 0}
            change={formatChange(stats?.validations_change || 0)}
            icon={ChartBarIcon}
            color="green"
          />
          <StatsCard
            title="Successful Validations"
            value={stats?.successful_validations || 0}
            percentage={(stats?.total_validations ? 
              (stats.successful_validations / stats.total_validations) * 100 : 0
            ).toFixed(1)}
            icon={CheckCircleIcon}
            color="emerald"
          />
          <StatsCard
            title="Errors Detected"
            value={stats?.total_errors_detected || 0}
            change={formatChange(stats?.errors_change || 0)}
            icon={ExclamationTriangleIcon}
            color="red"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Charts Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <QuickActions />
            
            {/* Charts */}
            <div className="space-y-6">
              <ChartCard
                title="Validation Trends"
                subtitle="Success rate over time"
                period={selectedPeriod}
                onPeriodChange={setSelectedPeriod}
                chartType="validation"
              />
              
              <ChartCard
                title="Error Detection"
                subtitle="Errors found and corrected"
                period={selectedPeriod}
                onPeriodChange={setSelectedPeriod}
                chartType="errors"
              />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Recent Activity */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Recent Activity
                </h3>
                <Link
                  to="/data-validations"
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  View all
                </Link>
              </div>
              <ActivityFeed activities={activities} />
            </div>

            {/* Status Overview */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Validation Status
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                    <span className="text-sm text-gray-600">Completed</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {stats?.successful_validations || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                    <span className="text-sm text-gray-600">Pending</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {stats?.pending_validations || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                    <span className="text-sm text-gray-600">Failed</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {stats?.failed_validations || 0}
                  </span>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                  <span>Success Rate</span>
                  <span>
                    {stats?.total_validations ? 
                      Math.round((stats.successful_validations / stats.total_validations) * 100) : 0
                    }%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${stats?.total_validations ? 
                        (stats.successful_validations / stats.total_validations) * 100 : 0
                      }%`
                    }}
                  ></div>
                </div>
              </div>
            </div>

            {/* System Health */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                System Health
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">SQL Fabric</span>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-xs text-gray-500">Healthy</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">DuckDB</span>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-xs text-gray-500">Healthy</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Redis Cache</span>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-xs text-gray-500">Healthy</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Lakehouse</span>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-xs text-gray-500">Healthy</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
