"use client"

import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { AccountabilityStatus } from "@/modules/accountability/model/AccountabilityModel"
import type { AccountabilityHistoricModel, HistoryActor } from "@/modules/accountability-details/model/AccountabilityHistoricModel"
import {
  CheckCircle2,
  Eye,
  FileText,
  PenLine,
  RotateCcw,
  Send,
  ShieldCheck,
  XCircle,
  type LucideIcon,
} from "lucide-react"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type StepVisualStatus = "done" | "current" | "upcoming"

type TimelineStep = {
  icon: LucideIcon
  label: string
  statuses: AccountabilityStatus[]
}

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------

const STEPS: TimelineStep[] = [
  { icon: FileText,   label: "Rascunho",           statuses: ["DRAFT"] },
  { icon: Send,       label: "Enviada",             statuses: ["SUBMITTED"] },
  { icon: Eye,        label: "Em análise",          statuses: ["UNDER_REVIEW", "ADJUSTMENT_REQUESTED", "RESUBMITTED"] },
  { icon: PenLine,    label: "Pronta p/ Aprovação", statuses: ["READY_FOR_APPROVAL"] },
  { icon: ShieldCheck,label: "Aprovada",            statuses: ["APPROVED"] },
]

// ---------------------------------------------------------------------------
// Histórico
// ---------------------------------------------------------------------------

// Mapeia toStatus → texto da ação exibida no histórico
const STATUS_ACTION: Record<AccountabilityStatus, string> = {
  DRAFT:                "Prestação criada",
  SUBMITTED:            "Enviada para análise",
  UNDER_REVIEW:         "Em análise pelo revisor",
  ADJUSTMENT_REQUESTED: "Ajuste solicitado ao responsável",
  RESUBMITTED:          "Reenviada após ajuste",
  READY_FOR_APPROVAL:   "Encaminhada para aprovação",
  APPROVED:             "Aprovada",
  REJECTED:             "Rejeitada",
  CANCELLED:            "Cancelada",
}

const ACTOR_BADGE: Record<HistoryActor, string> = {
  Sistema:   "border-border bg-muted text-muted-foreground",
  Usuário:   "border-blue-200 bg-blue-50 text-blue-700",
  Revisor:   "border-indigo-200 bg-indigo-50 text-indigo-700",
  Aprovador: "border-purple-200 bg-purple-50 text-purple-700",
}

