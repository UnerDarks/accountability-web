import { useMutation } from "@tanstack/react-query"
import { AccessService } from "../../service/access.service"
import { RequestAccessFormData } from "../../schemas/request-access-schema"
import { useAccessRequestStore } from "../../store/ui.store"

export function useRequestAccess() {
  const setSuccess = useAccessRequestStore((s) => s.setSuccess)

  return useMutation({
    mutationFn: (data: RequestAccessFormData) =>
      AccessService.requestAccess(data),

    onSuccess: (_, variables) => {
      setSuccess(variables.email)
    },
  })
}