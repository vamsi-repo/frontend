import React, { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  HomeIcon,
  Cog6ToothIcon,
  ShieldCheckIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline'

interface SidebarProps {
  userRole?: string
  userName?: string
}

const Sidebar: React.FC<SidebarProps> = ({ userRole = 'user', userName = 'User' }) => {
  const [expandedSections, setExpandedSections] = useState<string[]>(['core'])

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    )
  }

  const navigation = {
    core: {
      title: 'CORE CAPABILITIES',
      items: [
        {
          name: 'Rule Configuration',
          href: '/rule-configurations',
          icon: Cog6ToothIcon,
        },
      ]
    },
  }

  return (
    <div className="flex flex-col h-screen w-64 bg-gray-900 text-white">
      {/* Logo/Brand */}
      <div className="flex items-center px-6 py-4 border-b border-gray-800">
        <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center mr-3">
          <span className="text-white font-bold text-lg">DS</span>
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">Data Sync AI</h1>
          <p className="text-xs text-gray-400">Management Suite</p>
        </div>
      </div>

      {/* User Info */}
      <div className="px-6 py-4 border-b border-gray-800">
        <div className="text-sm text-gray-400">Welcome back,</div>
        <div className="text-white font-semibold">{userName}</div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        {/* Dashboard Link */}
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `group flex items-center px-3 py-2.5 mb-4 text-sm font-medium rounded-md transition-colors duration-150 ${
              isActive
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`
          }
        >
          <HomeIcon className="flex-shrink-0 h-5 w-5 mr-3" />
          Dashboard
        </NavLink>

        {/* Core Capabilities Section */}
        {Object.entries(navigation).map(([key, section]) => (
          <div key={key} className="mb-4">
            <button
              onClick={() => toggleSection(key)}
              className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-300 transition-colors"
            >
              {section.title}
              <ChevronDownIcon
                className={`h-4 w-4 transition-transform duration-200 ${
                  expandedSections.includes(key) ? 'transform rotate-180' : ''
                }`}
              />
            </button>
            {expandedSections.includes(key) && (
              <div className="mt-2 space-y-1">
                {section.items.map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    className={({ isActive }) =>
                      `group flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors duration-150 ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                      }`
                    }
                  >
                    <item.icon className="flex-shrink-0 h-5 w-5 mr-3" />
                    {item.name}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </div>
  )
}

export default Sidebar
