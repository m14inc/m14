import Link from "next/link"
import { redirect } from "next/navigation"
import { CalendarDays, LogOut, Mail, UserRound } from "lucide-react"
import { signOutAction } from "@/app/profile/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getCurrentUser } from "@/lib/auth"

export default async function ProfilePage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/auth")
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <nav className="flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-primary">
            M14 inc
          </Link>
          <form action={signOutAction}>
            <Button type="submit" variant="outline">
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </form>
        </nav>

        <Card className="rounded-lg">
          <CardHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-md bg-accent text-accent-foreground">
              <UserRound className="h-6 w-6" />
            </div>
            <CardTitle className="text-3xl">Profile</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-md border p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Mail className="h-4 w-4" />
                Email
              </div>
              <p className="break-all text-lg font-semibold">{user.email}</p>
            </div>
            <div className="rounded-md border p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <CalendarDays className="h-4 w-4" />
                Joined
              </div>
              <p className="text-lg font-semibold">
                {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(user.createdAt)}
              </p>
            </div>
            <div className="rounded-md border p-4 sm:col-span-2">
              <div className="mb-2 text-sm font-medium text-muted-foreground">User ID</div>
              <p className="break-all font-mono text-sm">{user.id}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
