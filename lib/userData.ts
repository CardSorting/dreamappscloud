export interface User {
  id: string
  name: string
  email: string
  avatar: string
  joinDate: string
  totalDownloads: number
  wishlist: string[]
  downloads: string[]
  purchases: string[]
  reviews: string[]
  preferences: {
    notifications: boolean
    emailUpdates: boolean
    darkMode: boolean
  }
}

export interface Download {
  id: string
  appId: string
  userId: string
  downloadDate: string
  installDate?: string
  isInstalled: boolean
  version: string
  size: string
}

export interface Purchase {
  id: string
  appId: string
  userId: string
  purchaseDate: string
  price: number
  paymentMethod: string
  transactionId: string
}

export interface Notification {
  id: string
  userId: string
  type: 'app_update' | 'new_release' | 'sale' | 'review_response' | 'wishlist_sale'
  title: string
  message: string
  appId?: string
  isRead: boolean
  createdAt: string
}

// Mock current user
export const currentUser: User = {
  id: 'user-1',
  name: 'John Doe',
  email: 'john.doe@example.com',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
  joinDate: '2023-01-15',
  totalDownloads: 47,
  wishlist: ['spotify', 'minecraft', 'notion'],
  downloads: ['clash-royale', 'instagram', 'duolingo', 'notion', 'spotify'],
  purchases: ['minecraft', 'spotify'],
  reviews: ['clash-royale', 'instagram'],
  preferences: {
    notifications: true,
    emailUpdates: true,
    darkMode: false
  }
}

export const userDownloads: Download[] = [
  {
    id: 'download-1',
    appId: 'clash-royale',
    userId: 'user-1',
    downloadDate: '2024-01-20',
    installDate: '2024-01-20',
    isInstalled: true,
    version: '3.4.1',
    size: '156 MB'
  },
  {
    id: 'download-2',
    appId: 'instagram',
    userId: 'user-1',
    downloadDate: '2024-01-18',
    installDate: '2024-01-18',
    isInstalled: true,
    version: '295.0.0',
    size: '167 MB'
  },
  {
    id: 'download-3',
    appId: 'duolingo',
    userId: 'user-1',
    downloadDate: '2024-01-15',
    installDate: '2024-01-15',
    isInstalled: true,
    version: '5.141.4',
    size: '78 MB'
  },
  {
    id: 'download-4',
    appId: 'notion',
    userId: 'user-1',
    downloadDate: '2024-01-10',
    installDate: '2024-01-10',
    isInstalled: true,
    version: '2.1.15',
    size: '89 MB'
  },
  {
    id: 'download-5',
    appId: 'spotify',
    userId: 'user-1',
    downloadDate: '2024-01-05',
    installDate: '2024-01-05',
    isInstalled: true,
    version: '8.8.96',
    size: '134 MB'
  }
]

export const userPurchases: Purchase[] = [
  {
    id: 'purchase-1',
    appId: 'minecraft',
    userId: 'user-1',
    purchaseDate: '2024-01-12',
    price: 6.99,
    paymentMethod: 'Credit Card',
    transactionId: 'TXN-123456789'
  },
  {
    id: 'purchase-2',
    appId: 'spotify',
    userId: 'user-1',
    purchaseDate: '2024-01-05',
    price: 9.99,
    paymentMethod: 'Credit Card',
    transactionId: 'TXN-987654321'
  }
]

export const userNotifications: Notification[] = [
  {
    id: 'notif-1',
    userId: 'user-1',
    type: 'app_update',
    title: 'Clash Royale Updated',
    message: 'Clash Royale has been updated to version 3.4.2 with new features and bug fixes.',
    appId: 'clash-royale',
    isRead: false,
    createdAt: '2024-01-22T10:30:00Z'
  },
  {
    id: 'notif-2',
    userId: 'user-1',
    type: 'new_release',
    title: 'New App: Procreate',
    message: 'Procreate, the award-winning digital art app, is now available on DreamBees Art!',
    appId: 'procreate',
    isRead: false,
    createdAt: '2024-01-21T14:15:00Z'
  },
  {
    id: 'notif-3',
    userId: 'user-1',
    type: 'sale',
    title: '50% Off Minecraft',
    message: 'Minecraft is now 50% off! Limited time offer.',
    appId: 'minecraft',
    isRead: true,
    createdAt: '2024-01-20T09:00:00Z'
  },
  {
    id: 'notif-4',
    userId: 'user-1',
    type: 'review_response',
    title: 'Developer Response',
    message: 'The developer of Instagram responded to your review.',
    appId: 'instagram',
    isRead: true,
    createdAt: '2024-01-19T16:45:00Z'
  }
]
