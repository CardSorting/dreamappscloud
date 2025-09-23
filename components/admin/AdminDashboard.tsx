'use client';

import { useDjangoAdmin } from '@/lib/djangoAdmin';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Database,
  Download,
  Eye,
  Loader2,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface AdminDashboardProps {
  // No longer need props - data comes from Django admin hook
}

// Default stats for loading state
const defaultStats = {
  total_users: 0,
  active_users: 0,
  total_models: 0,
  pending_moderation: 0,
  total_downloads: 0,
  average_rating: 0,
  system_health: 0,
  storage_used: 0,
};

const quickActions = [
  {
    name: 'Manage Users',
    href: '/admin/users',
    icon: Users,
    color: 'bg-blue-500',
  },
  {
    name: 'Review Models',
    href: '/admin/models',
    icon: Database,
    color: 'bg-green-500',
  },
  {
    name: 'Content Moderation',
    href: '/admin/moderation',
    icon: AlertTriangle,
    color: 'bg-yellow-500',
  },
  {
    name: 'System Settings',
    href: '/admin/settings',
    icon: Activity,
    color: 'bg-purple-500',
  },
];

// Helper function to get activity color
const getActivityColor = (type: string): string => {
  switch (type) {
    case 'user':
      return 'bg-blue-500';
    case 'model':
      return 'bg-green-500';
    case 'moderation':
      return 'bg-yellow-500';
    default:
      return 'bg-purple-500';
  }
};

