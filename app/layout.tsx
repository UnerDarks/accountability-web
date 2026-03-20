import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

import { Geist_Mono, Inter } from "next/font/google"
import { Metadata } from "next"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import Providers from "../context/providers"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
})

export const metadata: Metadata = {
  title: {
    default: "Domani Accountability",
    template: "%s | Domani",
  },
  description: "Enterprise accountability management platform",
}

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const queryClient = new QueryClient()

  return (
    <html
      lang="pt-br"
      suppressHydrationWarning
      className={cn(inter.variable, fontMono.variable, "font-sans antialiased")}
    >
      <body className="min-h-screen w-full bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
