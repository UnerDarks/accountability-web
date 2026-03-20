"use client"

import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { AccountabilityReportDetailsModel } from "@/modules/accountability-details/model/AccountabilityReportDetailsModel"
import { AlertTriangle, FileSpreadsheet, Search } from "lucide-react"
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
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

function normalizeStatus(status: string | null): {
  label: string
  className: string
} {
  if (!status) return { label: "—", className: "border-border bg-muted text-muted-foreground" }
  const s = status.toLowerCase()
  if (s.includes("aprovad")) return { label: status, className: "border-green-200 bg-green-50 text-green-700" }
  if (s.includes("pendente") || s.includes("aberto")) return { label: status, className: "border-amber-200 bg-amber-50 text-amber-700" }
  if (s.includes("rejeit") || s.includes("cancel")) return { label: status, className: "border-red-200 bg-red-50 text-red-600" }
  if (s.includes("process") || s.includes("análise") || s.includes("analise")) return { label: status, className: "border-blue-200 bg-blue-50 text-blue-700" }
  return { label: status, className: "border-border bg-muted text-muted-foreground" }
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

  const rows = data ?? []
  const filtered = search.trim()
    ? rows.filter((r) =>
        [r.supplierName, r.documentNumber, r.excelStatus]
          .some((v) => v?.toLowerCase().includes(search.toLowerCase()))
      )
    : rows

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

  // ── Empty (no report imported) ─────────────────────────────────────────────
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

      {/* Search + summary */}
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

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Nº Documento
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Fornecedor
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Emissão
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Realização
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
                    Nenhuma linha encontrada para "{search}".
                  </td>
                </tr>
              ) : (
                filtered.map((row) => {
                  const { label, className } = normalizeStatus(row.excelStatus)
                  return (
                    <tr
                      key={row.id}
                      className="group transition-colors hover:bg-muted/30"
                    >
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
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatDate(row.realizationDate)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-foreground">
                        {formatCurrency(row.netEmissionValue)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge
                          variant="outline"
                          className={cn("text-[11px] font-medium", className)}
                        >
                          {label}
                        </Badge>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {filtered.length > 0 && (
          <div className="flex items-center justify-between border-t border-border bg-muted/20 px-4 py-2">
            <span className="text-xs text-muted-foreground">
              Total de {filtered.length} {filtered.length === 1 ? "registro" : "registros"}
            </span>
            <span className="text-xs font-medium text-foreground">
              {formatCurrency(
                filtered.reduce((sum, r) => sum + (r.netEmissionValue ?? 0), 0)
              )}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
