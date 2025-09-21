export interface User {
  id: string
  name: string
  email: string
  avatar: string
  joinDate: string
  wishlist: string[]
  reviews: string[]
  preferences: {
    emailUpdates: boolean
    darkMode: boolean
  }
}

// Mock current user
export const currentUser: User = {
  id: 'user-1',
  name: 'John Doe',
  email: 'john.doe@example.com',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
  joinDate: '2023-01-15',
  wishlist: ['spotify', 'minecraft', 'notion'],
  reviews: ['clash-royale', 'instagram'],
  preferences: {
    emailUpdates: true,
    darkMode: false
  }
}


