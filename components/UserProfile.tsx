'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useSession } from '@/lib/useSession'
import {
  User,
  Settings,
  LogOut,
  Edit3
} from 'lucide-react'

// SVG Bee Icon Component
const BeeIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Bee body */}
    <ellipse cx="12" cy="14" rx="6" ry="8" fill="#F59E0B" stroke="#D97706" strokeWidth="1"/>
    
    {/* Bee stripes */}
    <rect x="9" y="10" width="6" height="2" fill="#92400E" rx="1"/>
    <rect x="9" y="13" width="6" height="2" fill="#92400E" rx="1"/>
    <rect x="9" y="16" width="6" height="2" fill="#92400E" rx="1"/>
    
    {/* Bee head */}
    <circle cx="12" cy="8" r="4" fill="#F59E0B" stroke="#D97706" strokeWidth="1"/>
    
    {/* Bee eyes */}
    <circle cx="10.5" cy="7" r="1" fill="#1F2937"/>
    <circle cx="13.5" cy="7" r="1" fill="#1F2937"/>
    
    {/* Bee antennae */}
    <line x1="9" y1="5" x2="8" y2="3" stroke="#1F2937" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="15" y1="5" x2="16" y2="3" stroke="#1F2937" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="8" cy="3" r="0.8" fill="#1F2937"/>
    <circle cx="16" cy="3" r="0.8" fill="#1F2937"/>
    
    {/* Bee wings */}
    <ellipse cx="8" cy="10" rx="2" ry="3" fill="#E5E7EB" fillOpacity="0.8" stroke="#9CA3AF" strokeWidth="0.5"/>
    <ellipse cx="16" cy="10" rx="2" ry="3" fill="#E5E7EB" fillOpacity="0.8" stroke="#9CA3AF" strokeWidth="0.5"/>
  </svg>
)

export default function UserProfile() {
  const { session, status } = useSession()
  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState<any>(null)
  const [preferences, setPreferences] = useState({
    notifications: false,
    emailUpdates: false
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)

        // Fetch user data
        const userResponse = await fetch('/api/user')
        if (userResponse.ok) {
          const userData = await userResponse.json()
          setUserData(userData.user)
          setPreferences({
            notifications: userData.user?.preferences?.notifications || false,
            emailUpdates: userData.user?.preferences?.emailUpdates || false
          })
        }
      } catch (error) {
        console.error('Failed to fetch user data:', error)
      } finally {
        setLoading(false)
      }
    }

    if (status === 'authenticated' && session?.user?.id) {
      fetchData()
    } else if (status === 'unauthenticated') {
      setLoading(false)
    }
  }, [status, session?.user?.id])


  const handlePreferenceChange = async (key: 'notifications' | 'emailUpdates', value: boolean) => {
    // Update local state immediately
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }))

    try {
      const response = await fetch('/api/user/preferences', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          [key]: value
        })
      })

      if (!response.ok) {
        // Revert on error
        setPreferences(prev => ({
          ...prev,
          [key]: !value
        }))
        console.error('Failed to update preferences')
      }
    } catch (error) {
      // Revert on error
      setPreferences(prev => ({
        ...prev,
        [key]: !value
      }))
      console.error('Failed to update preferences:', error)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in</h2>
          <p className="text-gray-600 mb-6">You need to be signed in to view your profile.</p>
          <Link href="/auth/signin" className="btn-primary">
            Sign In
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="relative w-24 h-24 mx-auto mb-4">
              {session.user?.avatar ? (
                <Image
                  src={session.user.avatar}
                  alt={session.user.name || 'User'}
                  fill
                  className="rounded-full object-cover"
                />
              ) : (
                <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  <BeeIcon className="w-12 h-12 text-white" />
                </div>
              )}
            </div>
            <h1 className="text-3xl font-bold text-gray-900">{session.user?.name || 'dreamer'}</h1>
            <p className="text-gray-600">Local User</p>
          </div>

          {loading ? (
            <div className="card p-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Profile Information */}
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">Profile Information</h3>
                  <button className="btn-secondary flex items-center space-x-2">
                    <Edit3 className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                    <input
                      type="text"
                      value={session.user?.name || ''}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">User ID</label>
                    <input
                      type="text"
                      value={session.user?.id || ''}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
                      readOnly
                    />
                  </div>
                </div>
              </div>

              {/* Preferences */}
              <div className="card p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Preferences</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Push Notifications</div>
                      <div className="text-sm text-gray-600">Receive notifications about application updates</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={preferences.notifications}
                        onChange={(e) => handlePreferenceChange('notifications', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Email Updates</div>
                      <div className="text-sm text-gray-600">Receive email notifications about your account</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={preferences.emailUpdates}
                        onChange={(e) => handlePreferenceChange('emailUpdates', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}