function formatEventDate(ts: number): string {
  if (!ts) return "—"
  return new Date(ts).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

// ---------------------------------------------------------------------------
// Step helpers
// ---------------------------------------------------------------------------

function resolveStepIndex(status: AccountabilityStatus): number {
  const idx = STEPS.findIndex((s) => s.statuses.includes(status))
  return status === "APPROVED" ? STEPS.length : idx < 0 ? 0 : idx
}

function stepVisualStatus(stepIndex: number, activeIndex: number): StepVisualStatus {
  if (stepIndex < activeIndex) return "done"
  if (stepIndex === activeIndex) return "current"
  return "upcoming"
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface TimelineTabProps {
  status: AccountabilityStatus
  history: AccountabilityHistoricModel[]
  isLoadingHistory: boolean
  isErrorHistory: boolean
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function TimelineTab({
  status,
  history,
  isLoadingHistory,
  isErrorHistory,
}: TimelineTabProps) {
  const isRejected   = status === "REJECTED"
  const isCancelled  = status === "CANCELLED"
  const isAdjustment = status === "ADJUSTMENT_REQUESTED"
  const isTerminal   = isRejected || isCancelled

  const activeIndex = resolveStepIndex(status)
  const n = STEPS.length

  const progressFraction =
    activeIndex === 0 ? 0 : activeIndex >= n ? 1 : activeIndex / (n - 1)

  const trackOffset = `${50 / n}%`

  return (
    <div className="flex h-full flex-col border border-border bg-card p-6">

      {/* ── Progress bar ──────────────────────────────────────────────── */}
      <div className="w-full rounded-xl border border-border bg-card p-6">
        {isRejected && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
            <XCircle size={15} />
            Prestação de contas rejeitada
          </div>
        )}
        {isCancelled && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm font-medium text-muted-foreground">
            <XCircle size={15} />
            Prestação de contas cancelada
          </div>
        )}
        {isAdjustment && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-600">
            <RotateCcw size={15} />
            Ajuste solicitado — aguardando reenvio
          </div>
        )}

        <div className="relative flex items-start justify-between">
          {/* base track */}
          <div
            className="absolute top-4 h-0.5 -translate-y-1/2 bg-border"
            style={{ left: trackOffset, right: trackOffset }}
          />

          {/* progress track */}
          <div
            className={cn(
              "absolute top-4 h-0.5 -translate-y-1/2 transition-all duration-700 ease-out",
              isTerminal ? "bg-muted-foreground/30" : "bg-linear-to-r from-blue-500 to-blue-400"
            )}
            style={{
              left: trackOffset,
              width: `${((progressFraction * (n - 1)) / n) * 100}%`,
            }}
          />

          {STEPS.map((step, i) => {
            const Icon = step.icon
            const vs = stepVisualStatus(i, activeIndex)
            const isDone     = vs === "done"
            const isCurrent  = vs === "current"
            const isUpcoming = vs === "upcoming"

            return (
              <div
                key={i}
                className="relative z-10 flex flex-col items-center gap-2.5"
                style={{ width: `${100 / n}%` }}
              >
                {isCurrent && !isTerminal && (
                  <span className="absolute top-0 left-1/2 h-8 w-8 -translate-x-1/2 animate-ping rounded-full bg-blue-400/30" />
                )}

                <div
                  className={cn(
                    "relative flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-300",
                    isDone && !isTerminal && "border-blue-500 bg-blue-500 text-white shadow-sm shadow-blue-200",
                    isDone && isTerminal  && "border-muted-foreground/40 bg-muted text-muted-foreground",
                    isCurrent && !isTerminal && "scale-110 border-blue-500 bg-white text-blue-600 shadow-md shadow-blue-100",
                    isCurrent && isTerminal  && "border-muted-foreground/40 bg-muted text-muted-foreground",
                    isUpcoming && "border-border bg-background text-muted-foreground"
                  )}
                >
                  {isDone && !isTerminal ? <CheckCircle2 size={15} strokeWidth={2.5} /> : <Icon size={15} />}
                </div>

                <span
                  className={cn(
                    "text-center text-[11px] leading-tight",
                    isDone && !isTerminal && "font-medium text-blue-600",
                    isDone && isTerminal  && "text-muted-foreground",
                    isCurrent && !isTerminal && "font-semibold text-foreground",
                    isCurrent && isTerminal  && "text-muted-foreground",
                    isUpcoming && "text-muted-foreground"
                  )}
                >
                  {step.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Histórico ─────────────────────────────────────────────────── */}
      <div className="mt-4 flex flex-col gap-3 p-2">
        <span className="text-sm font-medium text-foreground">Histórico</span>

        {/* Loading */}
        {isLoadingHistory && (
          <div className="flex flex-col gap-3">
            {[1, 2].map((k) => (
              <div key={k} className="flex items-center gap-3">
                <Skeleton className="h-5 w-5 rounded-full" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="ml-auto h-3 w-24" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {isErrorHistory && !isLoadingHistory && (
          <p className="text-xs text-red-500">Erro ao carregar histórico.</p>
        )}

        {/* Events */}
        {!isLoadingHistory && !isErrorHistory && (
          <div className="relative flex flex-col gap-0">
            {history.length > 1 && (
              <div className="absolute top-3 bottom-3 left-2.5 w-px bg-border" />
            )}

            {history.map((event) => (
              <div
                key={event.id}
                className="relative flex items-start justify-between gap-3 py-2.5"
              >
                {/* dot */}
                <div className="relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border bg-background">
                  <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60" />
                </div>

                <div className="flex flex-1 flex-col gap-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] font-medium",
                          ACTOR_BADGE[event.actorRole] ?? ACTOR_BADGE["Sistema"]
                        )}
                      >
                        {event.actorName}
                      </Badge>
                      <span className="text-sm text-foreground">
                        {STATUS_ACTION[event.toStatus] ?? event.toStatus}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatEventDate(event.createdAt)}
                    </span>
                  </div>

                  {/* nota opcional (ex: motivo de rejeição) */}
                  {event.note && (
                    <p className="ml-[calc(theme(space.5)+theme(space.2))] text-xs text-muted-foreground italic">
                      "{event.note}"
                    </p>
                  )}
                </div>
              </div>
            ))}

            {history.length === 0 && (
              <p className="text-xs text-muted-foreground">Nenhum evento registrado.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