export default function AdminDashboard({}: AdminDashboardProps) {
  const {
    user,
    adminStats,
    recentActivity,
    loading,
    error,
    isAdmin,
    getAdminStats,
    getRecentActivity,
  } = useDjangoAdmin();

  const [stats, setStats] = useState(defaultStats);
  const [activities, setActivities] = useState<
    Array<{
      id: number;
      type: 'user' | 'model' | 'moderation' | 'admin';
      action: string;
      user: string;
      timestamp: string;
    }>
  >([]);

  useEffect(() => {
    if (isAdmin) {
      getAdminStats();
      getRecentActivity();
    }
  }, [isAdmin, getAdminStats, getRecentActivity]);

  useEffect(() => {
    if (adminStats) {
      setStats(adminStats);
    }
  }, [adminStats]);

  useEffect(() => {
    if (recentActivity) {
      setActivities(recentActivity);
    }
  }, [recentActivity]);

  if (!isAdmin) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-center'>
          <AlertCircle className='h-12 w-12 text-red-500 mx-auto mb-4' />
          <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-2'>
            Access Denied
          </h2>
          <p className='text-gray-600 dark:text-gray-400'>
            You don&apos;t have admin access to view this dashboard.
          </p>
        </div>
      </div>
    );
  }

  if (loading && !adminStats) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-center'>
          <Loader2 className='h-8 w-8 animate-spin mx-auto text-blue-600 mb-4' />
          <p className='text-gray-600 dark:text-gray-400'>
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-center'>
          <AlertCircle className='h-12 w-12 text-red-500 mx-auto mb-4' />
          <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-2'>
            Error Loading Dashboard
          </h2>
          <p className='text-gray-600 dark:text-gray-400'>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Welcome header */}
      <div>
        <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
          Welcome back,{' '}
          {user?.name?.split(' ')[0] ??
            (user as { username?: string })?.username ??
            'Admin'}
          !
        </h1>
        <p className='text-gray-600 dark:text-gray-400 mt-1'>
          Here&apos;s what&apos;s happening with your platform today.
        </p>
      </div>

      {/* Stats grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
        <div className='bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700'>
          <div className='flex items-center'>
            <div className='p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg'>
              <Users className='w-6 h-6 text-blue-600 dark:text-blue-400' />
            </div>
            <div className='ml-4'>
              <p className='text-sm font-medium text-gray-600 dark:text-gray-400'>
                Total Users
              </p>
              <p className='text-2xl font-semibold text-gray-900 dark:text-white'>
                {stats.total_users.toLocaleString()}
              </p>
            </div>
          </div>
          <div className='mt-4'>
            <div className='flex items-center text-sm text-green-600 dark:text-green-400'>
              <TrendingUp className='w-4 h-4 mr-1' />
              <span>{stats.active_users} active</span>
            </div>
          </div>
        </div>

        <div className='bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700'>
          <div className='flex items-center'>
            <div className='p-2 bg-green-100 dark:bg-green-900/20 rounded-lg'>
              <Database className='w-6 h-6 text-green-600 dark:text-green-400' />
            </div>
            <div className='ml-4'>
              <p className='text-sm font-medium text-gray-600 dark:text-gray-400'>
                AI Models
              </p>
              <p className='text-2xl font-semibold text-gray-900 dark:text-white'>
                {stats.total_models}
              </p>
            </div>
          </div>
          <div className='mt-4'>
            <div className='flex items-center text-sm text-yellow-600 dark:text-yellow-400'>
              <Eye className='w-4 h-4 mr-1' />
              <span>{stats.pending_moderation} pending review</span>
            </div>
          </div>
        </div>

        <div className='bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700'>
          <div className='flex items-center'>
            <div className='p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg'>
              <Download className='w-6 h-6 text-purple-600 dark:text-purple-400' />
            </div>
            <div className='ml-4'>
              <p className='text-sm font-medium text-gray-600 dark:text-gray-400'>
                Total Downloads
              </p>
              <p className='text-2xl font-semibold text-gray-900 dark:text-white'>
                {stats.total_downloads.toLocaleString()}
              </p>
            </div>
          </div>
          <div className='mt-4'>
            <div className='flex items-center text-sm text-blue-600 dark:text-blue-400'>
              <Star className='w-4 h-4 mr-1' />
              <span>{stats.average_rating}/5 avg rating</span>
            </div>
          </div>
        </div>

        <div className='bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700'>
          <div className='flex items-center'>
            <div className='p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg'>
              <Activity className='w-6 h-6 text-orange-600 dark:text-orange-400' />
            </div>
            <div className='ml-4'>
              <p className='text-sm font-medium text-gray-600 dark:text-gray-400'>
                System Health
              </p>
              <p className='text-2xl font-semibold text-gray-900 dark:text-white'>
                {stats.system_health}%
              </p>
            </div>
          </div>
          <div className='mt-4'>
            <div className='w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2'>
              <div
                className='bg-green-500 h-2 rounded-full'
                style={{ width: `${stats.system_health}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        {/* Quick Actions */}
        <div className='lg:col-span-1'>
          <div className='bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700'>
            <h2 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
              Quick Actions
            </h2>
            <div className='space-y-3'>
              {quickActions.map(action => (
                <Link
                  key={action.name}
                  href={action.href}
                  className='flex items-center p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
                >
                  <div className={`p-2 rounded-lg ${action.color}`}>
                    <action.icon className='w-4 h-4 text-white' />
                  </div>
                  <span className='ml-3 text-sm font-medium text-gray-900 dark:text-white'>
                    {action.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className='lg:col-span-2'>
          <div className='bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700'>
            <div className='flex items-center justify-between mb-4'>
              <h2 className='text-lg font-semibold text-gray-900 dark:text-white'>
                Recent Activity
              </h2>
              <Link
                href='/admin/logs'
                className='text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300'
              >
                View all
              </Link>
            </div>
            <div className='space-y-4'>
              {activities.length > 0 ? (
                activities.map(activity => (
                  <div key={activity.id} className='flex items-start space-x-3'>
                    <div
                      className={`w-2 h-2 rounded-full mt-2 ${getActivityColor(activity.type)}`}
                    ></div>
                    <div className='flex-1 min-w-0'>
                      <p className='text-sm text-gray-900 dark:text-white'>
                        {activity.action}
                      </p>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>
                        {activity.user} •{' '}
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className='text-sm text-gray-500 dark:text-gray-400 text-center py-4'>
                  No recent activity
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className='bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700'>
        <h2 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
          System Status
        </h2>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          <div className='flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/10 rounded-lg'>
            <div>
              <p className='text-sm font-medium text-green-800 dark:text-green-400'>
                Database
              </p>
              <p className='text-xs text-green-600 dark:text-green-300'>
                Operational
              </p>
            </div>
            <div className='w-3 h-3 bg-green-500 rounded-full'></div>
          </div>
          <div className='flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/10 rounded-lg'>
            <div>
              <p className='text-sm font-medium text-green-800 dark:text-green-400'>
                API
              </p>
              <p className='text-xs text-green-600 dark:text-green-300'>
                Operational
              </p>
            </div>
            <div className='w-3 h-3 bg-green-500 rounded-full'></div>
          </div>
          <div className='flex items-center justify-between p-4 bg-yellow-50 dark:bg-yellow-900/10 rounded-lg'>
            <div>
              <p className='text-sm font-medium text-yellow-800 dark:text-yellow-400'>
                Storage
              </p>
              <p className='text-xs text-yellow-600 dark:text-yellow-300'>
                {stats.storage_used}% used
              </p>
            </div>
            <div className='w-3 h-3 bg-yellow-500 rounded-full'></div>
          </div>
        </div>
      </div>
    </div>
  );
}
