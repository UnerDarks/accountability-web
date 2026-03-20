import { useMutation, useQueryClient } from "@tanstack/react-query"
import { accountabilityKeys } from "@/modules/accountability/hooks/mutations/use-create-accountability"
import { AnalysisService } from "../../services/analysis.service"

export function useStartReview() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => AnalysisService.startReview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: accountabilityKeys.lists() })
    },
  })
}
