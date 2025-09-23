// Re-export session functions from auth.ts for backward compatibility
export {
  auth,
  clearAuthToken,
  getAuthToken,
  getCurrentSession,
  getCurrentUser,
  isAuthenticated,
  setAuthToken,
  signIn,
  signOut,
  type Session,
  type User,
} from './auth';

// Re-export Django session functions
export {
  getDjangoSession,
  getDjangoUser,
  useDjangoSession,
  type DjangoSession,
  type DjangoUser,
} from './djangoSession';
