import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter, useSearchParams } from "next/navigation"
import axios from "axios"
import { LoginFormData } from "../../schemas/login-schema"
import { AuthService } from "../../service/auth.service"
import { authKeys } from "../../keys/auth.keys"
import { TOKEN_COOKIE, REFRESH_TOKEN_COOKIE, setCookie } from "@/lib/cookies"

export function useLogin() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const searchParams = useSearchParams()

  return useMutation({
    mutationFn: async (data: LoginFormData) => {
      try {
        return await AuthService.signIn(data)
      } catch (error) {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status
          const apiMessage = error.response?.data?.message

          if (status === 401) {
            throw new Error("Email ou senha inválidos")
          }

          if (status === 429) {
            throw new Error(
              "Muitas tentativas de login. Tente novamente em alguns minutos."
            )
          }

          if (status && status >= 500) {
            throw new Error(
              "Erro interno do servidor. Tente novamente mais tarde."
            )
          }

          throw new Error(apiMessage || "Erro ao fazer login")
        }

        throw new Error("Erro inesperado")
      }
    },

    onSuccess: (data) => {
      const accessToken: string | undefined  = data?.accessToken ?? data?.token
      const refreshToken: string | undefined = data?.refreshToken

      if (accessToken)  setCookie(TOKEN_COOKIE, accessToken)
      if (refreshToken) setCookie(REFRESH_TOKEN_COOKIE, refreshToken)

      queryClient.setQueryData(authKeys.session(), data)
      queryClient.invalidateQueries({ queryKey: authKeys.user() })

      // Redirect back to where the user came from, or default to dashboard
      const callbackUrl = searchParams.get("callbackUrl") ?? "/app/dashboard"
      router.push(callbackUrl)
    },
  })
}
