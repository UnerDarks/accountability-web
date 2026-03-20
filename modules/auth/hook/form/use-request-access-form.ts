import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import {
  RequestAccessFormData,
  requestAccessSchema,
} from "../../schemas/request-access-schema"

export function useRequestAccessForm() {
  return useForm<RequestAccessFormData>({
    resolver: zodResolver(requestAccessSchema),
    defaultValues: {
      username: "",
      email: "",
      role: "",
      justification: "",
    },
    mode: "onChange",
  })
}