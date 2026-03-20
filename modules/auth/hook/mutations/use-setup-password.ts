import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import axios from "axios"
import { AuthService, SetupPasswordPayload } from "../../service/auth.service"
import { authKeys } from "../../keys/auth.keys"
import { TOKEN_COOKIE, REFRESH_TOKEN_COOKIE, setCookie } from "@/lib/cookies"

export function useSetupPassword() {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: async (payload: SetupPasswordPayload) => {
      try {
        return await AuthService.setupPassword(payload)
      } catch (error) {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status
          const apiMessage = error.response?.data?.message

          if (status === 404) {
            throw new Error("Link inválido ou expirado. Solicite um novo acesso.")
          }

          if (status === 409) {
            throw new Error(apiMessage || "Este link já foi utilizado.")
          }

          if (status && status >= 500) {
            throw new Error("Erro interno do servidor. Tente novamente mais tarde.")
          }

          throw new Error(apiMessage || "Erro ao definir a senha")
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

      // Redireciona para o app
      router.push("/app/dashboard")
    },
  })
}
