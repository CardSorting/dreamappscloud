'use client';

import { useDjangoAdmin } from '@/lib/djangoAdmin';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Database,
  FileText,
  Home,
  Layers,
  LayoutDashboard,
  Settings,
  Shield,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface AdminSidebarProps {
  // No longer need props - data comes from Django admin hook
}

const navigation = [
  {
    name: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
    permission: 'admin:dashboard',
  },
  {
    name: 'Users',
    href: '/admin/users',
    icon: Users,
    permission: 'users:read',
  },
  {
    name: 'Roles & Permissions',
    href: '/admin/roles',
    icon: Shield,
    permission: 'roles:read',
  },
  {
    name: 'AI Models',
    href: '/admin/models',
    icon: Database,
    permission: 'models:read',
  },
  {
    name: 'Categories',
    href: '/admin/categories',
    icon: Layers,
    permission: 'categories:read',
  },
  {
    name: 'Analytics',
    href: '/admin/analytics',
    icon: BarChart3,
    permission: 'system:analytics',
  },
  {
    name: 'Content Moderation',
    href: '/admin/moderation',
    icon: FileText,
    permission: 'content:moderate',
  },
  {
    name: 'System Settings',
    href: '/admin/settings',
    icon: Settings,
    permission: 'system:manage',
  },
];

export default function AdminSidebar({}: AdminSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { user, isAdmin, isSuperUser } = useDjangoAdmin();

  // Filter navigation based on user permissions
  const filteredNavigation = navigation.filter(item => {
    if (!isAdmin) {
      return false;
    }

    // Super users can access everything
    if (isSuperUser) {
      return true;
    }

    // Regular admin users have limited access
    const adminPermissions = [
      'admin:dashboard',
      'users:read',
      'models:read',
      'categories:read',
    ];

    return adminPermissions.includes(item.permission);
  });

  return (
    <div
      className={`bg-white dark:bg-gray-800 shadow-lg transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Header */}
      <div className='flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700'>
        {!collapsed && (
          <div className='flex items-center space-x-2'>
            <div className='w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center'>
              <span className='text-white font-bold text-sm'>A</span>
            </div>
            <span className='font-semibold text-gray-900 dark:text-white'>
              Admin
            </span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className='p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'
        >
          {collapsed ? (
            <ChevronRight className='w-4 h-4 text-gray-500' />
          ) : (
            <ChevronLeft className='w-4 h-4 text-gray-500' />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className='p-4 space-y-2'>
        {/* Back to main site */}
        <Link
          href='/'
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
          title={collapsed ? 'Back to main site' : ''}
        >
          <Home className='w-5 h-5' />
          {!collapsed && <span>Back to Site</span>}
        </Link>

        <div className='border-t border-gray-200 dark:border-gray-700 pt-2'>
          {filteredNavigation.map(item => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/admin' && pathname.startsWith(item.href));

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
                <item.icon className='w-5 h-5' />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
