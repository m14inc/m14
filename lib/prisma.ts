import { PrismaClient } from "@prisma/client"
import { PrismaLibSql } from "@prisma/adapter-libsql"
import { requiredEnv } from "@/lib/env"

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient
}

const tursoDatabaseUrl = process.env.TURSO_DATABASE_URL

const adapter = new PrismaLibSql({
  url: tursoDatabaseUrl ?? requiredEnv("DATABASE_URL"),
  authToken: tursoDatabaseUrl ? requiredEnv("TURSO_AUTH_TOKEN") : process.env.TURSO_AUTH_TOKEN,
})

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  })

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma
}
