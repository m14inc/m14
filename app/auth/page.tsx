import { redirect } from "next/navigation"
import { AuthForm } from "@/components/auth-form"
import { getCurrentUser } from "@/lib/auth"

export default async function AuthPage() {
  const user = await getCurrentUser()

  if (user) {
    redirect("/profile")
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <AuthForm />
    </main>
  )
}
