import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider from "next-auth/providers/google"
import GitHubProvider from "next-auth/providers/github"
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import { db } from "@/db"
import { users, accounts, sessions, verificationTokens } from "@/db/schema"
import { eq } from "drizzle-orm"
import bcrypt from "bcryptjs"
import { getUserPermissions, getUserRoles, assignRole, DEFAULT_ROLES } from "./rbac"
import { djangoApiClient } from "./djangoApiClient"

// Extend NextAuth types
declare module "next-auth" {
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
      roles?: string[]
      permissions?: string[]
    }
    djangoToken?: string | undefined
    djangoUser?: any
  }

  interface User {
    id: string
    name?: string | null
    email?: string | null
    image?: string | null
    roles?: string[]
    permissions?: string[]
    djangoToken?: string
    djangoUser?: any
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id?: string
    roles?: string[]
    permissions?: string[]
    djangoToken?: string | undefined
    djangoUser?: any
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "you@example.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          console.warn("Authentication attempt with missing credentials")
          return null
        }

        try {
          console.log(`🔐 Attempting Django authentication for user: ${credentials.email}`)
          
          // Authenticate with Django backend
          const authResponse = await djangoApiClient.authenticate(credentials.email as string, credentials.password as string)
          
          if (!authResponse.success || !authResponse.data?.token) {
            console.warn(`❌ Django authentication failed for user: ${credentials.email}`)
            return null
          }

          // Get user details from Django
          const userResponse = await djangoApiClient.getCurrentUser()
          
          if (!userResponse.success || !userResponse.data) {
            console.warn(`❌ Failed to get user details for: ${credentials.email}`)
            return null
          }

          const djangoUser = userResponse.data
          console.log(`✅ Django authentication successful for user: ${djangoUser.username}`)

          // Store Django token for future use
          djangoApiClient.setAuthToken(authResponse.data.token)

          return {
            id: djangoUser.id.toString(),
            email: djangoUser.email,
            name: `${djangoUser.first_name} ${djangoUser.last_name}`.trim() || djangoUser.username,
            image: null, // Django doesn't provide profile images by default
            djangoToken: authResponse.data.token,
            djangoUser: djangoUser,
          }
        } catch (error) {
          console.error("Django authentication error:", error)
          return null
        }
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? [
      GoogleProvider({
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      })
    ] : []),
    ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET ? [
      GitHubProvider({
        clientId: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
      })
    ] : []),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.djangoToken = user.djangoToken || undefined
        token.djangoUser = user.djangoUser
        // For Django authentication, we'll get roles and permissions from Django API
        // This will be handled in the session callback to ensure fresh data
        token.roles = []
        token.permissions = []
      }
      return token
    },
    async session({ session, token }) {
      if (session?.user && token?.id) {
        session.user.id = token.id as string
        session.djangoToken = token.djangoToken || undefined
        session.djangoUser = token.djangoUser
        
        // Get fresh roles and permissions from Django for each session
        try {
          // Note: We'll need to implement Django RBAC client methods for roles/permissions
          // For now, we'll use empty arrays and let the middleware handle Django token auth
          session.user.roles = []
          session.user.permissions = []
        } catch (error) {
          console.error('Failed to load user roles and permissions from Django:', error)
          session.user.roles = []
          session.user.permissions = []
        }
      }
      return session
    },
  },
  events: {
    async createUser({ user }) {
      console.log("New user created via OAuth:", user.email)
      // Note: For Django integration, user creation and role assignment
      // should be handled by the Django backend, not NextAuth
    },
  },
})

// For compatibility with the existing codebase
export interface User {
  id: string
  name?: string | null
  email?: string | null
  image?: string | null
  avatar?: string | null
  createdAt?: Date
  roles?: string[]
  permissions?: string[]
}

export interface Session {
  user: User
  expires: string
  djangoToken?: string | undefined
  djangoUser?: any
}

// Server-side session helpers
export async function getCurrentSession(): Promise<Session | null> {
  const session = await auth()
  
  if (!session?.user) {
    return null
  }

  // For Django integration, roles and permissions are handled by Django backend
  // and checked via Django token authentication in middleware
  const roles: string[] = []
  const permissions: string[] = []

  return {
    user: {
      id: session.user.id || '',
      name: session.user.name || null,
      email: session.user.email || null,
      image: session.user.image || null,
      avatar: session.user.image || null, // Map image to avatar for compatibility
      roles,
      permissions,
    },
    expires: session.expires || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    djangoToken: session.djangoToken || undefined,
    djangoUser: session.djangoUser,
  }
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getCurrentSession()
  return session?.user || null
}