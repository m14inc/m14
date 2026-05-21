"use server"

import { redirect } from "next/navigation"
import { z } from "zod"
import { createEmailOtp, setSessionCookie, verifyEmailOtp } from "@/lib/auth"

const emailSchema = z.string().trim().email("Enter a valid email address.")
const otpSchema = z.string().trim().regex(/^\d{6}$/, "Enter the 6 digit code.")

export type RequestOtpState = {
  email: string
  error?: string
  message?: string
  devCode?: string
}

export type VerifyOtpState = {
  email: string
  error?: string
}

export async function requestOtpAction(
  _previousState: RequestOtpState,
  formData: FormData,
): Promise<RequestOtpState> {
  const parsedEmail = emailSchema.safeParse(formData.get("email"))

  if (!parsedEmail.success) {
    return {
      email: String(formData.get("email") ?? ""),
      error: parsedEmail.error.issues[0]?.message ?? "Enter a valid email address.",
    }
  }

  const otp = await createEmailOtp(parsedEmail.data)

  return {
    email: otp.email,
    message: "Your sign-in code is ready.",
    devCode: process.env.NODE_ENV === "production" ? undefined : otp.code,
  }
}

export async function verifyOtpAction(
  _previousState: VerifyOtpState,
  formData: FormData,
): Promise<VerifyOtpState> {
  const parsedEmail = emailSchema.safeParse(formData.get("email"))
  const parsedCode = otpSchema.safeParse(formData.get("code"))

  if (!parsedEmail.success) {
    return { email: "", error: "Request a new code before trying again." }
  }

  if (!parsedCode.success) {
    return {
      email: parsedEmail.data,
      error: parsedCode.error.issues[0]?.message ?? "Enter the 6 digit code.",
    }
  }

  const result = await verifyEmailOtp(parsedEmail.data, parsedCode.data)

  if (!result.ok) {
    return { email: parsedEmail.data, error: result.error }
  }

  await setSessionCookie(result.token, result.expiresAt)
  redirect("/profile")
}
