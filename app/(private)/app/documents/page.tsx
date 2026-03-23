"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useAccountabilitiesQuery } from "@/modules/accountability/hooks/queries/use-accountabilities-query"
import { AccountabilityService } from "@/modules/accountability-details/services/accountability.service"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import {
  FileText, FileCheck, FileSpreadsheet, BarChart3,
  Printer, Info, Loader2, ArrowRight, CheckCircle2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { AccountabilityModel } from "@/modules/accountability/model/AccountabilityModel"
import { AccountabilityReportDetailsModel } from "@/modules/accountability-details/model/AccountabilityReportDetailsModel"

// ─── Types ───────────────────────────────────────────────────────────────────

type TemplateId = "bordero" | "termo-aprovacao" | "declaracao" | "relatorio-financeiro"

type ExtraField = { key: string; label: string; placeholder?: string }

type Template = {
  id: TemplateId
  title: string
  description: string
  icon: React.ElementType
  badge: string
  badgeClass: string
  iconClass: string
  extraFields?: ExtraField[]
}

// ─── Template definitions ─────────────────────────────────────────────────────

const TEMPLATES: Template[] = [
  {
    id: "bordero",
    title: "Borderô",
    description:
      "Listagem detalhada de todas as despesas, fornecedores e valores da prestação de contas — pronto para arquivo físico.",
    icon: FileSpreadsheet,
    badge: "Financeiro",
    badgeClass: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    iconClass: "text-blue-600",
  },
  {
    id: "termo-aprovacao",
    title: "Termo de Aprovação",
    description:
      "Documento formal registrando a aprovação da prestação com responsável, cargo e campos para assinatura.",
    icon: FileCheck,
    badge: "Assinatura",
    badgeClass: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    iconClass: "text-green-600",
    extraFields: [
      { key: "approverName", label: "Nome do Aprovador", placeholder: "Ex: João Silva" },
      { key: "approverRole", label: "Cargo do Aprovador", placeholder: "Ex: Diretor Financeiro" },
      { key: "submitterRole", label: "Cargo do Solicitante", placeholder: "Ex: Analista de RH" },
    ],
  },
  {
    id: "declaracao",
    title: "Declaração de Prestação",
    description:
      "Declaração formal de entrega e completude da prestação de contas, com assinatura do responsável.",
    icon: FileText,
    badge: "Declaração",
    badgeClass: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    iconClass: "text-purple-600",
    extraFields: [
      { key: "submitterRole", label: "Cargo do Declarante", placeholder: "Ex: Coordenador" },
      { key: "department", label: "Departamento", placeholder: "Ex: Financeiro" },
    ],
  },
  {
    id: "relatorio-financeiro",
    title: "Relatório Financeiro",
    description:
      "Consolidado executivo com KPIs, total declarado e listagem de despesas para apresentação gerencial.",
    icon: BarChart3,
    badge: "Relatório",
    badgeClass: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    iconClass: "text-orange-600",
  },
]

// ─── Document generators (HTML for print) ─────────────────────────────────────

const fmt = (v: number) =>
  v?.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) ?? "R$ 0,00"
const fmtDate = (v: string | null | number) => {
  if (!v) return "—"
  try { return format(new Date(v as any), "dd/MM/yyyy") } catch { return "—" }
}

function printWindow(html: string) {
  const w = window.open("", "_blank", "width=900,height=700")
  if (!w) return
  w.document.write(html)
  w.document.close()
  w.focus()
  setTimeout(() => { w.print() }, 400)
}

