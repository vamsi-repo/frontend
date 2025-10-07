import React, { useEffect, useState } from 'react'
import axios from 'axios'

interface DomainUser {
  id: number
  first_name: string
  last_name: string
  email: string
  role: string
  is_approved: boolean
  created_at: string
}

const TenantDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true)
  const [domainUsers, setDomainUsers] = useState<DomainUser[]>([])
  const [stats, setStats] = useState<any>({})

  useEffect(() => {
    fetchTenantData()
  }, [])

  const fetchTenantData = async () => {
    try {
      console.log('🔄 Fetching tenant data...')
      
      // Fetch dashboard stats
      const statsRes = await axios.get('http://localhost:5000/api/dashboard/stats', {
        withCredentials: true
      })
      console.log('📊 Stats Response:', statsRes.data)
      setStats(statsRes.data)

      // Fetch domain users from CORRECT endpoint
      console.log('🔄 Fetching domain users from /api/tenant/domain-users')
      const usersRes = await axios.get('http://localhost:5000/api/tenant/domain-users', {
        withCredentials: true
      })
      console.log('👥 Domain Users Response:', usersRes.data)
      
      if (usersRes.data && usersRes.data.users) {
        setDomainUsers(usersRes.data.users)
        console.log(`✅ Loaded ${usersRes.data.users.length} domain users`)
      }
    } catch (error: any) {
      console.error('❌ Failed to fetch tenant data:', error)
      console.error('❌ Error details:', error.response?.data)
      
      // Show user-friendly error
      if (error.response?.status === 404) {
        console.error('❌ 404 Error: Backend endpoint /api/tenant/domain-users not found!')
        console.error('❌ Make sure you added TENANT_ROUTES_PATCH.py to app_complete.py')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleApproveUser = async (userId: number) => {
    try {
      console.log(`✅ Approving user ${userId}`)
      await axios.post(
        `http://localhost:5000/api/tenant/users/${userId}/approve`,
        {},
        { withCredentials: true }
      )
      console.log('✅ User approved successfully')
      await fetchTenantData() // Refresh data
    } catch (error) {
      console.error('❌ Failed to approve user:', error)
    }
  }

  const handleRejectUser = async (userId: number) => {
    try {
      console.log(`❌ Rejecting user ${userId}`)
      await axios.post(
        `http://localhost:5000/api/tenant/users/${userId}/reject`,
        {},
        { withCredentials: true }
      )
      console.log('✅ User rejected successfully')
      await fetchTenantData() // Refresh data
    } catch (error) {
      console.error('❌ Failed to reject user:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading tenant data...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Tenant Dashboard
          </h1>
          <p className="text-gray-600">
            Manage users in gmail.in domain
          </p>
        </div>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
              DOMAIN USERS
            </h3>
            <div className="text-4xl font-bold text-blue-600">
              {stats?.domain_users || domainUsers.length}
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-orange-200">
            <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
              PENDING APPROVALS
            </h3>
            <div className="text-4xl font-bold text-orange-600">
              {stats?.pending_approvals || domainUsers.filter(u => !u.is_approved).length}
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-green-200">
            <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
              DOMAIN TEMPLATES
            </h3>
            <div className="text-4xl font-bold text-green-600">
              {stats?.domain_templates || stats?.total_templates || 8}
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-purple-200">
            <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
              DOMAIN VALIDATIONS
            </h3>
            <div className="text-4xl font-bold text-purple-600">
              {stats?.domain_validations || stats?.total_validations || 23}
            </div>
          </div>
        </div>

        {/* Domain User Management */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Domain User Management
          </h2>

          {domainUsers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg mb-4">No users found in your domain</p>
              <p className="text-sm text-gray-400">
                This could mean:
                <br />• No users exist in gmail.in domain yet
                <br />• Backend endpoint /api/tenant/domain-users is not working
                <br />• Check browser console (F12) for errors
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white">
                    <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                      NAME
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                      EMAIL
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                      ROLE
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                      STATUS
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                      CREATED
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                      ACTIONS
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {domainUsers.map((user, index) => (
                    <tr 
                      key={user.id}
                      className={`${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition-colors`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">
                          {user.first_name} {user.last_name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                          user.role === 'admin' ? 'bg-red-100 text-red-800' :
                          user.role === 'tenant' ? 'bg-orange-100 text-orange-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                          user.is_approved 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {user.is_approved ? 'APPROVED' : 'PENDING'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {!user.is_approved && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApproveUser(user.id)}
                              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectUser(user.id)}
                              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                        {user.is_approved && (
                          <span className="text-green-600 font-medium">✓ Approved</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TenantDashboard
