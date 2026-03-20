import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { AccountabilityService, CreateAccountabilityPayload } from "../../services/accountability.service"

export const accountabilityKeys = {
  all: ["accountabilities"] as const,
  lists: () => [...accountabilityKeys.all, "list"] as const,
  detail: (id: string) => [...accountabilityKeys.all, "detail", id] as const,
}

type CreatePayload = CreateAccountabilityPayload & { reportFile: File }

export function useCreateAccountability() {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: async ({ reportFile, ...payload }: CreatePayload) => {
      // 1. Cria a prestação
      const accountability = await AccountabilityService.create(payload)

      // 2. Sobe o relatório
      await AccountabilityService.uploadReport(accountability.id, reportFile)

      return accountability
    },

    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: accountabilityKeys.lists() })
      router.push(`/app/accountability/${data.id}`)
    },
  })
}
