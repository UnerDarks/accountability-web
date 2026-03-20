import { z } from "zod"

export const requestAccessSchema = z.object({
  username: z.string().min(1, "O nome de usuario é obrigatório"),
  email: z.string().min(1, "O email é obrigatório"),
  role: z.string().min(1, "Informe seu cargo"),
  justification: z
    .string()
    .min(1, "A justificativa é obrigatória")
    .min(
      20,
      "Descreva com mais detalhes o motivo da solicitação (mín. 20 caracteres)"
    ),
})

export type RequestAccessFormData = z.infer<typeof requestAccessSchema>
