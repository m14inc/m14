import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { ThemeProvider } from "@/contexts/theme-context"
import { ChatWidget } from "@/components/chat-widget"
import "./globals.css"

export const metadata: Metadata = {
  title: "M14 inc - Nearshore Software Development",
  description:
    "Trusted nearshore software development partner specializing in custom software development and staff augmentation for U.S. and global businesses.",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <ThemeProvider>
          <Suspense fallback={<div>Loading...</div>}>{children}</Suspense>
          <ChatWidget />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  )
}
