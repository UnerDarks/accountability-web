import { useMutation, useQueryClient } from "@tanstack/react-query"
import { AccountabilityService } from "../../services/accountability.service"
import { accountabilityKeys } from "../queries/query-keys"

export function useAddComment(accountabilityId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (content: string) =>
      AccountabilityService.addComment(accountabilityId, content),

    onSuccess: () => {
      // Invalida a lista de comentários para refazer o fetch
      queryClient.invalidateQueries({
        queryKey: accountabilityKeys.comments(accountabilityId),
      })
    },
  })
}
