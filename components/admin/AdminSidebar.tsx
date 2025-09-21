'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { User } from '@/lib/auth'
import { 
  LayoutDashboard, 
  Users, 
  Shield, 
  Settings, 
  Database, 
  BarChart3, 
  FileText, 
  Layers,
  Home,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { useState } from 'react'

interface AdminSidebarProps {
  user: User
}

const navigation = [
  {
    name: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
    permission: 'admin:dashboard'
  },
  {
    name: 'Users',
    href: '/admin/users',
    icon: Users,
    permission: 'users:read'
  },
  {
    name: 'Roles & Permissions',
    href: '/admin/roles',
    icon: Shield,
    permission: 'roles:read'
  },
  {
    name: 'AI Models',
    href: '/admin/models',
    icon: Database,
    permission: 'models:read'
  },
  {
    name: 'Categories',
    href: '/admin/categories',
    icon: Layers,
    permission: 'categories:read'
  },
  {
    name: 'Analytics',
    href: '/admin/analytics',
    icon: BarChart3,
    permission: 'system:analytics'
  },
  {
    name: 'Content Moderation',
    href: '/admin/moderation',
    icon: FileText,
    permission: 'content:moderate'
  },
  {
    name: 'System Settings',
    href: '/admin/settings',
    icon: Settings,
    permission: 'system:manage'
  },
]

export default function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  // Filter navigation based on user permissions
  const filteredNavigation = navigation.filter(item => {
    if (!user.permissions) return false
    return user.permissions.includes(item.permission)
  })

  return (
    <div className={`bg-white dark:bg-gray-800 shadow-lg transition-all duration-300 ${
      collapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        {!collapsed && (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">DA</span>
            </div>
            <span className="font-semibold text-gray-900 dark:text-white">
              Admin Panel
            </span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-gray-500" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-2">
        {/* Back to main site */}
        <Link
          href="/"
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
          title={collapsed ? 'Back to main site' : ''}
        >
          <Home className="w-5 h-5" />
          {!collapsed && <span>Back to Site</span>}
        </Link>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-2">
          {filteredNavigation.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== '/admin' && pathname.startsWith(item.href))
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                  collapsed ? 'justify-center' : ''
                } ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                title={collapsed ? item.name : ''}
              >
                <item.icon className="w-5 h-5" />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* User info */}
      {!collapsed && (
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name || 'User'}
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {user.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {user.name || 'Admin User'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {user.roles?.join(', ') || 'Admin'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