function genBordero(acc: AccountabilityModel, lines: AccountabilityReportDetailsModel[]): string {
  const total = lines.reduce((s, l) => s + (l.netEmissionValue ?? 0), 0)
  const rows = lines.map((l, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${l.supplierName ?? "—"}</td>
      <td>${l.documentNumber ?? "—"}</td>
      <td>${fmtDate(l.emissionDate)}</td>
      <td>${fmtDate(l.realizationDate)}</td>
      <td class="right">${fmt(l.netEmissionValue ?? 0)}</td>
    </tr>`).join("")

  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
  <title>Borderô ${acc.code}</title><style>
  *{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;font-size:11px;color:#111;padding:30px}
  .hdr{text-align:center;border-bottom:2px solid #111;padding-bottom:12px;margin-bottom:20px}
  .hdr h1{font-size:17px;font-weight:bold;letter-spacing:2px}.hdr p{font-size:10px;color:#666;margin-top:4px}
  .meta{display:grid;grid-template-columns:1fr 1fr;gap:8px 24px;border:1px solid #ddd;padding:12px;margin-bottom:20px;background:#fafafa}
  .meta-item label{font-size:9px;text-transform:uppercase;color:#888;display:block}
  .meta-item span{font-weight:600}
  table{width:100%;border-collapse:collapse;margin-bottom:16px}
  thead tr{background:#1a1a2e;color:#fff}thead th{padding:7px 8px;text-align:left;font-size:10px;text-transform:uppercase}
  tbody tr:nth-child(even){background:#f9f9f9}tbody td{padding:5px 8px;border-bottom:1px solid #eee}
  .total td{font-weight:bold;background:#eff6ff;border-top:2px solid #1a1a2e}.right{text-align:right}
  .sig{display:grid;grid-template-columns:1fr 1fr;gap:80px;margin-top:50px}
  .sig-line{border-top:1px solid #333;padding-top:6px;text-align:center;font-size:10px}
  .gen{font-size:9px;color:#aaa;margin-top:16px;text-align:right}
  @media print{body{padding:15px}}
  </style></head><body>
  <div class="hdr"><h1>BORDERÔ DE PRESTAÇÃO DE CONTAS</h1>
  <p>Gerado em ${format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}</p></div>
  <div class="meta">
    <div class="meta-item"><label>Código</label><span>${acc.code}</span></div>
    <div class="meta-item"><label>Título</label><span>${acc.title}</span></div>
    <div class="meta-item"><label>Responsável</label><span>${acc.username}</span></div>
    <div class="meta-item"><label>Período</label><span>${fmtDate(acc.startDate)} a ${fmtDate(acc.endDate)}</span></div>
    <div class="meta-item"><label>Tipo</label><span>${acc.type}</span></div>
    <div class="meta-item"><label>Status</label><span>${acc.status}</span></div>
  </div>
  <table>
    <thead><tr><th>#</th><th>Fornecedor</th><th>Nº Doc.</th><th>Emissão</th><th>Realização</th><th class="right">Valor Líquido</th></tr></thead>
    <tbody>${rows}
    <tr class="total"><td colspan="5">TOTAL GERAL</td><td class="right">${fmt(total)}</td></tr>
    </tbody>
  </table>
  <div class="sig">
    <div class="sig-line">${acc.username}<br/>Responsável pela Prestação</div>
    <div class="sig-line">___________________________<br/>Aprovador</div>
  </div>
  <div class="gen">Sistema de Prestação de Contas · ${acc.code}</div>
  </body></html>`
}

function genTermoAprovacao(acc: AccountabilityModel, extra: Record<string, string>): string {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
  <title>Termo de Aprovação ${acc.code}</title><style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:"Times New Roman",serif;font-size:12px;color:#111;padding:70px;line-height:1.9}
  .hdr{text-align:center;border-bottom:2px solid #111;padding-bottom:16px;margin-bottom:40px}
  .hdr h1{font-size:15px;font-weight:bold;text-transform:uppercase;letter-spacing:3px}
  .hdr h2{font-size:12px;font-weight:normal;color:#555;margin-top:4px}
  p{margin-bottom:14px;text-align:justify}
  .box{border:1px solid #ccc;padding:14px;margin:20px 0;background:#fafafa}
  .box p{margin:4px 0}
  .stamp{text-align:center;margin:28px 0}
  .stamp span{border:2px solid #1a1a2e;padding:8px 28px;font-size:14px;font-weight:bold;letter-spacing:3px;color:#1a1a2e}
  .date{text-align:right;margin-top:36px;font-size:11px}
  .sigs{display:grid;grid-template-columns:1fr 1fr;gap:80px;margin-top:60px;text-align:center}
  .sig-line{border-top:1px solid #333;margin-bottom:6px}
  .sig-name{font-weight:bold}.sig-role{font-size:10px;color:#666}
  @media print{body{padding:40px}}
  </style></head><body>
  <div class="hdr"><h1>Termo de Aprovação de Prestação de Contas</h1>
  <h2>Documento Formal de Validação</h2></div>
  <p>Eu, <strong>${extra.approverName || "___________________"}</strong>,
  no exercício do cargo de <strong>${extra.approverRole || "___________________"}</strong>,
  declaro para os devidos fins que analisei e <strong>APROVO</strong> a prestação de contas
  apresentada por <strong>${acc.username}</strong>${extra.submitterRole ? `, ${extra.submitterRole}` : ""},
  referente ao período de <strong>${fmtDate(acc.startDate)}</strong> a <strong>${fmtDate(acc.endDate)}</strong>.</p>
  <div class="box">
    <p><strong>Código:</strong> ${acc.code}</p>
    <p><strong>Título:</strong> ${acc.title}</p>
    <p><strong>Tipo:</strong> ${acc.type}</p>
    <p><strong>Valor Total:</strong> ${fmt(acc.totalAmount ?? 0)}</p>
    <p><strong>Status:</strong> ${acc.status}</p>
  </div>
  <p>Após análise criteriosa dos documentos apresentados, certifico que a documentação está em conformidade
  com as normas internas vigentes e que os valores declarados foram devidamente comprovados.</p>
  <div class="stamp"><span>✓ APROVADO</span></div>
  <div class="date">${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</div>
  <div class="sigs">
    <div>
      <div style="height:56px"></div><div class="sig-line"></div>
      <div class="sig-name">${acc.username}</div>
      <div class="sig-role">${extra.submitterRole || "Responsável pela Prestação"}</div>
    </div>
    <div>
      <div style="height:56px"></div><div class="sig-line"></div>
      <div class="sig-name">${extra.approverName || "Aprovador"}</div>
      <div class="sig-role">${extra.approverRole || "Cargo"}</div>
    </div>
  </div>
  </body></html>`
}

function genDeclaracao(acc: AccountabilityModel, extra: Record<string, string>): string {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
  <title>Declaração ${acc.code}</title><style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:"Times New Roman",serif;font-size:12px;color:#111;padding:70px;line-height:2}
  .hdr{text-align:center;border-bottom:2px solid #111;padding-bottom:16px;margin-bottom:40px}
  .hdr h1{font-size:16px;font-weight:bold;text-transform:uppercase;letter-spacing:2px}
  p{margin-bottom:16px;text-align:justify}
  .date{text-align:right;margin-top:40px;font-size:11px}
  .sig{text-align:center;margin-top:80px}
  .sig-line{border-top:1px solid #333;width:280px;margin:0 auto 8px}
  @media print{body{padding:40px}}
  </style></head><body>
  <div class="hdr"><h1>Declaração de Prestação de Contas</h1></div>
  <p>Eu, <strong>${acc.username}</strong>${extra.submitterRole ? `, ${extra.submitterRole}` : ""}
  ${extra.department ? `, do departamento de <strong>${extra.department}</strong>` : ""},
  venho por meio deste documento formalizar a entrega da prestação de contas
  identificada sob o código <strong>${acc.code}</strong>.</p>
  <p>A referida prestação, intitulada <strong>"${acc.title}"</strong>,
  compreende o período de <strong>${fmtDate(acc.startDate)}</strong>
  a <strong>${fmtDate(acc.endDate)}</strong>, sendo do tipo <strong>${acc.type}</strong>.</p>
  <p>Declaro que todos os documentos necessários foram devidamente anexados, que as informações
  prestadas são verdadeiras e que me responsabilizo pela veracidade dos dados apresentados,
  estando ciente das penalidades aplicáveis em caso de omissão ou falsidade.</p>
  <p>Por ser expressão da verdade, assino a presente declaração.</p>
  <div class="date">${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</div>
  <div class="sig">
    <div class="sig-line"></div>
    <strong>${acc.username}</strong><br/>
    <span style="font-size:10px;color:#666">${extra.submitterRole || "Responsável pela Prestação"}</span>
  </div>
  </body></html>`
}

function genRelatorioFinanceiro(acc: AccountabilityModel, lines: AccountabilityReportDetailsModel[]): string {
  const total = lines.reduce((s, l) => s + (l.netEmissionValue ?? 0), 0)
  const rows = lines.map((l, i) => `<tr>
    <td>${i + 1}</td><td>${l.supplierName ?? "—"}</td><td>${l.documentNumber ?? "—"}</td>
    <td>${fmtDate(l.emissionDate)}</td><td class="right">${fmt(l.netEmissionValue ?? 0)}</td>
  </tr>`).join("")
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
  <title>Relatório Financeiro ${acc.code}</title><style>
  *{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;font-size:11px;color:#111;padding:24px}
  .hdr{background:#1a1a2e;color:#fff;padding:18px;margin-bottom:20px}
  .hdr h1{font-size:15px;font-weight:bold}.hdr p{font-size:10px;opacity:.7;margin-top:4px}
  .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px}
  .kpi{border:1px solid #e5e7eb;padding:12px;text-align:center}
  .kpi .v{font-size:15px;font-weight:bold;color:#1a1a2e}.kpi .l{font-size:9px;text-transform:uppercase;color:#888;margin-top:4px}
  .sec{font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;margin:16px 0 8px;border-bottom:1px solid #e5e7eb;padding-bottom:4px}
  table{width:100%;border-collapse:collapse}th{background:#f3f4f6;padding:6px 8px;text-align:left;font-size:9px;text-transform:uppercase;border-bottom:2px solid #e5e7eb}
  td{padding:5px 8px;border-bottom:1px solid #f3f4f6}.total td{font-weight:bold;background:#eff6ff}.right{text-align:right}
  @media print{body{padding:14px}}
  </style></head><body>
  <div class="hdr"><h1>RELATÓRIO FINANCEIRO — ${acc.code}</h1>
  <p>${acc.title} · Gerado em ${format(new Date(), "dd/MM/yyyy 'às' HH:mm")}</p></div>
  <div class="kpis">
    <div class="kpi"><div class="v">${fmt(total)}</div><div class="l">Total Declarado</div></div>
    <div class="kpi"><div class="v">${lines.length}</div><div class="l">Documentos</div></div>
    <div class="kpi"><div class="v">${fmtDate(acc.startDate)}</div><div class="l">Início</div></div>
    <div class="kpi"><div class="v">${acc.status}</div><div class="l">Status</div></div>
  </div>
  <div class="sec">Detalhamento de Despesas</div>
  <table>
    <thead><tr><th>#</th><th>Fornecedor</th><th>Nº Doc.</th><th>Emissão</th><th class="right">Valor</th></tr></thead>
    <tbody>${rows}<tr class="total"><td colspan="4">TOTAL</td><td class="right">${fmt(total)}</td></tr></tbody>
  </table>
  </body></html>`
}

// ─── Generate Dialog ──────────────────────────────────────────────────────────

function GenerateDialog({
  template,
  onClose,
}: {
  template: Template
  onClose: () => void
}) {
  const [step, setStep] = useState<1 | 2>(1)
  const [selectedId, setSelectedId] = useState("")
  const [extra, setExtra] = useState<Record<string, string>>({})

  const { data: accountabilities = [], isLoading: loadingList } = useAccountabilitiesQuery()

  const selectedAcc = accountabilities.find((a) => a.id === selectedId)

  const needsLines =
    template.id === "bordero" || template.id === "relatorio-financeiro"

  const { data: reportLines = [], isLoading: loadingLines } = useQuery({
    queryKey: ["report-details", selectedId],
    queryFn: () => AccountabilityService.getReportDetails(selectedId),
    enabled: !!selectedId && needsLines,
  })

  const hasExtraFields = (template.extraFields?.length ?? 0) > 0

  function handleGenerate() {
    if (!selectedAcc) return
    let html = ""
    if (template.id === "bordero") html = genBordero(selectedAcc, reportLines)
    else if (template.id === "termo-aprovacao") html = genTermoAprovacao(selectedAcc, extra)
    else if (template.id === "declaracao") html = genDeclaracao(selectedAcc, extra)
    else html = genRelatorioFinanceiro(selectedAcc, reportLines)
    printWindow(html)
  }

  const canProceed = step === 1 ? !!selectedId : true
  const isLoading = loadingLines && needsLines && !!selectedId

  const Icon = template.icon

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon className={cn("size-5", template.iconClass)} />
            {template.title}
          </DialogTitle>
          <DialogDescription>{template.description}</DialogDescription>
        </DialogHeader>

        {/* Step indicator */}
        {hasExtraFields && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className={cn("flex items-center gap-1", step === 1 && "text-foreground font-medium")}>
              <span className={cn("size-5 rounded-full flex items-center justify-center text-[10px] font-bold border",
                step === 1 ? "bg-primary text-primary-foreground border-primary" : "border-muted-foreground/30")}>
                {step > 1 ? <CheckCircle2 className="size-3" /> : "1"}
              </span>
              Prestação
            </div>
            <div className="h-px flex-1 bg-border" />
            <div className={cn("flex items-center gap-1", step === 2 && "text-foreground font-medium")}>
              <span className={cn("size-5 rounded-full flex items-center justify-center text-[10px] font-bold border",
                step === 2 ? "bg-primary text-primary-foreground border-primary" : "border-muted-foreground/30")}>
                2
              </span>
              Detalhes
            </div>
          </div>
        )}

        <Separator />

        {/* Step 1 — Select accountability */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Prestação de contas</Label>
              <Select value={selectedId} onValueChange={setSelectedId} disabled={loadingList}>
                <SelectTrigger>
                  <SelectValue placeholder={loadingList ? "Carregando..." : "Selecione uma prestação"} />
                </SelectTrigger>
                <SelectContent>
                  {accountabilities.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      <span className="font-mono text-xs text-muted-foreground mr-2">{a.code}</span>
                      {a.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedAcc && (
              <div className="rounded-md border bg-muted/30 p-3 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Responsável</span>
                  <span className="font-medium">{selectedAcc.username}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Período</span>
                  <span>{fmtDate(selectedAcc.startDate)} → {fmtDate(selectedAcc.endDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="outline" className="text-xs">{selectedAcc.status}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Valor total</span>
                  <span className="font-semibold">{fmt(selectedAcc.totalAmount ?? 0)}</span>
                </div>
                {needsLines && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Documentos</span>
                    {loadingLines
                      ? <Loader2 className="size-3 animate-spin" />
                      : <span>{reportLines.length} itens</span>}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 2 — Extra fields */}
        {step === 2 && template.extraFields && (
          <div className="space-y-3">
            {template.extraFields.map((field) => (
              <div key={field.key} className="space-y-1.5">
                <Label>{field.label}</Label>
                <Input
                  placeholder={field.placeholder}
                  value={extra[field.key] ?? ""}
                  onChange={(e) => setExtra((p) => ({ ...p, [field.key]: e.target.value }))}
                />
              </div>
            ))}
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Info className="size-3" />
              Campos opcionais. Deixe em branco para aparecer como linha de assinatura.
            </p>
          </div>
        )}

        <DialogFooter className="gap-2">
          {step === 2 && (
            <Button variant="outline" onClick={() => setStep(1)}>
              Voltar
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          {hasExtraFields && step === 1 ? (
            <Button disabled={!canProceed} onClick={() => setStep(2)}>
              Próximo <ArrowRight className="size-4 ml-1" />
            </Button>
          ) : (
            <Button
              onClick={handleGenerate}
              disabled={!selectedId || isLoading}
              className="gap-2"
            >
              {isLoading ? <Loader2 className="size-4 animate-spin" /> : <Printer className="size-4" />}
              Gerar e Imprimir
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DocumentsPage() {
  const [active, setActive] = useState<Template | null>(null)

  const { data: accountabilities = [], isLoading } = useAccountabilitiesQuery()

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Documentos Formais</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Gere documentos oficiais a partir das suas prestações de contas — prontos para impressão ou PDF.
        </p>
      </div>

      {/* Info banner */}
      <div className="rounded-lg border bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800 p-4 flex gap-3 text-sm text-blue-800 dark:text-blue-300">
        <Info className="size-4 mt-0.5 shrink-0" />
        <div>
          <p className="font-medium">Como funciona</p>
          <p className="text-blue-700/80 dark:text-blue-400/80 mt-0.5">
            Selecione o tipo de documento, escolha a prestação de contas e preencha os campos
            necessários. O documento será aberto em uma nova aba para impressão ou salvamento em PDF.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Templates disponíveis", value: TEMPLATES.length },
          {
            label: "Prestações ativas",
            value: isLoading ? "—" : accountabilities.filter((a) => !["CANCELLED", "REJECTED"].includes(a.status)).length,
          },
          {
            label: "Aprovadas",
            value: isLoading ? "—" : accountabilities.filter((a) => a.status === "APPROVED").length,
          },
          {
            label: "Total em prestações",
            value: isLoading ? "—" : fmt(accountabilities.reduce((s, a) => s + (a.totalAmount ?? 0), 0)),
          },
        ].map((s) => (
          <Card key={s.label} className="py-3">
            <CardContent className="px-4">
              {isLoading ? (
                <Skeleton className="h-7 w-20 mb-1" />
              ) : (
                <p className="text-2xl font-bold">{s.value}</p>
              )}
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Template grid */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Modelos de documentos
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
          {TEMPLATES.map((tpl) => {
            const Icon = tpl.icon
            return (
              <Card
                key={tpl.id}
                className="group hover:shadow-md transition-shadow cursor-pointer border-border/60 hover:border-border"
                onClick={() => setActive(tpl)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className={cn("p-2 rounded-lg bg-muted group-hover:scale-105 transition-transform")}>
                      <Icon className={cn("size-5", tpl.iconClass)} />
                    </div>
                    <Badge className={cn("text-xs font-medium border-0", tpl.badgeClass)}>
                      {tpl.badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-base mt-2">{tpl.title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription className="text-xs leading-relaxed">
                    {tpl.description}
                  </CardDescription>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full mt-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                    onClick={(e) => { e.stopPropagation(); setActive(tpl) }}
                  >
                    <Printer className="size-3.5 mr-1.5" />
                    Gerar documento
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Recent accountabilities quick table */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Prestações recentes
        </h2>
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : accountabilities.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                Nenhuma prestação encontrada.
              </div>
            ) : (
              <div className="divide-y">
                {accountabilities.slice(0, 6).map((acc) => (
                  <div
                    key={acc.id}
                    className="flex items-center justify-between px-4 py-3 hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs text-muted-foreground shrink-0">{acc.code}</span>
                      <span className="text-sm font-medium truncate">{acc.title}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge variant="outline" className="text-xs hidden sm:flex">{acc.status}</Badge>
                      <span className="text-sm font-semibold tabular-nums">{fmt(acc.totalAmount ?? 0)}</span>
                      <div className="flex gap-1">
                        {TEMPLATES.map((tpl) => {
                          const Icon = tpl.icon
                          return (
                            <Button
                              key={tpl.id}
                              variant="ghost"
                              size="icon"
                              className="size-7"
                              title={tpl.title}
                              onClick={() => setActive(tpl)}
                            >
                              <Icon className={cn("size-3.5", tpl.iconClass)} />
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Dialog */}
      {active && <GenerateDialog template={active} onClose={() => setActive(null)} />}
    </div>
  )
}
