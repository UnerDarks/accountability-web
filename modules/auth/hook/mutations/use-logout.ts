"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { TOKEN_COOKIE, REFRESH_TOKEN_COOKIE, removeCookie } from "@/lib/cookies"

export function useLogout() {
  const queryClient = useQueryClient()
  const router = useRouter()

  function logout() {
    removeCookie(TOKEN_COOKIE)
    removeCookie(REFRESH_TOKEN_COOKIE)
    queryClient.clear()
    router.push("/auth/sign-in")
  }

  return { logout }
}
