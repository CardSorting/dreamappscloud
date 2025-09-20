import { cookies } from 'next/headers'
import { db } from '@/db'
import { users, sessions } from '@/db/schema'
import { eq, and, gt } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'

const SESSION_COOKIE_NAME = 'dreamapps-session'
const SESSION_DURATION = 30 * 24 * 60 * 60 * 1000 // 30 days in milliseconds

export interface LocalUser {
  id: string
  name: string
  avatar?: string | null
  createdAt: Date
}

export interface LocalSession {
  id: string
  userId: string
  expires: Date
  user?: LocalUser
}

// Create a new user with UUID
export async function createUser(name: string, avatar?: string): Promise<LocalUser> {
  const userId = crypto.randomUUID()
  
  const newUser = await db.insert(users).values({
    id: userId,
    name,
    avatar,
  }).returning()
  
  if (!newUser[0]) {
    throw new Error('Failed to create user')
  }
  
  return newUser[0]
}

// Create a new session
export async function createSession(userId: string): Promise<LocalSession> {
  const sessionId = crypto.randomUUID()
  const expires = new Date(Date.now() + SESSION_DURATION)
  
  const newSession = await db.insert(sessions).values({
    id: sessionId,
    userId,
    expires,
  }).returning()
  
  if (!newSession[0]) {
    throw new Error('Failed to create session')
  }
  
  return newSession[0]
}

// Get session from database
export async function getSession(sessionId: string): Promise<LocalSession | null> {
  const result = await db
    .select({
      id: sessions.id,
      userId: sessions.userId,
      expires: sessions.expires,
      userName: users.name,
      userAvatar: users.avatar,
      userCreatedAt: users.createdAt,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(
      and(
        eq(sessions.id, sessionId),
        gt(sessions.expires, new Date())
      )
    )
    .limit(1)

  if (!result.length) {
    return null
  }

  const row = result[0]
  if (!row) {
    return null
  }
  
  return {
    id: row.id,
    userId: row.userId,
    expires: row.expires,
    user: {
      id: row.userId,
      name: row.userName,
      avatar: row.userAvatar,
      createdAt: row.userCreatedAt,
    },
  }
}

// Get current session from cookies (server-side)
export async function getCurrentSession(): Promise<LocalSession | null> {
  const cookieStore = await cookies()
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value
  
  if (!sessionId) {
    return null
  }
  
  return getSession(sessionId)
}

// Get current user from session
export async function getCurrentUser(): Promise<LocalUser | null> {
  const session = await getCurrentSession()
  return session?.user || null
}

// Delete session
export async function deleteSession(sessionId: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.id, sessionId))
}

// Clean up expired sessions
export async function cleanupExpiredSessions(): Promise<void> {
  await db.delete(sessions).where(
    and(
      eq(sessions.expires, new Date())
    )
  )
}

// Set session cookie
export function setSessionCookie(response: NextResponse, sessionId: string): void {
  response.cookies.set(SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_DURATION / 1000,
    path: '/',
  })
}

// Clear session cookie
export function clearSessionCookie(response: NextResponse): void {
  response.cookies.delete(SESSION_COOKIE_NAME)
}

// Middleware helper to check if request has valid session
export async function validateSessionFromRequest(request: NextRequest): Promise<LocalSession | null> {
  const sessionId = request.cookies.get(SESSION_COOKIE_NAME)?.value
  
  if (!sessionId) {
    return null
  }
  
  return getSession(sessionId)
}

// Create or get default user for local deployment
export async function getOrCreateDefaultUser(): Promise<LocalUser> {
  // Check if we already have a default user
  const existingUsers = await db.select().from(users).limit(1)
  
  if (existingUsers.length > 0) {
    const user = existingUsers[0]
    if (!user) {
      throw new Error('Failed to get existing user')
    }
    return user
  }
  
  // Create a default user for local deployment
  return createUser('dreamer')
}

// Initialize session for local deployment (auto-login)
export async function initializeLocalSession(): Promise<LocalSession> {
  const user = await getOrCreateDefaultUser()
  
  // Check if user already has an active session
  const existingSessions = await db
    .select()
    .from(sessions)
    .where(
      and(
        eq(sessions.userId, user.id),
        gt(sessions.expires, new Date())
      )
    )
    .limit(1)
  
  if (existingSessions.length > 0) {
    // Return existing active session
    const session = existingSessions[0]
    if (!session) {
      throw new Error('Failed to get existing session')
    }
    
    return {
      id: session.id,
      userId: session.userId,
      expires: session.expires,
      user: {
        id: user.id,
        name: user.name,
        avatar: user.avatar ?? null,
        createdAt: user.createdAt,
      },
    }
  }
  
  // Create new session only if no active session exists
  return createSession(user.id)
}
