"use client"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { AccountabilityReportDetailsModel, LinkedDocumentSummary } from "@/modules/accountability-details/model/AccountabilityReportDetailsModel"
import { ChevronDown, ChevronRight, FileText, Receipt } from "lucide-react"
import { useState } from "react"
import { useDebounce } from "@/hooks/use-debounce"

function fmt(v: number | null | undefined) {
  if (v == null) return "—"
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v)
}

function fmtDate(iso: string | null | undefined) {
  if (!iso) return "—"
  const [y, m, d] = iso.split("-")
  return `${d}/${m}/${y}`
}

function statusClass(reconciliationStatus: string | null, excelStatus: string | null) {
  if (reconciliationStatus === "Conciliado") return "border-green-200 bg-green-50 text-green-700"
  if (!excelStatus) return "border-border text-muted-foreground"
  const l = excelStatus.toLowerCase()
  if (l.includes("aprovad")) return "border-green-200 bg-green-50 text-green-700"
  if (l.includes("pendente") || l.includes("aberto")) return "border-amber-200 bg-amber-50 text-amber-700"
  if (l.includes("rejeit")) return "border-red-200 bg-red-50 text-red-600"
  return "border-border bg-muted text-muted-foreground"
}

function statusLabel(reconciliationStatus: string | null, excelStatus: string | null) {
  if (reconciliationStatus === "Conciliado") return "Conciliado"
  return excelStatus ?? "—"
}

function docTypeIcon(type: string) {
  if (type === "NOTA_FISCAL") return <FileText className="h-3.5 w-3.5 text-blue-500 shrink-0" />
  if (type === "RECEIPT") return <Receipt className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
  return <FileText className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
}

function LinkedDocumentsList({ docs }: { docs: LinkedDocumentSummary[] }) {
  return (
    <tr>
      <td colSpan={6} className="bg-muted/20 px-6 pb-3 pt-1">
        <div className="flex flex-col gap-1">
          {docs.map((doc) => (
            <div key={doc.id} className="flex items-center gap-2 text-xs">
              {docTypeIcon(doc.documentType)}
              <span className="font-medium text-foreground truncate max-w-[220px]" title={doc.fileName}>
                {doc.fileName}
              </span>
              {doc.documentNumber && (
                <>
                  <span className="text-muted-foreground/50">·</span>
                  <span className="font-mono text-[10px] text-muted-foreground">#{doc.documentNumber}</span>
                </>
              )}
              {doc.amount != null && (
                <>
                  <span className="text-muted-foreground/50">·</span>
                  <span className="text-[10px] font-medium text-foreground">{fmt(doc.amount)}</span>
                </>
              )}
            </div>
          ))}
        </div>
      </td>
    </tr>
  )
}

interface ReportTabProps {
  data: AccountabilityReportDetailsModel[] | undefined
  isLoading: boolean
}

export function ReportTab({ data, isLoading }: ReportTabProps) {
  const [searchInput, setSearchInput] = useState("")
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
  const search = useDebounce(searchInput, 250)
  const rows = data ?? []

  const filtered = search
    ? rows.filter(r =>
        r.documentNumber?.toLowerCase().includes(search.toLowerCase()) ||
        r.supplierName?.toLowerCase().includes(search.toLowerCase()) ||
        r.reconciliationStatus?.toLowerCase().includes(search.toLowerCase()),
      )
    : rows

  const total = filtered.reduce((s, r) => s + (r.netEmissionValue ?? 0), 0)

  function toggleRow(id: string) {
    setExpandedRows((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <FileText size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Filtrar por fornecedor ou nº documento…"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            className="h-8 pl-8 text-sm"
          />
        </div>
        <span className="shrink-0 text-xs text-muted-foreground">{filtered.length} linhas</span>
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="w-8 px-2 py-2.5" />
                {["Nº Documento", "Fornecedor", "Emissão", "Realização", "Valor Líquido", "Status"].map(h => (
                  <th key={h} className="px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <td key={j} className="px-3 py-2.5"><Skeleton className="h-4 w-full" /></td>
                      ))}
                    </tr>
                  ))
                : filtered.length === 0
                ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-sm text-muted-foreground">
                      {search ? `Nenhum resultado para "${search}"` : "Relatório não importado"}
                    </td>
                  </tr>
                )
                : filtered.flatMap(row => {
                  const hasLinked = row.linkedDocuments.length > 0
                  const isExpanded = expandedRows.has(row.id)
                  const cls = statusClass(row.reconciliationStatus, row.excelStatus)
                  const lbl = statusLabel(row.reconciliationStatus, row.excelStatus)
                  return [
                    <tr
                      key={row.id}
                      onClick={() => hasLinked && toggleRow(row.id)}
                      className={cn(
                        "transition-colors",
                        hasLinked ? "cursor-pointer hover:bg-muted/40" : "hover:bg-muted/30",
                        isExpanded && "bg-muted/20",
                      )}
                    >
                      <td className="w-8 px-2 py-2.5 text-muted-foreground">
                        {hasLinked ? (
                          isExpanded
                            ? <ChevronDown className="h-3.5 w-3.5" />
                            : <ChevronRight className="h-3.5 w-3.5" />
                        ) : null}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs font-medium text-foreground whitespace-nowrap">
                        {row.documentNumber ?? "—"}
                      </td>
                      <td className="max-w-[200px] px-3 py-2.5">
                        <span className="block truncate text-xs" title={row.supplierName ?? undefined}>
                          {row.supplierName ?? "—"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-muted-foreground whitespace-nowrap">
                        {fmtDate(row.emissionDate)}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-muted-foreground whitespace-nowrap">
                        {fmtDate(row.realizationDate)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-xs font-semibold text-foreground whitespace-nowrap tabular-nums">
                        {fmt(row.netEmissionValue)}
                      </td>
                      <td className="px-3 py-2.5">
                        {lbl !== "—" && (
                          <Badge variant="outline" className={cn("text-[10px]", cls)}>
                            {lbl}
                          </Badge>
                        )}
                      </td>
                    </tr>,
                    isExpanded && hasLinked
                      ? <LinkedDocumentsList key={`${row.id}-docs`} docs={row.linkedDocuments} />
                      : null,
                  ]
                })
              }
            </tbody>
          </table>
        </div>
        {filtered.length > 0 && (
          <div className="flex items-center justify-between border-t border-border bg-muted/20 px-4 py-2">
            <span className="text-xs text-muted-foreground">{filtered.length} registros</span>
            <span className="text-xs font-semibold text-foreground">{fmt(total)}</span>
          </div>
        )}
      </div>
    </div>
  )
}
