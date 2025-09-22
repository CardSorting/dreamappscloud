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
  }

  interface User {
    id: string
    name?: string | null
    email?: string | null
    image?: string | null
    roles?: string[]
    permissions?: string[]
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id?: string
    roles?: string[]
    permissions?: string[]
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
          // Find user by email
          const user = await db
            .select()
            .from(users)
            .where(eq(users.email, credentials.email as string))
            .limit(1)

          if (user.length === 0) {
            console.warn(`Authentication attempt for non-existent user: ${credentials.email}`)
            return null
          }

          const foundUser = user[0]
          
          if (!foundUser) {
            console.warn("User query returned null result")
            return null
          }

          // Check if user has a password set
          if (!foundUser.password) {
            console.warn(`User ${foundUser.email} has no password set - may need OAuth login`)
            return null
          }

          // Verify password using bcrypt
          const isValidPassword = await bcrypt.compare(credentials.password as string, foundUser.password)
          
          if (!isValidPassword) {
            console.warn(`Invalid password attempt for user: ${credentials.email}`)
            return null
          }

          console.log(`Successful authentication for user: ${foundUser.email}`)
          return {
            id: foundUser.id,
            email: foundUser.email,
            name: foundUser.name,
            image: foundUser.image,
          }
        } catch (error) {
          console.error("Authentication error:", error)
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
        // Load user roles and permissions when creating token
        try {
          if (user.id) {
            const userRoles = await getUserRoles(user.id)
            const userPermissions = await getUserPermissions(user.id)
            token.roles = userRoles.map(role => role.name)
            token.permissions = userPermissions
          } else {
            token.roles = []
            token.permissions = []
          }
        } catch (error) {
          console.error('Failed to load user roles and permissions:', error)
          token.roles = []
          token.permissions = []
        }
      }
      return token
    },
    async session({ session, token }) {
      if (session?.user && token?.id) {
        session.user.id = token.id as string
        session.user.roles = (token.roles as string[]) || []
        session.user.permissions = (token.permissions as string[]) || []
      }
      return session
    },
  },
  events: {
    async createUser({ user }) {
      console.log("New user created:", user.email)
      // Assign default user role to new users
      try {
        if (user.id) {
          await assignRole(user.id, DEFAULT_ROLES.USER)
        }
      } catch (error) {
        console.error('Failed to assign default role to new user:', error)
      }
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
}

// Server-side session helpers
export async function getCurrentSession(): Promise<Session | null> {
  const session = await auth()
  
  if (!session?.user) {
    return null
  }

  // Load fresh roles and permissions if not in session
  let roles = session.user.roles || []
  let permissions = session.user.permissions || []
  
  if (session.user.id && (!roles.length && !permissions.length)) {
    try {
      const userRoles = await getUserRoles(session.user.id)
      const userPermissions = await getUserPermissions(session.user.id)
      roles = userRoles.map(role => role.name)
      permissions = userPermissions
    } catch (error) {
      console.error('Failed to load user roles and permissions:', error)
    }
  }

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
  }
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getCurrentSession()
  return session?.user || null
}