import { useQuery } from "@tanstack/react-query"
import { AccountabilityService } from "../../services/accountability.service"
import { accountabilityKeys } from "./query-keys"

export function useHistoricQuery(id: string) {
  return useQuery({
    queryKey: accountabilityKeys.historic(id),
    queryFn: () => AccountabilityService.getHistoric(id),
    enabled: !!id,
    staleTime: 1000 * 30, // 30s — histórico muda com ações do usuário
  })
}
