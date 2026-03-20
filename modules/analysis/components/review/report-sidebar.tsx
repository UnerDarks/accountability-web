"use client"

import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { AccountabilityReportDetailsModel } from "@/modules/accountability-details/model/AccountabilityReportDetailsModel"
import { FileSpreadsheet } from "lucide-react"

function formatCurrency(v: number | null) {
  if (v == null) return "—"
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v)
}

function formatDate(iso: string | null) {
  if (!iso) return "—"
  const [y, m, d] = iso.split("-")
  return `${d}/${m}/${y}`
}

function statusClass(status: string | null) {
  if (!status) return "border-border text-muted-foreground"
  const s = status.toLowerCase()
  if (s.includes("aprovad")) return "border-green-200 bg-green-50 text-green-700"
  if (s.includes("pendente") || s.includes("aberto")) return "border-amber-200 bg-amber-50 text-amber-700"
  if (s.includes("rejeit")) return "border-red-200 bg-red-50 text-red-600"
  return "border-border bg-muted text-muted-foreground"
}

interface Props {
  data: AccountabilityReportDetailsModel[] | undefined
  isLoading: boolean
}

export function ReportSidebar({ data, isLoading }: Props) {
  const rows = data ?? []
  const total = rows.reduce((s, r) => s + (r.netEmissionValue ?? 0), 0)

  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-card">
      <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
        <FileSpreadsheet size={14} className="text-muted-foreground" />
        <span className="text-xs font-semibold text-foreground">Relatório Importado</span>
        {!isLoading && (
          <span className="ml-auto text-[10px] text-muted-foreground">{rows.length} linhas</span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-2 p-3">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center px-3">
            <p className="text-xs text-muted-foreground">Nenhum relatório importado</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {rows.map(row => (
              <div key={row.id} className="px-3 py-2.5 hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-mono font-medium text-foreground">
                      {row.documentNumber ?? "—"}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                      {row.supplierName ?? "—"}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {formatDate(row.emissionDate)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[11px] font-semibold text-foreground">
                      {formatCurrency(row.netEmissionValue)}
                    </p>
                    {row.excelStatus && (
                      <Badge variant="outline" className={cn("mt-1 text-[9px]", statusClass(row.excelStatus))}>
                        {row.excelStatus}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {rows.length > 0 && (
        <div className="border-t border-border px-3 py-2 flex justify-between items-center">
          <span className="text-[10px] text-muted-foreground">Total</span>
          <span className="text-xs font-semibold text-foreground">{formatCurrency(total)}</span>
        </div>
      )}
    </div>
  )
}
