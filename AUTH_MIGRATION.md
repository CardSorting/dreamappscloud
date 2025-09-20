# Auth.js Migration Guide

This document outlines the migration from mock authentication to Auth.js (NextAuth.js) for the DreamBees Art application.

## What's Been Changed

### 1. Dependencies Added
- `next-auth` - Core authentication library
- `@auth/drizzle-adapter` - Database adapter for Auth.js

### 2. Database Schema Updates
- Added Auth.js required tables: `users`, `accounts`, `sessions`, `verification_tokens`
- Added user data tables: `user_preferences`, `user_downloads`, `user_purchases`, `user_wishlist`, `user_notifications`
- Generated and ready to run database migration

### 3. Authentication Configuration
- Created `lib/auth.ts` with Auth.js configuration
- Supports Google, GitHub, and Credentials providers
- Configured with Drizzle adapter for database integration

### 4. API Routes
- Added `/api/auth/[...nextauth]/route.ts` for Auth.js endpoints
- Updated `/api/user/route.ts` to work with authenticated sessions

### 5. Components Updated
- **Header**: Now shows sign-in/sign-out based on session state
- **UserProfile**: Migrated from mock data to real user data from database
- **SessionProvider**: Wraps the app to provide authentication context

### 6. Middleware
- Added route protection middleware
- Public routes: home, search, categories, app details, featured, etc.
- Protected routes: profile, analytics, user-specific features

### 7. Authentication Pages
- Created sign-in page at `/auth/signin`
- Created error page at `/auth/error`

## Setup Instructions

### 1. Environment Variables
Create a `.env.local` file in the project root with the following variables:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/dreambeesart"

# Auth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# OAuth Providers (optional)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
```

### 2. Database Migration
Run the database migration to create the new tables:

```bash
npm run db:migrate
```

### 3. OAuth Provider Setup (Optional)

#### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Copy Client ID and Secret to environment variables

#### GitHub OAuth
1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Create a new OAuth App
3. Set Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
4. Copy Client ID and Secret to environment variables

### 4. Generate Secret Key
Generate a secure secret for NEXTAUTH_SECRET:

```bash
openssl rand -base64 32
```

## Demo Credentials

For testing without OAuth providers, you can use these demo credentials:
- **Email**: demo@example.com
- **Password**: demo123

## Features

### Authentication Methods
- **Credentials**: Email/password authentication
- **Google OAuth**: Sign in with Google account
- **GitHub OAuth**: Sign in with GitHub account

### User Data
- User profile information
- Download history
- Purchase history
- Wishlist (placeholder)
- Notifications
- User preferences

### Route Protection
- Public routes accessible without authentication
- Protected routes require sign-in
- Automatic redirect to sign-in page for protected routes

## Testing the Migration

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Navigate to `http://localhost:3000`

3. Try accessing protected routes (like `/profile`) - should redirect to sign-in

4. Sign in using demo credentials or OAuth providers

5. Verify user profile displays correctly with real data

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Verify DATABASE_URL is correct
- Run `npm run db:migrate` to create tables

### OAuth Provider Issues
- Verify client IDs and secrets are correct
- Check redirect URIs match exactly
- Ensure OAuth apps are properly configured

### Session Issues
- Verify NEXTAUTH_SECRET is set
- Check NEXTAUTH_URL matches your domain
- Clear browser cookies if experiencing issues

## Next Steps

1. **User Registration**: Add sign-up functionality
2. **Password Reset**: Implement password reset flow
3. **Email Verification**: Add email verification for new accounts
4. **User Management**: Add admin panel for user management
5. **Advanced Features**: Two-factor authentication, social login providers

## Migration Complete

The app has been successfully migrated from mock authentication to Auth.js. All user data is now stored in the database and authentication is handled securely through Auth.js.
