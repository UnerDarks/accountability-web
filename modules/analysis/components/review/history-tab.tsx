"use client"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { ReviewModel } from "@/modules/analysis/model/ReviewModel"
import { Calendar, CheckCircle2, History } from "lucide-react"

function fmtTs(ts: number | null | undefined) {
  if (!ts) return "—"
  return new Date(ts).toLocaleDateString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  })
}

const REVIEW_STATUS_CFG: Record<string, { label: string; className: string; border: string }> = {
  IN_PROGRESS: { label: "Em andamento", className: "border-violet-200 bg-violet-50 text-violet-700", border: "border-violet-500 text-violet-600" },
  COMPLETED:   { label: "Concluída",    className: "border-green-200 bg-green-50 text-green-700",   border: "border-green-500 text-green-600"   },
  RETURNED:    { label: "Devolvida",    className: "border-amber-200 bg-amber-50 text-amber-700",   border: "border-amber-500 text-amber-600"   },
  REJECTED:    { label: "Rejeitada",    className: "border-red-200 bg-red-50 text-red-600",         border: "border-red-500 text-red-600"       },
}

interface HistoryTabProps {
  reviewHistory: ReviewModel[]
}

export function HistoryTab({ reviewHistory }: HistoryTabProps) {
  if (reviewHistory.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <History size={20} className="text-muted-foreground" />
        </div>
        <p className="text-sm font-medium">Nenhum ciclo de revisão</p>
        <p className="text-xs text-muted-foreground">O histórico de análises aparecerá aqui</p>
      </div>
    )
  }

  return (
    <div className="relative max-w-2xl">
      {/* Vertical connector line */}
      <div className="absolute left-[22px] top-7 bottom-7 w-px bg-border" />

      <div className="space-y-4">
        {reviewHistory.map((r, i) => {
          const cfg      = REVIEW_STATUS_CFG[r.status] ?? { label: r.status, className: "", border: "border-muted-foreground text-muted-foreground" }
          const isActive = !r.finishedAt
          const durMs    = r.startedAt && r.finishedAt ? r.finishedAt - r.startedAt : null
          const durH     = durMs ? Math.round(durMs / (1000 * 60 * 60)) : null
          const durMin   = durMs ? Math.round(durMs / (1000 * 60)) : null

          return (
            <div key={r.id} className="relative flex gap-4">
              {/* Step dot */}
              <div className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center">
                <div className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2 bg-background text-[11px] font-bold",
                  cfg.border,
                )}>
                  {i + 1}
                </div>
              </div>

              {/* Card */}
              <div className={cn(
                "flex-1 rounded-xl border p-4 mt-1.5",
                isActive ? "border-violet-200 bg-violet-50/30" : "border-border bg-card",
              )}>
                <div className="mb-2.5 flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className={cn("text-[10px]", cfg.className)}>{cfg.label}</Badge>
                  {isActive && (
                    <span className="animate-pulse rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-600">
                      Em andamento
                    </span>
                  )}
                  <span className="ml-auto text-[11px] text-muted-foreground">Ciclo #{i + 1}</span>
                </div>

                <div className="grid gap-1.5 text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Calendar size={11} />
                    <span>Iniciado: <span className="font-medium text-foreground">{fmtTs(r.startedAt ?? r.createdAt)}</span></span>
                  </div>
                  {r.finishedAt && (
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={11} />
                      <span>Finalizado: <span className="font-medium text-foreground">{fmtTs(r.finishedAt)}</span></span>
                    </div>
                  )}
                  {durMs !== null && (
                    <div className="flex items-center gap-1.5">
                      <History size={11} />
                      <span>Duração: <span className="font-medium text-foreground">
                        {durH! >= 1 ? `${durH}h` : `${durMin}min`}
                      </span></span>
                    </div>
                  )}
                </div>

                {r.comment && (
                  <div className="mt-3 rounded-lg border border-border bg-muted/30 px-3 py-2">
                    <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Comentário</p>
                    <p className="text-xs text-foreground">{r.comment}</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
