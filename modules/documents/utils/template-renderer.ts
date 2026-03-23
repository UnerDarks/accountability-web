import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { AccountabilityModel } from "@/modules/accountability/model/AccountabilityModel"

const fmt = (v: number) =>
  (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

const fmtDate = (v: string | number | null | undefined): string => {
  if (!v) return "—"
  try { return format(new Date(v as any), "dd/MM/yyyy") } catch { return "—" }
}

export const PLACEHOLDERS: { key: string; label: string; example: string }[] = [
  { key: "{{accountability.code}}",        label: "Código da prestação",    example: "PC-2024-0001" },
  { key: "{{accountability.title}}",       label: "Título",                 example: "Prestação Janeiro" },
  { key: "{{accountability.username}}",    label: "Responsável",            example: "João Silva" },
  { key: "{{accountability.startDate}}",   label: "Data início",            example: "01/01/2024" },
  { key: "{{accountability.endDate}}",     label: "Data fim",               example: "31/01/2024" },
  { key: "{{accountability.totalAmount}}", label: "Valor total",            example: "R$ 12.500,00" },
  { key: "{{accountability.status}}",      label: "Status",                 example: "APPROVED" },
  { key: "{{accountability.type}}",        label: "Tipo",                   example: "MONTHLY" },
  { key: "{{accountability.description}}", label: "Descrição",              example: "Descrição da prestação" },
  { key: "{{current.date}}",              label: "Data atual",             example: "23/03/2026" },
  { key: "{{current.year}}",              label: "Ano atual",              example: "2026" },
  { key: "{{current.datetime}}",          label: "Data e hora atual",      example: "23/03/2026 14:30" },
]

export function renderTemplate(
  content: string,
  acc: AccountabilityModel,
  extraFields: Record<string, string> = {},
): string {
  const now = new Date()

  let result = content
    .replace(/\{\{accountability\.code\}\}/g, acc.code ?? "")
    .replace(/\{\{accountability\.title\}\}/g, acc.title ?? "")
    .replace(/\{\{accountability\.username\}\}/g, acc.username ?? "")
    .replace(/\{\{accountability\.startDate\}\}/g, fmtDate(acc.startDate))
    .replace(/\{\{accountability\.endDate\}\}/g, fmtDate(acc.endDate))
    .replace(/\{\{accountability\.totalAmount\}\}/g, fmt(acc.totalAmount ?? 0))
    .replace(/\{\{accountability\.status\}\}/g, acc.status ?? "")
    .replace(/\{\{accountability\.type\}\}/g, acc.type ?? "")
    .replace(/\{\{accountability\.description\}\}/g, acc.description ?? "")
    .replace(/\{\{current\.date\}\}/g, format(now, "dd/MM/yyyy"))
    .replace(/\{\{current\.year\}\}/g, format(now, "yyyy"))
    .replace(/\{\{current\.datetime\}\}/g, format(now, "dd/MM/yyyy HH:mm"))

  // Replace custom field placeholders: {{field.myKey}}
  Object.entries(extraFields).forEach(([key, value]) => {
    result = result.replace(new RegExp(`\\{\\{field\\.${key}\\}\\}`, "g"), value || `___________`)
  })

  // Replace any remaining {{field.xxx}} with blank line
  result = result.replace(/\{\{field\.[^}]+\}\}/g, "___________")

  return result
}

export function wrapInPrintPage(content: string, title: string): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: "Times New Roman", serif; font-size: 12px; color: #111; line-height: 1.8; }
    @media print { body { padding: 0; } @page { margin: 2cm; } }
  </style>
</head>
<body>${content}</body>
</html>`
}
