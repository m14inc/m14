"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { BriefcaseBusiness, LogOut, UserRound } from "lucide-react"
import { signOutAction } from "@/app/profile/actions"
import { cn } from "@/lib/utils"

const menuItems = [
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/jobs", label: "Jobs", icon: BriefcaseBusiness },
]

function MenuLinks({
  mobile = false,
  pathname,
  onNavigate,
}: {
  mobile?: boolean
  pathname: string
  onNavigate?: () => void
}) {
  return menuItems.map((item) => {
    const Icon = item.icon
    const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        className={cn(
          "inline-flex items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
          mobile ? "h-11 w-full px-3" : "h-9 px-3",
          isActive && "bg-accent text-accent-foreground",
        )}
      >
        <Icon className="h-4 w-4" />
        <span>{item.label}</span>
      </Link>
    )
  })
}

export function AuthenticatedNavigation() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-xl font-bold text-primary">
          M14 inc
        </Link>

        <div className="hidden items-center gap-1 rounded-md border bg-card p-1 md:flex">
          <MenuLinks pathname={pathname} />
        </div>

        <form action={signOutAction} className="hidden md:block">
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-2 rounded-sm border bg-card px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <LogOut className="h-4 w-4" />
            <span>Log out</span>
          </button>
        </form>

        <button
          type="button"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((current) => !current)}
          className="relative flex h-10 w-10 items-center justify-center rounded-md border bg-card transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] md:hidden mr-3"
        >
          <span
            className={cn(
              "absolute h-0.5 w-5 rounded-full bg-current transition-transform duration-300 ease-out",
              isOpen ? "translate-y-0 rotate-45" : "-translate-y-1.5 rotate-0",
            )}
          />
          <span
            className={cn(
              "absolute h-0.5 w-5 rounded-full bg-current transition-all duration-200 ease-out",
              isOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100",
            )}
          />
          <span
            className={cn(
              "absolute h-0.5 w-5 rounded-full bg-current transition-transform duration-300 ease-out",
              isOpen ? "translate-y-0 -rotate-45" : "translate-y-1.5 rotate-0",
            )}
          />
        </button>
      </div>

      <div
        className={cn(
          "container mx-auto overflow-hidden px-4 transition-[max-height,opacity,transform] duration-300 ease-out sm:px-6 lg:px-8 md:hidden",
          isOpen ? "max-h-40 translate-y-0 opacity-100" : "max-h-0 -translate-y-2 opacity-0",
        )}
      >
        <div className="mb-3 grid gap-1 rounded-md border bg-card p-1 shadow-sm mr-3">
          <MenuLinks mobile pathname={pathname} onNavigate={() => setIsOpen(false)} />
          <form action={signOutAction}>
            <button
              type="submit"
              className="inline-flex h-11 w-full items-center gap-2 rounded-sm px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <LogOut className="h-4 w-4" />
              <span>Log out</span>
            </button>
          </form>
        </div>
      </div>
    </nav>
  )
}
