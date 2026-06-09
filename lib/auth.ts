import "server-only"

import { cookies } from "next/headers"
import { createHash, randomBytes, randomInt } from "node:crypto"
import { sendOtpEmail } from "@/lib/email"
import { prisma } from "@/lib/prisma"

export const sessionCookieName = "m14_session"

const otpTtlMinutes = 10
const sessionTtlDays = 30
const maxOtpAttempts = 5

function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex")
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function otpHash(email: string, code: string) {
  return sha256(`${normalizeEmail(email)}:${code}`)
}

function sessionHash(token: string) {
  return sha256(token)
}

export async function createEmailOtp(email: string) {
  const normalizedEmail = normalizeEmail(email)
  const code = randomInt(100000, 1000000).toString()
  const expiresAt = new Date(Date.now() + otpTtlMinutes * 60 * 1000)

  await prisma.emailOtp.create({
    data: {
      email: normalizedEmail,
      codeHash: otpHash(normalizedEmail, code),
      expiresAt,
    },
  })

  await sendOtpEmail({
    email: normalizedEmail,
    code,
    expiresAt,
  })

  return { email: normalizedEmail, code, expiresAt }
}

export async function verifyEmailOtp(email: string, code: string) {
  const normalizedEmail = normalizeEmail(email)
  const now = new Date()
  const otp = await prisma.emailOtp.findFirst({
    where: {
      email: normalizedEmail,
      consumedAt: null,
      expiresAt: { gt: now },
    },
    orderBy: { createdAt: "desc" },
  })

  if (!otp) {
    return { ok: false as const, error: "That code has expired. Request a new one." }
  }

  if (otp.attempts >= maxOtpAttempts) {
    return { ok: false as const, error: "Too many attempts. Request a new code." }
  }

  if (otp.codeHash !== otpHash(normalizedEmail, code)) {
    await prisma.emailOtp.update({
      where: { id: otp.id },
      data: { attempts: { increment: 1 } },
    })

    return { ok: false as const, error: "That code is not right yet." }
  }

  const user = await prisma.user.upsert({
    where: { email: normalizedEmail },
    update: {},
    create: { email: normalizedEmail },
  })

  await prisma.emailOtp.update({
    where: { id: otp.id },
    data: { consumedAt: now },
  })

  const token = randomBytes(32).toString("base64url")
  const expiresAt = new Date(Date.now() + sessionTtlDays * 24 * 60 * 60 * 1000)

  await prisma.session.create({
    data: {
      tokenHash: sessionHash(token),
      userId: user.id,
      expiresAt,
    },
  })

  return { ok: true as const, token, expiresAt, user }
}

export async function setSessionCookie(token: string, expiresAt: Date) {
  const cookieStore = await cookies()

  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  })
}

export async function clearSessionCookie() {
  const cookieStore = await cookies()
  cookieStore.delete(sessionCookieName)
}

export async function getCurrentUser() {
  const cookieStore = await cookies()
  const token = cookieStore.get(sessionCookieName)?.value

  if (!token) {
    return null
  }

  const session = await prisma.session.findUnique({
    where: { tokenHash: sessionHash(token) },
    include: { user: true },
  })

  if (!session || session.revokedAt || session.expiresAt <= new Date()) {
    return null
  }

  return session.user
}

export async function revokeCurrentSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get(sessionCookieName)?.value

  if (token) {
    await prisma.session.updateMany({
      where: { tokenHash: sessionHash(token), revokedAt: null },
      data: { revokedAt: new Date() },
    })
  }

  await clearSessionCookie()
}
