"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { TOKEN_COOKIE, REFRESH_TOKEN_COOKIE, getCookie, removeCookie } from "@/lib/cookies"
import { AuthService } from "../../service/auth.service"

export function useLogout() {
  const queryClient = useQueryClient()
  const router = useRouter()

  async function logout() {
    const refreshToken = getCookie(REFRESH_TOKEN_COOKIE)

    if (refreshToken) {
      try {
        await AuthService.logout(refreshToken)
      } catch {
        // even if the server call fails, proceed with local cleanup
      }
    }

    removeCookie(TOKEN_COOKIE)
    removeCookie(REFRESH_TOKEN_COOKIE)
    queryClient.clear()
    router.push("/auth/sign-in")
  }

  return { logout }
}
