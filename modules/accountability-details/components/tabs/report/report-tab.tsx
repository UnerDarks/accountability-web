"use client"

import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { AccountabilityReportDetailsModel, LinkedDocumentSummary } from "@/modules/accountability-details/model/AccountabilityReportDetailsModel"
import { AlertTriangle, ChevronDown, ChevronRight, FileSpreadsheet, FileText, Receipt, Search } from "lucide-react"
import { useState } from "react"

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(iso: string | null): string {
  if (!iso) return "—"
  const [y, m, d] = iso.split("-")
  return `${d}/${m}/${y}`
}

function formatCurrency(value: number | null): string {
  if (value == null) return "—"
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)
}

function statusBadgeClass(reconciliationStatus: string | null, excelStatus: string | null): {
  label: string
  className: string
} {
  if (reconciliationStatus === "Conciliado") {
    return { label: "Conciliado", className: "border-green-200 bg-green-50 text-green-700" }
  }
  if (!excelStatus) return { label: "—", className: "border-border bg-muted text-muted-foreground" }
  const s = excelStatus.toLowerCase()
  if (s.includes("aprovad")) return { label: excelStatus, className: "border-green-200 bg-green-50 text-green-700" }
  if (s.includes("pendente") || s.includes("aberto")) return { label: excelStatus, className: "border-amber-200 bg-amber-50 text-amber-700" }
  if (s.includes("rejeit") || s.includes("cancel")) return { label: excelStatus, className: "border-red-200 bg-red-50 text-red-600" }
  if (s.includes("process") || s.includes("análise") || s.includes("analise")) return { label: excelStatus, className: "border-blue-200 bg-blue-50 text-blue-700" }
  return { label: excelStatus, className: "border-border bg-muted text-muted-foreground" }
}

function docTypeIcon(type: string) {
  if (type === "NOTA_FISCAL") return <FileText className="h-3.5 w-3.5 text-blue-500 shrink-0" />
  if (type === "RECEIPT") return <Receipt className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
  return <FileText className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
}

function docTypeLabel(type: string) {
  if (type === "NOTA_FISCAL") return "NF"
  if (type === "RECEIPT") return "Comprovante"
  return type
}

// ---------------------------------------------------------------------------
// Linked documents sub-row
// ---------------------------------------------------------------------------

function LinkedDocumentsList({ docs }: { docs: LinkedDocumentSummary[] }) {
  if (docs.length === 0) return null
  return (
    <tr>
      <td colSpan={6} className="bg-muted/20 px-6 pb-3 pt-1">
        <div className="flex flex-col gap-1">
          {docs.map((doc) => (
            <div key={doc.id} className="flex items-center gap-2 text-xs text-muted-foreground">
              {docTypeIcon(doc.documentType)}
              <span className="font-medium text-foreground truncate max-w-[240px]" title={doc.fileName}>
                {doc.fileName}
              </span>
              <span className="text-muted-foreground/60">·</span>
              <span className="text-[10px] text-muted-foreground">{docTypeLabel(doc.documentType)}</span>
              {doc.documentNumber && (
                <>
                  <span className="text-muted-foreground/60">·</span>
                  <span className="font-mono text-[10px]">#{doc.documentNumber}</span>
                </>
              )}
              {doc.amount != null && (
                <>
                  <span className="text-muted-foreground/60">·</span>
                  <span className="text-[10px] font-medium">{formatCurrency(doc.amount)}</span>
                </>
              )}
            </div>
          ))}
        </div>
      </td>
    </tr>
  )
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface ReportTabProps {
  data: AccountabilityReportDetailsModel[] | undefined
  isLoading: boolean
  isError: boolean
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ReportTab({ data, isLoading, isError }: ReportTabProps) {
  const [search, setSearch] = useState("")
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())

  const rows = data ?? []
  const filtered = search.trim()
    ? rows.filter((r) =>
        [r.supplierName, r.documentNumber, r.excelStatus, r.reconciliationStatus]
          .some((v) => v?.toLowerCase().includes(search.toLowerCase()))
      )
    : rows

  function toggleRow(id: string) {
    setExpandedRows((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="flex flex-col divide-y divide-border">
          {[1, 2, 3, 4, 5].map((k) => (
            <div key={k} className="flex items-center gap-4 px-4 py-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="ml-auto h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ── Error ─────────────────────────────────────────────────────────────────
  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <AlertTriangle size={32} className="mb-2 text-red-400" />
        <p className="text-sm font-medium text-foreground">Erro ao carregar relatório</p>
        <p className="text-xs text-muted-foreground">Tente recarregar a página.</p>
      </div>
    )
  }

  // ── Empty ─────────────────────────────────────────────────────────────────
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <FileSpreadsheet size={22} className="text-muted-foreground" />
        </div>
        <p className="text-sm font-medium text-foreground">Nenhum relatório importado</p>
        <p className="text-xs text-muted-foreground">
          Importe um relatório Excel para visualizar as linhas aqui.
        </p>
      </div>
    )
  }

  // ── Table ─────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por fornecedor, nº documento ou status…"
            className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <span className="shrink-0 text-xs text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? "linha" : "linhas"}
          {search && ` de ${rows.length}`}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="w-8 px-3 py-3" />
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Nº Documento
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Fornecedor
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Emissão
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Valor Líquido
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    Nenhuma linha encontrada para &quot;{search}&quot;.
                  </td>
                </tr>
              ) : (
                filtered.flatMap((row) => {
                  const { label, className } = statusBadgeClass(row.reconciliationStatus, row.excelStatus)
                  const isExpanded = expandedRows.has(row.id)
                  const hasLinked = row.linkedDocuments.length > 0
                  return [
                    <tr
                      key={row.id}
                      onClick={() => hasLinked && toggleRow(row.id)}
                      className={cn(
                        "group transition-colors",
                        hasLinked ? "cursor-pointer hover:bg-muted/40" : "hover:bg-muted/30",
                        isExpanded && "bg-muted/20",
                      )}
                    >
                      <td className="w-8 px-3 py-3 text-muted-foreground">
                        {hasLinked ? (
                          isExpanded
                            ? <ChevronDown className="h-3.5 w-3.5" />
                            : <ChevronRight className="h-3.5 w-3.5" />
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs font-medium text-foreground">
                          {row.documentNumber ?? "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="max-w-[200px] truncate text-sm text-foreground">
                          {row.supplierName ?? "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatDate(row.emissionDate)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-foreground">
                        {formatCurrency(row.netEmissionValue)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant="outline" className={cn("text-[11px] font-medium", className)}>
                          {label}
                        </Badge>
                      </td>
                    </tr>,
                    isExpanded && hasLinked
                      ? <LinkedDocumentsList key={`${row.id}-docs`} docs={row.linkedDocuments} />
                      : null,
                  ]
                })
              )}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <div className="flex items-center justify-between border-t border-border bg-muted/20 px-4 py-2">
            <span className="text-xs text-muted-foreground">
              Total de {filtered.length} {filtered.length === 1 ? "registro" : "registros"}
            </span>
            <span className="text-xs font-medium text-foreground">
              {formatCurrency(filtered.reduce((sum, r) => sum + (r.netEmissionValue ?? 0), 0))}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
