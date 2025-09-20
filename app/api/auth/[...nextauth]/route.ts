import { handlers } from "@/lib/auth"

export const { GET, POST } = handlers

// Force Node.js runtime for database operations
export const runtime = 'nodejs'
