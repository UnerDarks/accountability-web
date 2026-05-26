import { z } from "zod"

const ACCEPTED_REPORT_TYPES = [
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
  "application/pdf",
]

export const createAccountabilitySchema = z
  .object({
    title: z
      .string()
      .min(3, "Título deve ter no mínimo 3 caracteres")
      .max(150, "Título deve ter no máximo 150 caracteres"),
    description: z.string().max(500, "Descrição deve ter no máximo 500 caracteres").optional(),
    type: z.enum(["MONTHLY", "QUARTERLY", "ANNUAL", "EXTRAORDINARY"], {
      error: "Selecione o tipo",
    }),
    priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"], {
      error: "Selecione a prioridade",
    }),
    startDate: z.string().min(1, "Data de início obrigatória"),
    endDate: z.string().min(1, "Data de fim obrigatória"),
    projectId: z.string().optional(),
    responsibleName: z.string().max(150).optional(),
    reportFile: z
      .instanceof(File, { message: "Relatório é obrigatório" })
      .refine((f) => f.size > 0, "Selecione um arquivo")
      .refine(
        (f) => ACCEPTED_REPORT_TYPES.includes(f.type),
        "Formato inválido. Use .xlsx, .xls, .csv ou .pdf",
      ),
  })
  .refine((d) => new Date(d.endDate) >= new Date(d.startDate), {
    message: "A data de fim deve ser após a data de início",
    path: ["endDate"],
  })

export type CreateAccountabilityFormData = z.infer<typeof createAccountabilitySchema>
