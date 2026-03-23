import { useMutation, useQuery } from "@tanstack/react-query"
import { AdminAuthService } from "@/modules/auth/service/admin-auth.service"
import { setCookie } from "@/lib/cookies"
import { ADMIN_TOKEN_COOKIE } from "@/lib/cookies"
import { toast } from "sonner"
import { useRouter, useSearchParams } from "next/navigation"

const ADMIN_TOKEN_MAX_AGE = 60 * 60 * 8 // 8 hours

// ── Status ────────────────────────────────────────────────────────────────────

export function useTotpStatusQuery() {
  return useQuery({
    queryKey: ["totp-status"],
    queryFn: AdminAuthService.getStatus,
    retry: false,
  })
}

// ── Setup (first time) ────────────────────────────────────────────────────────

export function useTotpSetupMutation() {
  return useMutation({
    mutationFn: AdminAuthService.setup,
    onError: () => toast.error("Erro ao iniciar configuração do autenticador."),
  })
}

// ── Confirm setup ─────────────────────────────────────────────────────────────

export function useTotpConfirmMutation() {
  const router = useRouter()
  const searchParams = useSearchParams()

  return useMutation({
    mutationFn: (code: string) => AdminAuthService.confirm(code),
    onSuccess: ({ adminToken }) => {
      setCookie(ADMIN_TOKEN_COOKIE, adminToken, ADMIN_TOKEN_MAX_AGE)
      const callback = searchParams.get("callbackUrl") ?? "/admin/users"
      router.push(callback)
    },
    onError: () => toast.error("Código inválido. Verifique e tente novamente."),
  })
}

// ── Verify (returning admin) ──────────────────────────────────────────────────

export function useTotpVerifyMutation() {
  const router = useRouter()
  const searchParams = useSearchParams()

  return useMutation({
    mutationFn: (code: string) => AdminAuthService.verify(code),
    onSuccess: ({ adminToken }) => {
      setCookie(ADMIN_TOKEN_COOKIE, adminToken, ADMIN_TOKEN_MAX_AGE)
      const callback = searchParams.get("callbackUrl") ?? "/admin/users"
      router.push(callback)
    },
    onError: () => toast.error("Código inválido ou expirado. Tente novamente."),
  })
}
