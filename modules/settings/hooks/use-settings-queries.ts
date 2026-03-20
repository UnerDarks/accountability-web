"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  SettingsService,
  UpdateProfilePayload,
  ChangePasswordPayload,
} from "../services/settings.service"
import { authKeys } from "@/modules/auth/keys/auth.keys"
import { toast } from "sonner"

// Re-export the shared me query so settings page can import from here
export { useMeQuery } from "@/modules/auth/hook/queries/use-me"

export function useUpdateProfileMutation(onSuccess?: () => void) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => SettingsService.updateProfile(payload),
    onSuccess: () => {
      toast.success("Perfil atualizado.")
      queryClient.invalidateQueries({ queryKey: authKeys.user() })
      onSuccess?.()
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message ?? "Erro ao atualizar perfil."
      toast.error(msg)
    },
  })
}

export function useChangePasswordMutation(onSuccess?: () => void) {
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) => SettingsService.changePassword(payload),
    onSuccess: () => {
      toast.success("Senha alterada com sucesso.")
      onSuccess?.()
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message ?? "Erro ao alterar senha."
      toast.error(msg)
    },
  })
}
