import { useMutation, useQueryClient } from "@tanstack/react-query"
import { accountabilityKeys } from "../queries/query-keys"
import { AccountabilityModel } from "@/modules/accountability/model/AccountabilityModel"
import { AccountabilityService } from "../../services/accountability.service"

export function useUpdateGeneralSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: Partial<AccountabilityModel>
    }) => AccountabilityService.update(id, data),
    onSuccess: (updatedData, { id }) => {
      queryClient.setQueryData(accountabilityKeys.general(id), updatedData)
    },
  })
}
