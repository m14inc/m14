import { createHash } from "node:crypto"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { createClient } from "@libsql/client"
import "dotenv/config"

function requiredEnv(name) {
  const value = process.env[name]

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }

  return value
}

function databaseConfig() {
  if (process.env.TURSO_DATABASE_URL) {
    return {
      url: process.env.TURSO_DATABASE_URL,
      authToken: requiredEnv("TURSO_AUTH_TOKEN"),
    }
  }

  return {
    url: requiredEnv("DATABASE_URL"),
    authToken: process.env.TURSO_AUTH_TOKEN,
  }
}

function checksum(value) {
  return createHash("sha256").update(value).digest("hex")
}

function makeInitialMigrationIdempotent(sql) {
  return sql
    .replaceAll("CREATE TABLE ", "CREATE TABLE IF NOT EXISTS ")
    .replaceAll("CREATE UNIQUE INDEX ", "CREATE UNIQUE INDEX IF NOT EXISTS ")
    .replaceAll("CREATE INDEX ", "CREATE INDEX IF NOT EXISTS ")
}

function migrationStatements(sql) {
  return sql
    .split("\n")
    .filter((line) => !line.trimStart().startsWith("--"))
    .join("\n")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean)
}

const migrationsDir = join(process.cwd(), "prisma", "migrations")

if (!existsSync(migrationsDir)) {
  throw new Error("No prisma/migrations directory found.")
}

const migrations = readdirSync(migrationsDir)
  .map((name) => ({
    name,
    path: join(migrationsDir, name, "migration.sql"),
  }))
  .filter((migration) => existsSync(migration.path))
  .sort((left, right) => left.name.localeCompare(right.name))

const client = createClient(databaseConfig())

await client.execute(`
  CREATE TABLE IF NOT EXISTS "_m14_migrations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "checksum" TEXT NOT NULL,
    "appliedAt" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

for (const migration of migrations) {
  const sql = readFileSync(migration.path, "utf8")
  const migrationChecksum = checksum(sql)
  const existing = await client.execute({
    sql: `SELECT "checksum" FROM "_m14_migrations" WHERE "id" = ?`,
    args: [migration.name],
  })

  if (existing.rows.length > 0) {
    if (existing.rows[0].checksum !== migrationChecksum) {
      throw new Error(`Migration ${migration.name} was modified after being applied.`)
    }

    console.log(`Skipping already applied migration ${migration.name}`)
    continue
  }

  console.log(`Applying migration ${migration.name}`)
  await client.migrate(migrationStatements(makeInitialMigrationIdempotent(sql)))
  await client.execute({
    sql: `INSERT INTO "_m14_migrations" ("id", "checksum") VALUES (?, ?)`,
    args: [migration.name, migrationChecksum],
  })
}

client.close()
