import { useQuery } from "@tanstack/react-query"
import { AccountabilityService, AccountabilityApiResponse } from "../../services/accountability.service"
import { AccountabilityModel } from "../../model/AccountabilityModel"
import { accountabilityKeys } from "../mutations/use-create-accountability"

function mapToModel(api: AccountabilityApiResponse): AccountabilityModel {
  return {
    id:          api.id,
    userId:      api.userId,
    username:    api.username ?? "",
    code:        api.code,
    title:       api.title,
    description: api.description ?? "",
    type:        api.type,
    priority:    api.priority,
    status:      api.status as AccountabilityModel["status"],
    totalAmount:   Number(api.totalAmount ?? 0),
    documentCount: Number(api.documentCount ?? 0),
    startDate:     api.startDate  ? new Date(api.startDate).getTime()  : 0,
    endDate:     api.endDate    ? new Date(api.endDate).getTime()    : 0,
    createdAt:   api.createdAt  ? new Date(api.createdAt).getTime()  : 0,
    updatedAt:   api.updatedAt  ? new Date(api.updatedAt).getTime()  : 0,
  }
}

export function useAccountabilitiesQuery() {
  return useQuery({
    queryKey: accountabilityKeys.lists(),
    queryFn:  async () => {
      const data = await AccountabilityService.getAll()
      return data.map(mapToModel)
    },
  })
}
