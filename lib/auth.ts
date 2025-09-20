import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import { db } from "@/db"
import { accounts, sessions, users, verificationTokens } from "@/db/schema"
import { eq } from "drizzle-orm"

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  providers: [
    CredentialsProvider({
      id: "local",
      name: "Local User",
      credentials: {},
      async authorize() {
        // For local development, automatically create/return a default user
        const defaultUser = {
          id: "local-user-1",
          name: "Local User",
          email: "local@dreamapps.dev",
          image: null,
        }

        // Check if user exists, if not create them
        try {
          const existingUser = await db
            .select()
            .from(users)
            .where(eq(users.id, defaultUser.id))
            .limit(1)

          if (existingUser.length === 0) {
            await db.insert(users).values({
              id: defaultUser.id,
              name: defaultUser.name,
              email: defaultUser.email,
              image: defaultUser.image,
              avatar: null,
              createdAt: new Date(),
              updatedAt: new Date(),
            })
          }

          return defaultUser
        } catch (error) {
          console.error("Error creating local user:", error)
          return null
        }
      },
    }),
  ],
  session: {
    strategy: "database",
  },
  callbacks: {
    async session({ session, user }) {
      if (session?.user && user) {
        session.user.id = user.id
      }
      return session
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

  return {
    user: {
      id: session.user.id || '',
      name: session.user.name || null,
      email: session.user.email || null,
      image: session.user.image || null,
      avatar: session.user.image || null, // Map image to avatar for compatibility
    },
    expires: session.expires || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  }
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getCurrentSession()
  return session?.user || null
}