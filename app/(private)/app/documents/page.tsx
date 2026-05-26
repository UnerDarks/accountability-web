"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAccountabilitiesQuery } from "@/modules/accountability/hooks/queries/use-accountabilities-query"
import { AccountabilityService } from "@/modules/accountability-details/services/accountability.service"
import { AccountabilityModel } from "@/modules/accountability/model/AccountabilityModel"
import { AccountabilityReportDetailsModel } from "@/modules/accountability-details/model/AccountabilityReportDetailsModel"
import { useQuery } from "@tanstack/react-query"
import { AccountabilityPicker } from "@/modules/documents/components/accountability-picker"
import { OnboardingModal } from "@/modules/documents/components/onboarding-modal"
import { TemplateCreatorWizard } from "@/modules/documents/components/template-creator-wizard"
import { useCustomTemplates, CustomTemplate } from "@/modules/documents/hooks/use-custom-templates"
import { renderTemplate, wrapInPrintPage } from "@/modules/documents/utils/template-renderer"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import {
  FileText, FileCheck, FileSpreadsheet, BarChart3, Receipt, MapPin,
  Printer, Info, Loader2, ArrowRight, CheckCircle2,
  Plus, Wand2, Trash2, Pencil, Copy, MoreVertical,
  HelpCircle, Sparkles, Download, Upload,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

// ─── Types ────────────────────────────────────────────────────────────────────

type SystemTemplateId =
  | "bordero"
  | "termo-aprovacao"
  | "declaracao"
  | "relatorio-financeiro"
  | "recibo"
  | "comprovante-viagem"

type ExtraField = { key: string; label: string; placeholder?: string }

type SystemTemplate = {
  id: SystemTemplateId
  title: string
  description: string
  icon: React.ElementType
  badge: string
  badgeClass: string
  iconClass: string
  extraFields?: ExtraField[]
}

// ─── System templates ─────────────────────────────────────────────────────────

const SYSTEM_TEMPLATES: SystemTemplate[] = [
  {
    id: "bordero",
    title: "Borderô",
    description: "Listagem de todas as despesas, fornecedores e valores — pronto para arquivo físico.",
    icon: FileSpreadsheet,
    badge: "Financeiro",
    badgeClass: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    iconClass: "text-blue-600",
  },
  {
    id: "termo-aprovacao",
    title: "Termo de Aprovação",
    description: "Documento formal de aprovação com responsável, cargo e campos de assinatura.",
    icon: FileCheck,
    badge: "Assinatura",
    badgeClass: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    iconClass: "text-green-600",
    extraFields: [
      { key: "approverName",  label: "Nome do Aprovador",    placeholder: "Ex: João Silva" },
      { key: "approverRole",  label: "Cargo do Aprovador",   placeholder: "Ex: Diretor Financeiro" },
      { key: "submitterRole", label: "Cargo do Solicitante", placeholder: "Ex: Analista de RH" },
    ],
  },
  {
    id: "declaracao",
    title: "Declaração de Prestação",
    description: "Declaração formal de entrega e completude com assinatura do responsável.",
    icon: FileText,
    badge: "Declaração",
    badgeClass: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    iconClass: "text-purple-600",
    extraFields: [
      { key: "submitterRole", label: "Cargo do Declarante", placeholder: "Ex: Coordenador" },
      { key: "department",    label: "Departamento",         placeholder: "Ex: Financeiro" },
    ],
  },
  {
    id: "relatorio-financeiro",
    title: "Relatório Financeiro",
    description: "Consolidado executivo com KPIs, total declarado e listagem de despesas.",
    icon: BarChart3,
    badge: "Relatório",
    badgeClass: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    iconClass: "text-orange-600",
  },
  {
    id: "recibo",
    title: "Recibo de Pagamento",
    description: "Comprovante simples de recebimento de valores com assinatura do recebedor.",
    icon: Receipt,
    badge: "Recibo",
    badgeClass: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
    iconClass: "text-teal-600",
    extraFields: [
      { key: "receiverName", label: "Nome do Recebedor",  placeholder: "Ex: Maria Souza" },
      { key: "receiverRole", label: "Cargo do Recebedor", placeholder: "Ex: Tesoureiro" },
      { key: "payerName",    label: "Nome do Pagador",    placeholder: "Ex: Empresa XYZ" },
    ],
  },
  {
    id: "comprovante-viagem",
    title: "Comprovante de Viagem",
    description: "Relatório de despesas de viagem com destino, período e discriminação de gastos.",
    icon: MapPin,
    badge: "Viagem",
    badgeClass: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    iconClass: "text-amber-600",
    extraFields: [
      { key: "destination",  label: "Destino",           placeholder: "Ex: São Paulo — SP" },
      { key: "purpose",      label: "Objetivo da viagem", placeholder: "Ex: Reunião com cliente" },
      { key: "transport",    label: "Transporte",         placeholder: "Ex: Aéreo" },
    ],
  },
]

// ─── Formatters ───────────────────────────────────────────────────────────────

const fmt  = (v: number) => (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
const fmtD = (v: string | number | null | undefined) => {
  if (!v) return "—"
  try { return format(new Date(v as any), "dd/MM/yyyy") } catch { return "—" }
}

function printHtml(html: string) {
  const w = window.open("", "_blank", "width=940,height=720")
  if (!w) { toast.error("Habilite pop-ups para gerar o documento."); return }
  w.document.write(html)
  w.document.close()
  w.focus()
  setTimeout(() => w.print(), 500)
}

// ─── HTML generators ──────────────────────────────────────────────────────────

function genBordero(acc: AccountabilityModel, lines: AccountabilityReportDetailsModel[]): string {
  const total = lines.reduce((s, l) => s + (l.netEmissionValue ?? 0), 0)
  const rows  = lines.map((l, i) => `<tr>
    <td>${i + 1}</td><td>${l.supplierName ?? "—"}</td><td>${l.documentNumber ?? "—"}</td>
    <td>${fmtD(l.emissionDate)}</td><td>${fmtD(l.realizationDate)}</td>
    <td class="r">${fmt(l.netEmissionValue ?? 0)}</td></tr>`).join("")
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Borderô ${acc.code}</title>
  <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;font-size:11px;color:#111;padding:30px}
  .hdr{text-align:center;border-bottom:2px solid #111;padding-bottom:12px;margin-bottom:20px}
  .hdr h1{font-size:17px;font-weight:bold;letter-spacing:2px}.hdr p{font-size:10px;color:#666;margin-top:4px}
  .meta{display:grid;grid-template-columns:1fr 1fr;gap:8px 24px;border:1px solid #ddd;padding:12px;margin-bottom:20px;background:#fafafa}
  .meta label{font-size:9px;text-transform:uppercase;color:#888;display:block}.meta span{font-weight:600}
  table{width:100%;border-collapse:collapse;margin-bottom:16px}
  thead tr{background:#1a1a2e;color:#fff}th{padding:7px 8px;text-align:left;font-size:10px;text-transform:uppercase}
  tbody tr:nth-child(even){background:#f9f9f9}td{padding:5px 8px;border-bottom:1px solid #eee}
  .tot td{font-weight:bold;background:#eff6ff;border-top:2px solid #1a1a2e}.r{text-align:right}
  .sig{display:grid;grid-template-columns:1fr 1fr;gap:80px;margin-top:50px}
  .sl{border-top:1px solid #333;padding-top:6px;text-align:center;font-size:10px}
  @media print{body{padding:15px}}</style></head><body>
  <div class="hdr"><h1>BORDERÔ DE PRESTAÇÃO DE CONTAS</h1>
  <p>Gerado em ${format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}</p></div>
  <div class="meta">
    <div><label>Código</label><span>${acc.code}</span></div>
    <div><label>Título</label><span>${acc.title}</span></div>
    <div><label>Responsável</label><span>${acc.username}</span></div>
    <div><label>Período</label><span>${fmtD(acc.startDate)} a ${fmtD(acc.endDate)}</span></div>
    <div><label>Tipo</label><span>${acc.type}</span></div>
    <div><label>Status</label><span>${acc.status}</span></div>
  </div>
  <table><thead><tr><th>#</th><th>Fornecedor</th><th>Nº Doc.</th><th>Emissão</th><th>Realização</th><th class="r">Valor Líquido</th></tr></thead>
  <tbody>${rows}<tr class="tot"><td colspan="5">TOTAL GERAL</td><td class="r">${fmt(total)}</td></tr></tbody></table>
  <div class="sig"><div class="sl">${acc.username}<br/>Responsável</div><div class="sl">___________________________<br/>Aprovador</div></div>
  </body></html>`
}

function genTermoAprovacao(acc: AccountabilityModel, ex: Record<string, string>): string {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Termo ${acc.code}</title>
  <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:"Times New Roman",serif;font-size:12px;color:#111;padding:70px;line-height:1.9}
  .hdr{text-align:center;border-bottom:2px solid #111;padding-bottom:16px;margin-bottom:40px}
  .hdr h1{font-size:15px;font-weight:bold;text-transform:uppercase;letter-spacing:3px}
  p{margin-bottom:14px;text-align:justify}.box{border:1px solid #ccc;padding:14px;margin:20px 0;background:#fafafa}
  .box p{margin:4px 0}.stamp{text-align:center;margin:28px 0}
  .stamp span{border:2px solid #1a1a2e;padding:8px 28px;font-size:14px;font-weight:bold;letter-spacing:3px}
  .date{text-align:right;margin-top:36px;font-size:11px}
  .sigs{display:grid;grid-template-columns:1fr 1fr;gap:80px;margin-top:60px;text-align:center}
  .sl{border-top:1px solid #333;margin-bottom:6px}.sn{font-weight:bold}.sr{font-size:10px;color:#666}
  @media print{body{padding:40px}}</style></head><body>
  <div class="hdr"><h1>Termo de Aprovação de Prestação de Contas</h1></div>
  <p>Eu, <strong>${ex.approverName || "___________________"}</strong>, cargo de <strong>${ex.approverRole || "___________________"}</strong>,
  declaro que <strong>APROVO</strong> a prestação de <strong>${acc.username}</strong>${ex.submitterRole ? `, ${ex.submitterRole}` : ""},
  referente ao período de <strong>${fmtD(acc.startDate)}</strong> a <strong>${fmtD(acc.endDate)}</strong>.</p>
  <div class="box"><p><strong>Código:</strong> ${acc.code}</p><p><strong>Título:</strong> ${acc.title}</p>
  <p><strong>Tipo:</strong> ${acc.type}</p><p><strong>Valor:</strong> ${fmt(acc.totalAmount ?? 0)}</p>
  <p><strong>Status:</strong> ${acc.status}</p></div>
  <p>Certifico que a documentação está em conformidade com as normas internas e os valores foram devidamente comprovados.</p>
  <div class="stamp"><span>✓ APROVADO</span></div>
  <div class="date">${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</div>
  <div class="sigs">
    <div><div style="height:56px"></div><div class="sl"></div><div class="sn">${acc.username}</div><div class="sr">${ex.submitterRole || "Responsável"}</div></div>
    <div><div style="height:56px"></div><div class="sl"></div><div class="sn">${ex.approverName || "Aprovador"}</div><div class="sr">${ex.approverRole || "Cargo"}</div></div>
  </div></body></html>`
}

function genDeclaracao(acc: AccountabilityModel, ex: Record<string, string>): string {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Declaração ${acc.code}</title>
  <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:"Times New Roman",serif;font-size:12px;color:#111;padding:70px;line-height:2}
  .hdr{text-align:center;border-bottom:2px solid #111;padding-bottom:16px;margin-bottom:40px}
  .hdr h1{font-size:16px;font-weight:bold;text-transform:uppercase;letter-spacing:2px}
  p{margin-bottom:16px;text-align:justify}.date{text-align:right;margin-top:40px}
  .sig{text-align:center;margin-top:80px}.sl{border-top:1px solid #333;width:280px;margin:0 auto 8px}
  @media print{body{padding:40px}}</style></head><body>
  <div class="hdr"><h1>Declaração de Prestação de Contas</h1></div>
  <p>Eu, <strong>${acc.username}</strong>${ex.submitterRole ? `, ${ex.submitterRole}` : ""}${ex.department ? `, do departamento de <strong>${ex.department}</strong>` : ""},
  formalizo a entrega da prestação <strong>${acc.code}</strong> — <strong>"${acc.title}"</strong>,
  período de <strong>${fmtD(acc.startDate)}</strong> a <strong>${fmtD(acc.endDate)}</strong>, tipo <strong>${acc.type}</strong>.</p>
  <p>Declaro que todos os documentos foram devidamente anexados e as informações são verdadeiras,
  responsabilizando-me pela veracidade dos dados apresentados.</p>
  <p>Por ser expressão da verdade, assino a presente declaração.</p>
  <div class="date">${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</div>
  <div class="sig"><div class="sl"></div><strong>${acc.username}</strong><br/>
  <span style="font-size:10px;color:#666">${ex.submitterRole || "Responsável"}</span></div>
  </body></html>`
}

function genRelatorio(acc: AccountabilityModel, lines: AccountabilityReportDetailsModel[]): string {
  const total = lines.reduce((s, l) => s + (l.netEmissionValue ?? 0), 0)
  const rows  = lines.map((l, i) => `<tr><td>${i + 1}</td><td>${l.supplierName ?? "—"}</td>
    <td>${l.documentNumber ?? "—"}</td><td>${fmtD(l.emissionDate)}</td>
    <td class="r">${fmt(l.netEmissionValue ?? 0)}</td></tr>`).join("")
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Relatório ${acc.code}</title>
  <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;font-size:11px;color:#111;padding:24px}
  .hdr{background:#1a1a2e;color:#fff;padding:18px;margin-bottom:20px}
  .hdr h1{font-size:15px;font-weight:bold}.hdr p{font-size:10px;opacity:.7;margin-top:4px}
  .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px}
  .kpi{border:1px solid #e5e7eb;padding:12px;text-align:center}
  .kpi .v{font-size:15px;font-weight:bold;color:#1a1a2e}.kpi .l{font-size:9px;text-transform:uppercase;color:#888;margin-top:4px}
  .sec{font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;margin:16px 0 8px;border-bottom:1px solid #e5e7eb;padding-bottom:4px}
  table{width:100%;border-collapse:collapse}th{background:#f3f4f6;padding:6px 8px;text-align:left;font-size:9px;text-transform:uppercase;border-bottom:2px solid #e5e7eb}
  td{padding:5px 8px;border-bottom:1px solid #f3f4f6}.tot td{font-weight:bold;background:#eff6ff}.r{text-align:right}
  @media print{body{padding:14px}}</style></head><body>
  <div class="hdr"><h1>RELATÓRIO FINANCEIRO — ${acc.code}</h1>
  <p>${acc.title} · ${format(new Date(), "dd/MM/yyyy 'às' HH:mm")}</p></div>
  <div class="kpis">
    <div class="kpi"><div class="v">${fmt(total)}</div><div class="l">Total</div></div>
    <div class="kpi"><div class="v">${lines.length}</div><div class="l">Documentos</div></div>
    <div class="kpi"><div class="v">${fmtD(acc.startDate)}</div><div class="l">Início</div></div>
    <div class="kpi"><div class="v">${acc.status}</div><div class="l">Status</div></div>
  </div>
  <div class="sec">Despesas</div>
  <table><thead><tr><th>#</th><th>Fornecedor</th><th>Nº Doc.</th><th>Emissão</th><th class="r">Valor</th></tr></thead>
  <tbody>${rows}<tr class="tot"><td colspan="4">TOTAL</td><td class="r">${fmt(total)}</td></tr></tbody></table>
  </body></html>`
}

function genRecibo(acc: AccountabilityModel, ex: Record<string, string>): string {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Recibo ${acc.code}</title>
  <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:"Times New Roman",serif;font-size:12px;color:#111;padding:70px;line-height:1.9}
  .border{border:2px solid #111;padding:40px}
  .hdr{text-align:center;border-bottom:2px solid #111;padding-bottom:16px;margin-bottom:30px}
  .hdr h1{font-size:22px;font-weight:bold;letter-spacing:4px}
  .amount{text-align:center;font-size:26px;font-weight:bold;border:3px double #111;padding:12px 32px;display:inline-block;margin:16px 0}
  .wrap{text-align:center}
  p{margin-bottom:12px;text-align:justify}
  .date{text-align:right;margin-top:32px;font-size:11px}
  .sig{text-align:center;margin-top:64px}.sl{border-top:1px solid #333;width:280px;margin:0 auto 8px}
  @media print{body{padding:30px}}</style></head><body>
  <div class="border">
  <div class="hdr"><h1>RECIBO</h1><p style="font-size:10px;color:#666;margin-top:4px;">Nº ${acc.code}</p></div>
  <div class="wrap"><div class="amount">${fmt(acc.totalAmount ?? 0)}</div></div>
  <p style="margin-top:20px;">Recebi de <strong>${ex.payerName || "___________________"}</strong> a quantia de
  <strong>${fmt(acc.totalAmount ?? 0)}</strong> referente à prestação de contas
  <strong>"${acc.title}"</strong>, período de <strong>${fmtD(acc.startDate)}</strong> a <strong>${fmtD(acc.endDate)}</strong>.</p>
  <p>Para clareza e validade do presente, firmo o presente recibo.</p>
  <div class="date">${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</div>
  <div class="sig"><div class="sl"></div>
  <strong>${ex.receiverName || acc.username}</strong><br/>
  <span style="font-size:10px;color:#666">${ex.receiverRole || "Responsável"}</span></div>
  </div></body></html>`
}

function genComprovanteViagem(acc: AccountabilityModel, lines: AccountabilityReportDetailsModel[], ex: Record<string, string>): string {
  const total = lines.reduce((s, l) => s + (l.netEmissionValue ?? 0), 0)
  const rows  = lines.map((l, i) => `<tr><td>${i + 1}</td><td>${l.supplierName ?? "—"}</td>
    <td>${l.documentNumber ?? "—"}</td><td>${fmtD(l.emissionDate)}</td>
    <td class="r">${fmt(l.netEmissionValue ?? 0)}</td></tr>`).join("")
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Comprovante Viagem ${acc.code}</title>
  <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;font-size:11px;color:#111;padding:28px}
  .hdr{background:#1a1a2e;color:#fff;padding:18px 24px;margin-bottom:20px;border-radius:4px}
  .hdr h1{font-size:14px;font-weight:bold}.hdr p{font-size:10px;opacity:.7;margin-top:3px}
  .meta{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:18px}
  .meta-item{border:1px solid #e5e7eb;padding:10px;background:#fafafa}
  .meta-item label{font-size:9px;text-transform:uppercase;color:#888;display:block;margin-bottom:2px}
  .meta-item span{font-weight:600}
  table{width:100%;border-collapse:collapse;margin-bottom:14px}
  thead tr{background:#f3f4f6}th{padding:6px 8px;text-align:left;font-size:9px;text-transform:uppercase;border-bottom:2px solid #e5e7eb}
  td{padding:5px 8px;border-bottom:1px solid #f3f4f6}.tot td{font-weight:bold;background:#eff6ff}.r{text-align:right}
  .sigs{display:grid;grid-template-columns:1fr 1fr;gap:80px;margin-top:40px;text-align:center}
  .sl{border-top:1px solid #333;padding-top:6px;font-size:10px}
  @media print{body{padding:14px}}</style></head><body>
  <div class="hdr"><h1>COMPROVANTE DE DESPESAS DE VIAGEM</h1>
  <p>${acc.title} · Gerado em ${format(new Date(), "dd/MM/yyyy HH:mm")}</p></div>
  <div class="meta">
    <div class="meta-item"><label>Viajante</label><span>${acc.username}</span></div>
    <div class="meta-item"><label>Destino</label><span>${ex.destination || "—"}</span></div>
    <div class="meta-item"><label>Objetivo</label><span>${ex.purpose || "—"}</span></div>
    <div class="meta-item"><label>Período</label><span>${fmtD(acc.startDate)} → ${fmtD(acc.endDate)}</span></div>
    <div class="meta-item"><label>Transporte</label><span>${ex.transport || "—"}</span></div>
    <div class="meta-item"><label>Total de despesas</label><span>${fmt(total)}</span></div>
  </div>
  <table><thead><tr><th>#</th><th>Fornecedor / Despesa</th><th>Nº Doc.</th><th>Data</th><th class="r">Valor</th></tr></thead>
  <tbody>${rows || "<tr><td colspan='5' style='text-align:center;color:#888;padding:12px'>Nenhuma despesa registrada</td></tr>"}
  <tr class="tot"><td colspan="4">TOTAL</td><td class="r">${fmt(total)}</td></tr></tbody></table>
  <div class="sigs">
    <div class="sl">${acc.username}<br/>Viajante</div>
    <div class="sl">___________________________<br/>Aprovador</div>
  </div></body></html>`
}

// ─── Generate Dialog ──────────────────────────────────────────────────────────

type ActiveTemplate =
  | { kind: "system"; tpl: SystemTemplate }
  | { kind: "custom"; tpl: CustomTemplate }

function GenerateDialog({
  active,
  accountabilities,
  onClose,
}: {
  active: ActiveTemplate
  accountabilities: AccountabilityModel[]
  onClose: () => void
}) {
  const [step, setStep]         = useState<1 | 2>(1)
  const [selected, setSelected] = useState<AccountabilityModel | null>(null)
  const [extra, setExtra]       = useState<Record<string, string>>({})

  const needsLines =
    active.kind === "system" &&
    (active.tpl.id === "bordero" ||
     active.tpl.id === "relatorio-financeiro" ||
     active.tpl.id === "comprovante-viagem")

  const { data: reportLines = [], isLoading: loadingLines } = useQuery({
    queryKey: ["report-details", selected?.id],
    queryFn:  () => AccountabilityService.getReportDetails(selected!.id),
    enabled:  !!selected && needsLines,
  })

  const extraFields =
    active.kind === "system"
      ? (active.tpl.extraFields ?? [])
      : active.tpl.extraFields

  const hasExtra = extraFields.length > 0

  function handleGenerate() {
    if (!selected) return
    let html = ""
    if (active.kind === "system") {
      const id = active.tpl.id
      if      (id === "bordero")              html = genBordero(selected, reportLines)
      else if (id === "termo-aprovacao")      html = genTermoAprovacao(selected, extra)
      else if (id === "declaracao")           html = genDeclaracao(selected, extra)
      else if (id === "relatorio-financeiro") html = genRelatorio(selected, reportLines)
      else if (id === "recibo")               html = genRecibo(selected, extra)
      else                                    html = genComprovanteViagem(selected, reportLines, extra)
    } else {
      const rendered = renderTemplate(active.tpl.content, selected, extra)
      html = wrapInPrintPage(rendered, active.tpl.title)
    }
    printHtml(html)
  }

  const title  = active.tpl.title
  const Icon   = active.kind === "system" ? active.tpl.icon : Wand2
  const iconCl = active.kind === "system" ? active.tpl.iconClass : "text-primary"

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[580px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon className={cn("size-5", iconCl)} />
            {title}
          </DialogTitle>
          <DialogDescription>
            {active.kind === "system" ? active.tpl.description : active.tpl.description}
          </DialogDescription>
        </DialogHeader>

        {hasExtra && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground px-1">
            {[{ label: "Prestação" }, { label: "Detalhes" }].map((s, i) => (
              <div key={s.label} className="flex items-center gap-1">
                {i > 0 && <div className="h-px w-6 bg-border" />}
                <div className={cn("flex items-center gap-1", step === i + 1 && "text-foreground font-medium")}>
                  <span className={cn(
                    "size-5 rounded-full flex items-center justify-center text-[10px] font-bold border",
                    step === i + 1
                      ? "bg-primary text-primary-foreground border-primary"
                      : step > i + 1
                      ? "bg-primary/20 border-primary/30 text-primary"
                      : "border-muted-foreground/30"
                  )}>
                    {step > i + 1 ? <CheckCircle2 className="size-3" /> : i + 1}
                  </span>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        )}

        <Separator />

        <div className="overflow-y-auto flex-1 px-1 py-2">
          {step === 1 && (
            <AccountabilityPicker
              accountabilities={accountabilities}
              selected={selected}
              onSelect={(a) => setSelected((prev) => prev?.id === a.id ? null : a)}
            />
          )}

          {step === 2 && hasExtra && (
            <div className="space-y-3">
              {extraFields.map((field) => (
                <div key={field.key} className="space-y-1.5">
                  <Label>{field.label}</Label>
                  <Input
                    placeholder={field.placeholder}
                    value={extra[field.key] ?? ""}
                    onChange={(e) => setExtra((p) => ({ ...p, [field.key]: e.target.value }))}
                  />
                </div>
              ))}
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <Info className="size-3" />
                Campos opcionais — deixe em branco para aparecer como linha de assinatura.
              </p>
            </div>
          )}
        </div>

        <Separator />
        <DialogFooter className="gap-2">
          {step === 2 && <Button variant="outline" onClick={() => setStep(1)}>Voltar</Button>}
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          {hasExtra && step === 1 ? (
            <Button disabled={!selected} onClick={() => setStep(2)}>
              Próximo <ArrowRight className="size-4 ml-1" />
            </Button>
          ) : (
            <Button
              onClick={handleGenerate}
              disabled={!selected || (needsLines && loadingLines)}
              className="gap-2"
            >
              {needsLines && loadingLines
                ? <Loader2 className="size-4 animate-spin" />
                : <Printer className="size-4" />}
              Gerar e Imprimir
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Template cards ───────────────────────────────────────────────────────────

function SystemTemplateCard({ tpl, onGenerate }: { tpl: SystemTemplate; onGenerate: () => void }) {
  const Icon = tpl.icon
  return (
    <Card
      className="group hover:shadow-md transition-all cursor-pointer border-border/60 hover:border-border"
      onClick={onGenerate}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="p-2 rounded-lg bg-muted group-hover:scale-105 transition-transform">
            <Icon className={cn("size-5", tpl.iconClass)} />
          </div>
          <Badge className={cn("text-xs font-medium border-0 shrink-0", tpl.badgeClass)}>
            {tpl.badge}
          </Badge>
        </div>
        <CardTitle className="text-base mt-2">{tpl.title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <CardDescription className="text-xs leading-relaxed">{tpl.description}</CardDescription>
        <Button
          size="sm" variant="outline"
          className="w-full mt-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
          onClick={(e) => { e.stopPropagation(); onGenerate() }}
        >
          <Printer className="size-3.5 mr-1.5" />
          Gerar documento
        </Button>
      </CardContent>
    </Card>
  )
}

function CustomTemplateCard({
  tpl,
  onGenerate,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  tpl: CustomTemplate
  onGenerate: () => void
  onEdit: () => void
  onDuplicate: () => void
  onDelete: () => void
}) {
  return (
    <Card className="group hover:shadow-md transition-all border-dashed border-border/80 hover:border-border hover:border-solid">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="p-2 rounded-lg bg-muted">
            <Wand2 className="size-5 text-primary" />
          </div>
          <div className="flex items-center gap-1">
            <Badge className={cn("text-xs font-medium border-0", tpl.badgeColor)}>
              {tpl.badge}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-6 opacity-0 group-hover:opacity-100 transition-opacity" />}>
                <MoreVertical className="size-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem className="gap-2" onClick={onEdit}>
                  <Pencil className="size-3.5" /> Editar
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2" onClick={onDuplicate}>
                  <Copy className="size-3.5" /> Duplicar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-2 text-destructive focus:text-destructive"
                  onClick={onDelete}
                >
                  <Trash2 className="size-3.5" /> Excluir
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <CardTitle className="text-base mt-2 flex items-center gap-1.5">
          {tpl.title}
          <Sparkles className="size-3.5 text-muted-foreground" />
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <CardDescription className="text-xs leading-relaxed">
          {tpl.description || "Template personalizado"}
        </CardDescription>
        <Button
          size="sm" variant="outline"
          className="w-full mt-4 gap-1.5"
          onClick={onGenerate}
        >
          <Printer className="size-3.5" /> Gerar documento
        </Button>
      </CardContent>
    </Card>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DocumentsPage() {
  const [active, setActive]           = useState<ActiveTemplate | null>(null)
  const [showOnboarding, setOnboard]  = useState(false)
  const [showCreator, setCreator]     = useState(false)
  const [editTarget, setEditTarget]   = useState<CustomTemplate | null>(null)

  const importInputRef = useRef<HTMLInputElement>(null)

  const { data: accountabilities = [], isLoading } = useAccountabilitiesQuery()
  const {
    templates, add, update, duplicate, remove,
    exportAll, importFromFile,
    hasSeenOnboarding, markOnboardingSeen,
  } = useCustomTemplates()

  useEffect(() => {
    if (!hasSeenOnboarding()) setOnboard(true)
  }, [hasSeenOnboarding])

  function handleCloseOnboarding() {
    markOnboardingSeen()
    setOnboard(false)
  }

  function handleSaveTemplate(data: Omit<CustomTemplate, "id" | "createdAt">) {
    if (editTarget) {
      update(editTarget.id, data)
      toast.success(`Template "${data.title}" atualizado!`)
      setEditTarget(null)
    } else {
      add(data)
      toast.success(`Template "${data.title}" criado com sucesso!`)
    }
  }

  function handleOpenEdit(tpl: CustomTemplate) {
    setEditTarget(tpl)
    setCreator(true)
  }

  function handleDuplicate(id: string) {
    duplicate(id)
    toast.success("Template duplicado!")
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const count = await importFromFile(file)
      toast.success(`${count} template(s) importado(s) com sucesso!`)
    } catch {
      toast.error("Arquivo inválido. Use um JSON exportado pelo sistema.")
    }
    e.target.value = ""
  }

  const approved = accountabilities.filter((a) => a.status === "APPROVED").length
  const totalAmt = accountabilities.reduce((s, a) => s + (a.totalAmount ?? 0), 0)

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Documentos Formais</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Gere documentos oficiais a partir das suas prestações — prontos para impressão ou PDF.
          </p>
        </div>
        <div className="flex gap-2 shrink-0 flex-wrap">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setOnboard(true)}>
            <HelpCircle className="size-4" /> Como usar
          </Button>
          {templates.length > 0 && (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={exportAll}>
              <Download className="size-4" /> Exportar
            </Button>
          )}
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => importInputRef.current?.click()}>
            <Upload className="size-4" /> Importar
          </Button>
          <input
            ref={importInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImport}
          />
          <Button size="sm" className="gap-1.5" onClick={() => { setEditTarget(null); setCreator(true) }}>
            <Plus className="size-4" /> Novo template
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Templates disponíveis",  value: SYSTEM_TEMPLATES.length + templates.length },
          { label: "Templates personalizados", value: templates.length },
          { label: "Prestações aprovadas",   value: isLoading ? "—" : approved },
          { label: "Volume total",           value: isLoading ? "—" : (totalAmt > 0 ? fmt(totalAmt) : "R$ 0,00") },
        ].map((s) => (
          <Card key={s.label} className="py-3">
            <CardContent className="px-4">
              {isLoading && s.label !== "Templates disponíveis" && s.label !== "Templates personalizados" ? (
                <Skeleton className="h-7 w-20 mb-1" />
              ) : (
                <p className="text-2xl font-bold tabular-nums">{s.value}</p>
              )}
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* System templates */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Templates do sistema
          </h2>
          <Badge variant="outline" className="text-xs">{SYSTEM_TEMPLATES.length}</Badge>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {SYSTEM_TEMPLATES.map((tpl) => (
            <SystemTemplateCard
              key={tpl.id}
              tpl={tpl}
              onGenerate={() => setActive({ kind: "system", tpl })}
            />
          ))}
        </div>
      </div>

      {/* Custom templates */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Meus templates
          </h2>
          <Badge variant="outline" className="text-xs">{templates.length}</Badge>
        </div>

        {templates.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 gap-3 text-center">
              <div className="p-3 rounded-full bg-muted">
                <Wand2 className="size-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-sm">Nenhum template personalizado</p>
                <p className="text-muted-foreground text-xs mt-1 max-w-xs">
                  Crie seus próprios templates com layout e campos customizados para qualquer tipo de documento.
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setOnboard(true)}>
                  <HelpCircle className="size-3.5 mr-1.5" /> Ver tutorial
                </Button>
                <Button size="sm" onClick={() => { setEditTarget(null); setCreator(true) }}>
                  <Plus className="size-3.5 mr-1.5" /> Criar template
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {templates.map((tpl) => (
              <CustomTemplateCard
                key={tpl.id}
                tpl={tpl}
                onGenerate={() => setActive({ kind: "custom", tpl })}
                onEdit={() => handleOpenEdit(tpl)}
                onDuplicate={() => handleDuplicate(tpl.id)}
                onDelete={() => { remove(tpl.id); toast.success("Template excluído") }}
              />
            ))}
            <Card
              className="border-dashed hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer flex items-center justify-center min-h-40"
              onClick={() => { setEditTarget(null); setCreator(true) }}
            >
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <Plus className="size-6" />
                <span className="text-sm font-medium">Novo template</span>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Generate dialog */}
      {active && (
        <GenerateDialog
          active={active}
          accountabilities={accountabilities}
          onClose={() => setActive(null)}
        />
      )}

      {/* Onboarding */}
      <OnboardingModal
        open={showOnboarding}
        onClose={handleCloseOnboarding}
        onCreateTemplate={() => { setEditTarget(null); setCreator(true) }}
      />

      {/* Creator / editor wizard */}
      <TemplateCreatorWizard
        open={showCreator}
        onClose={() => { setCreator(false); setEditTarget(null) }}
        onSave={handleSaveTemplate}
        initialData={editTarget}
      />
    </div>
  )
}
