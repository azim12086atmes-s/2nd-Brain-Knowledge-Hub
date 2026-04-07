import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Always create a new client in development to pick up schema changes
// In production, reuse the existing client
export const db =
  process.env.NODE_ENV === 'production'
    ? (globalForPrisma.prisma ?? new PrismaClient({ log: ['query'] }))
    : new PrismaClient({ log: ['query'] })

if (process.env.NODE_ENV === 'production') globalForPrisma.prisma = db