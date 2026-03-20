import { useQuery } from "@tanstack/react-query"
import { AccountabilityService } from "../../services/accountability.service"
import { accountabilityKeys } from "./query-keys"

export function useCommentsQuery(id: string) {
  return useQuery({
    queryKey: accountabilityKeys.comments(id),
    queryFn:  () => AccountabilityService.getComments(id),
    enabled:  !!id,
    refetchInterval: 30_000, // polling leve — sem necessidade de WebSocket
  })
}
