"use client"

import { useActionState, useState } from "react"
import { ArrowRight, Mail } from "lucide-react"
import { requestOtpAction, verifyOtpAction, type RequestOtpState, type VerifyOtpState } from "@/app/auth/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Label } from "@/components/ui/label"

const initialRequestState: RequestOtpState = { email: "" }
const initialVerifyState: VerifyOtpState = { email: "" }

export function AuthForm() {
  const [requestState, requestAction, isRequestPending] = useActionState(requestOtpAction, initialRequestState)
  const [verifyState, verifyAction, isVerifyPending] = useActionState(verifyOtpAction, initialVerifyState)
  const [code, setCode] = useState("")
  const emailForVerification = requestState.email || verifyState.email

  return (
    <Card className="w-full max-w-md rounded-lg">
      <CardHeader>
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md bg-accent text-accent-foreground">
          <Mail className="h-5 w-5" />
        </div>
        <CardTitle className="text-2xl">Sign in</CardTitle>
        <CardDescription>Use your email to receive a one-time sign-in code.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form action={requestAction} className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              defaultValue={emailForVerification}
              required
            />
          </div>
          {requestState.error ? <p className="text-sm text-destructive">{requestState.error}</p> : null}
          {requestState.message ? <p className="text-sm text-muted-foreground">{requestState.message}</p> : null}
          <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={isRequestPending}>
            {isRequestPending ? "Sending..." : "Send code"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        {emailForVerification ? (
          <form action={verifyAction} className="space-y-3 border-t pt-6">
            <input type="hidden" name="email" value={emailForVerification} />
            <div className="space-y-2">
              <Label htmlFor="code">Code</Label>
              <InputOTP id="code" name="code" maxLength={6} value={code} onChange={setCode} containerClassName="justify-between">
                <InputOTPGroup>
                  {[0, 1, 2, 3, 4, 5].map((index) => (
                    <InputOTPSlot key={index} index={index} className="h-11 w-11 text-base" />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>
            {requestState.devCode ? (
              <p className="rounded-md bg-muted px-3 py-2 font-mono text-sm text-muted-foreground">
                Dev code: {requestState.devCode}
              </p>
            ) : null}
            {verifyState.error ? <p className="text-sm text-destructive">{verifyState.error}</p> : null}
            <Button type="submit" className="w-full" disabled={isVerifyPending || code.length !== 6}>
              {isVerifyPending ? "Verifying..." : "Continue to profile"}
            </Button>
          </form>
        ) : null}
      </CardContent>
    </Card>
  )
}
